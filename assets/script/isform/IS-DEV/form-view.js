import '@flaticon/flaticon-uicons/css/all/all.css';
import dayjs from 'dayjs';
import { showMessage } from '@amec/webasset/utils';
import { doaction, updateFlow } from '@amec/webasset/api/webform';
import { searchUser } from '@amec/webasset/api/amec';
import { getRepresent } from '@amec/webasset/api/rep';
import { displayEmpInfo } from '@amec/webasset/indexDB';
import { redirectWebflow } from '@amec/webasset/form';
import { downloadOrOpenFile } from '@amec/webasset/api/file';
import {
    formHeader,
    formHeaderInfo,
    formFlowApproval,
    formApprovalBtn,
} from '../../service';
import {
    getFormIsDev,
    addDeveloperIsDev,
    deleteDeveloperIsDev,
    renderBenefitTable,
    totalBenefit,
    totalLabor,
    totalInvestment,
} from './data';
import { initLaborTable } from './labor';
import { initInvestmentTable } from './investment';

const REQUEST_TYPE_LABELS = {
    1: 'New Program/Additional Request',
    2: 'Modify Program',
    3: 'Fixed Error Program',
    4: 'Data Change',
    5: 'Search Data',
};

const DEFAULT_FORM_MST = {
    VANAME: 'IS-DEV',
    VNAME: 'Computer Program Requisition Form',
    VDESC: 'แบบฟอร์มขอพัฒนา / ปรับปรุงโปรแกรมคอมพิวเตอร์',
};

const TARGET_APPROVER_DEPT = '050601';
const TARGET_APPROVER_POS = '30';
const ACTIVE_APPROVER_CEXTDATA = '03';
const TARGET_STEP_CEXTDATA = '01';

let step01State = {
    form: null,
    targetStep: null,
    candidates: [],
    enabled: false,
};

let devAssignState = {
    editable: false,
    developers: [],
    candidates: [],
};

export function initDevViewForm(options = {}) {
    const defaultFormMst = {
        ...DEFAULT_FORM_MST,
        ...(options.defaultFormMst || {}),
    };

    $(document).ready(async function () {
        await initForm(defaultFormMst);
    });
}

function escapeHtml(value) {
    return $('<div>')
        .text(value ?? '')
        .html();
}

async function handleFormAction({ action, remark }) {
    try {
        if (
            action === 'approve' &&
            step01State.enabled &&
            step01State.targetStep
        ) {
            const selected = String(
                $('#step01-approver-select').val() ?? '',
            ).trim();
            const currentApv = String(
                step01State.targetStep.VAPVNO ?? '',
            ).trim();
            if (selected && selected !== currentApv) {
                const saved = await saveStep01Approver(selected, {
                    silent: true,
                });
                if (!saved) return;
            }
        }

        if (
            action === 'approve' &&
            devAssignState.editable &&
            devAssignState.developers.length === 0
        ) {
            await showMessage(
                'กรุณาเพิ่มผู้รับผิดชอบ (IS-Developer) อย่างน้อย 1 คนก่อนอนุมัติ',
            );
            return;
        }

        const res = await doaction({
            NFRMNO: $('#NFRMNO').val(),
            VORGNO: $('#VORGNO').val(),
            CYEAR: $('#CYEAR').val(),
            CYEAR2: $('#CYEAR2').val(),
            NRUNNO: $('#NRUNNO').val(),
            ACTION: action,
            EMPNO: $('#EMPNO').val(),
            REMARK: remark,
        });

        if (res && res.status) {
            redirectWebflow();
        } else {
            await showMessage(res?.message || 'ไม่สามารถดำเนินการอนุมัติได้');
        }
    } catch (err) {
        console.error('Approval action error:', err);
        await showMessage('เกิดข้อผิดพลาดในการดำเนินการ กรุณาลองใหม่อีกครั้ง');
    }
}

async function initForm(defaultFormMst) {
    const data = await getFormIsDev({
        NFRMNO: $('#NFRMNO').val(),
        VORGNO: $('#VORGNO').val(),
        CYEAR: $('#CYEAR').val(),
        CYEAR2: $('#CYEAR2').val(),
        NRUNNO: $('#NRUNNO').val(),
        EMPNO: $('#EMPNO').val(),
    });

    console.log(data);

    if (!data || !data[0]) return;

    const row = data[0];
    const status = row.STATUS !== undefined ? String(row.STATUS).trim() : null;
    const cst =
        row.form?.CST !== undefined
            ? String(row.form.CST).trim()
            : row.CST !== undefined
              ? String(row.CST).trim()
              : null;
    const isDraft =
        status === '0' ||
        String(status).toLowerCase() === 'draft' ||
        cst === '0';
    const inputBy = String(
        row.INPUTBY ?? row.INPUT_BY ?? row.form?.VINPUTER ?? row.VINPUTER ?? '',
    ).trim();
    const empNo = String($('#EMPNO').val() ?? '').trim();

    if (
        isDraft &&
        empNo !== '' &&
        empNo === inputBy &&
        window.location.pathname.includes('/main')
    ) {
        const url = new URL(window.location.href);
        if (url.searchParams.get('mode') !== '2') {
            url.searchParams.set('mode', '2');
            window.location.replace(url.href);
            return;
        }
    }

    // Header & Requester Info (View Only)
    await formHeader(
        row.form?.formmst
            ? row.form
            : {
                  CST: row.form?.CST ?? row.STATUS ?? '1',
                  formmst: defaultFormMst,
              },
    );

    const reqBy =
        row.REQBY || row.REQ_PIC || row.form?.VREQNO || $('#EMPNO').val();
    const inputter =
        row.INPUTBY || row.INPUT_BY || row.form?.VINPUTER || $('#EMPNO').val();
    await formHeaderInfo({
        ...(row.form || {}),
        VREQNO: reqBy,
        VINPUTER: inputter,
    });

    await formApprovalBtn(row.form || null, {
        approve: true,
        reject: true,
        return: true,
        remark: true,
        print: true,
        empno: $('#EMPNO').val(),
        onApprove: handleFormAction,
        onReject: handleFormAction,
        onReturn: handleFormAction,
    });

    if (Array.isArray(row.form?.flow) && row.form.flow.length > 0) {
        $('#form-flow-wrap').removeClass('hidden');
        await formFlowApproval(row.form);
    }
    await initStep01ApproverChanger(row.form, empNo);
    await initDeveloperAssignment(row, empNo);

    // Toggle ROI sections based on Request Type
    const jobType = row.JOBTYPE ?? row.REQUEST_TYPE ?? row.type?.TYPE_ID;
    if (jobType !== undefined && jobType !== null && String(jobType) >= '3') {
        $('.form-roi').addClass('hidden');
    } else {
        $('.form-roi').removeClass('hidden');
    }

    // Prepare mapped view fields
    const roiReturn =
        row.ROI_RETURN !== undefined &&
        row.ROI_RETURN !== null &&
        row.ROI_RETURN !== ''
            ? String(row.ROI_RETURN)
            : '1';
    $('#req-roi-years').val(roiReturn);

    const specConfirmPlanTxt = row.SPEC_CONFIRM_PLAN
        ? dayjs(row.SPEC_CONFIRM_PLAN).isValid()
            ? dayjs(row.SPEC_CONFIRM_PLAN).format('YYYY-MMM')
            : String(row.SPEC_CONFIRM_PLAN)
        : '-';

    const requestTypeLabel =
        row.type?.TYPE_DESC ??
        REQUEST_TYPE_LABELS[String(jobType ?? '')] ??
        (jobType !== undefined && jobType !== null && jobType !== ''
            ? String(jobType)
            : (row.category?.CATEGORY_NAME ?? ''));

    const res = {
        ...row,
        category: {
            ...(row.category || {}),
            CATEGORY_NAME: requestTypeLabel,
        },
        OBJECTIVE_TXT:
            String(row.OBJECTIVE) === '8'
                ? `${row.objective?.OBJ_NAME ?? ''}: ${row.OBJECTIVE_OTHER ?? ''}`
                : (row.objective?.OBJ_NAME ?? ''),
        ROI_RETURN: roiReturn,
        SPEC_CONFIRM_PLAN_TXT: specConfirmPlanTxt,
    };

    const element = $('#form-data').find('.map-data');
    for (const el of element) {
        const key = $(el).data('key');
        const group = $(el).data('group');
        const value =
            group == '' ? res[key] : res[group] ? res[group][key] : undefined;
        const escaped = escapeHtml(value ?? '');
        $(el).html(escaped.replace(/\n/g, '<br>'));
    }

    // Attachments
    renderAttachments(row.files || row.attachments || row.file || []);

    // Benefit Table
    await renderBenefitTable({
        readonly: true,
        values: row.benefit || row.benefits || [],
    });

    // Labor Table
    await initLaborTable({
        readonly: true,
        data: row.manhours || row.manhour || row.labor || [],
    });

    // Investment Table
    await initInvestmentTable({
        readonly: true,
        data: row.invest || row.investments || row.investment || [],
    });

    await totalLabor();
    await totalInvestment();
    await totalBenefit();
}

function getActiveApprovalContext(form, empNo) {
    const isRunning = String(form?.CST ?? '').trim() === '1';
    const flowList = Array.isArray(form?.flow) ? form.flow : [];
    const currentStep = flowList.find(
        (c) => String(c.CSTEPST ?? '').trim() === '3',
    );
    const isApprover =
        isRunning &&
        Boolean(currentStep) &&
        Boolean(empNo) &&
        (String(currentStep.VAPVNO ?? '').trim() === empNo ||
            String(currentStep.VREPNO ?? '').trim() === empNo);
    const isCextdata03 =
        String(currentStep?.CEXTDATA ?? '').trim() === ACTIVE_APPROVER_CEXTDATA;
    const isCextdata01 =
        String(currentStep?.CEXTDATA ?? '').trim() === TARGET_STEP_CEXTDATA;
    const targetStep =
        flowList.find(
            (c) => String(c.CEXTDATA ?? '').trim() === TARGET_STEP_CEXTDATA,
        ) || null;

    return { isApprover, isCextdata03, isCextdata01, currentStep, targetStep };
}

async function formatApproverLabel(empNo, candidates = []) {
    const code = String(empNo ?? '').trim();
    if (!code) return '-';

    const matched = candidates.find(
        (u) => String(u.SEMPNO ?? '').trim() === code,
    );
    if (matched) {
        return `${matched.SEMPNO} - ${matched.SNAME}${matched.SSEC ? ` (${matched.SSEC})` : ''}`;
    }

    try {
        const info = await displayEmpInfo(code);
        if (info?.SEMPNO) {
            return `${info.SEMPNO} - ${info.SNAME || ''}`.trim();
        }
    } catch {
        // Fallback to raw employee code
    }
    return code;
}

async function resolveRepresent(empNo) {
    try {
        const rep = await getRepresent({
            NFRMNO: Number($('#NFRMNO').val()),
            VORGNO: String($('#VORGNO').val() || '').trim(),
            CYEAR: String($('#CYEAR').val() || '').trim(),
            VEMPNO: empNo,
        });
        const repCode =
            typeof rep === 'string'
                ? rep.trim()
                : String(rep?.VREPNO ?? rep?.EMPNO ?? '').trim();
        return repCode || empNo;
    } catch {
        return empNo;
    }
}

function setStep01Feedback(message = '', type = 'info') {
    const $feedback = $('#step01-approver-feedback');
    if (!message) {
        $feedback
            .addClass('hidden')
            .removeClass('text-error text-success text-gray-600')
            .text('');
        return;
    }
    const colorClass =
        type === 'error'
            ? 'text-error'
            : type === 'success'
              ? 'text-success'
              : 'text-gray-600';
    $feedback
        .removeClass('hidden text-error text-success text-gray-600')
        .addClass(colorClass)
        .text(message);
}

async function saveStep01Approver(selectedEmpNo, { silent = false } = {}) {
    const $btn = $('#btn-change-step01-approver');
    const $select = $('#step01-approver-select');
    $btn.prop('disabled', true);
    $select.prop('disabled', true);
    $btn.find('.loading-spinner').removeClass('hidden');
    $btn.find('i').addClass('hidden');
    setStep01Feedback('');

    try {
        const repEmpNo = await resolveRepresent(selectedEmpNo);
        const res = await updateFlow({
            condition: {
                NFRMNO: Number($('#NFRMNO').val()),
                VORGNO: String($('#VORGNO').val() || '').trim(),
                CYEAR: String($('#CYEAR').val() || '').trim(),
                CYEAR2: String($('#CYEAR2').val() || '').trim(),
                NRUNNO: Number($('#NRUNNO').val()),
                CEXTDATA: TARGET_STEP_CEXTDATA,
            },
            VAPVNO: selectedEmpNo,
            VREPNO: repEmpNo,
        });

        if (res === false || res?.status === false) {
            const errMsg = res?.message || 'ไม่สามารถเปลี่ยนผู้อนุมัติได้';
            setStep01Feedback(errMsg, 'error');
            await showMessage(errMsg);
            return false;
        }

        if (step01State.targetStep) {
            step01State.targetStep.VAPVNO = selectedEmpNo;
            step01State.targetStep.VREPNO = repEmpNo;
        }

        const label = await formatApproverLabel(
            selectedEmpNo,
            step01State.candidates,
        );
        $('#step01-approver-current').text(label);

        if (step01State.form) {
            await formFlowApproval(step01State.form);
        }

        setStep01Feedback('เปลี่ยนผู้อนุมัติเรียบร้อยแล้ว', 'success');
        if (!silent) {
            await showMessage('เปลี่ยนผู้อนุมัติเรียบร้อยแล้ว', 'success');
        }
        return true;
    } catch (err) {
        console.error('Error updating step 01 approver:', err);
        const errMsg = 'เกิดข้อผิดพลาดในการเปลี่ยนผู้อนุมัติ';
        setStep01Feedback(errMsg, 'error');
        await showMessage(errMsg);
        return false;
    } finally {
        $btn.prop('disabled', false);
        $select.prop('disabled', false);
        $btn.find('.loading-spinner').addClass('hidden');
        $btn.find('i').removeClass('hidden');
    }
}

async function initStep01ApproverChanger(form, empNo) {
    const { isApprover, isCextdata03, targetStep } = getActiveApprovalContext(
        form,
        empNo,
    );

    if (!(isApprover && isCextdata03 && targetStep)) {
        $('#step01-approver-section').addClass('hidden');
        step01State = {
            form: null,
            targetStep: null,
            candidates: [],
            enabled: false,
        };
        return;
    }

    step01State = {
        form,
        targetStep,
        candidates: [],
        enabled: true,
    };

    const stepName =
        targetStep.steps?.VNAME || `CEXTDATA ${TARGET_STEP_CEXTDATA}`;
    $('#step01-approver-step-name').text(stepName);
    $('#step01-approver-section').removeClass('hidden');
    setStep01Feedback('');

    let candidates = [];
    try {
        const res = await searchUser({
            SDEPCODE: TARGET_APPROVER_DEPT,
            SPOSCODE: TARGET_APPROVER_POS,
            CSTATUS: '1',
        });
        const list = Array.isArray(res) ? res : res?.data || [];
        candidates = list
            .filter(
                (u) =>
                    String(u.SDEPCODE ?? '').trim() === TARGET_APPROVER_DEPT &&
                    String(u.SPOSCODE ?? '').trim() === TARGET_APPROVER_POS &&
                    (u.CSTATUS == null || String(u.CSTATUS).trim() === '1'),
            )
            .sort((a, b) =>
                String(a.SEMPNO ?? '').localeCompare(String(b.SEMPNO ?? '')),
            );
    } catch (err) {
        console.error('Error loading step 01 approver candidates:', err);
        setStep01Feedback('ไม่สามารถโหลดรายชื่อผู้อนุมัติได้', 'error');
    }

    step01State.candidates = candidates;

    const currentApvNo = String(targetStep.VAPVNO ?? '').trim();
    const $select = $('#step01-approver-select');
    const optionsHtml = ['<option value="">-- เลือกผู้อนุมัติ --</option>'];
    for (const u of candidates) {
        const code = String(u.SEMPNO ?? '').trim();
        const label = `${code} - ${u.SNAME ?? ''}${u.SSEC ? ` (${u.SSEC})` : ''}`;
        optionsHtml.push(
            `<option value="${escapeHtml(code)}">${escapeHtml(label)}</option>`,
        );
    }
    $select.html(optionsHtml.join(''));
    $select.removeAttr('aria-invalid');
    if (
        currentApvNo &&
        candidates.some((u) => String(u.SEMPNO ?? '').trim() === currentApvNo)
    ) {
        $select.val(currentApvNo);
    }

    $('#step01-approver-current').text(
        await formatApproverLabel(currentApvNo, candidates),
    );

    $(document)
        .off('change.step01Change', '#step01-approver-select')
        .on('change.step01Change', '#step01-approver-select', function () {
            if (String($(this).val() ?? '').trim()) {
                $(this).removeAttr('aria-invalid');
                setStep01Feedback('');
            }
        });

    $(document)
        .off('click.step01Change', '#btn-change-step01-approver')
        .on(
            'click.step01Change',
            '#btn-change-step01-approver',
            async function () {
                const selected = String(
                    $('#step01-approver-select').val() ?? '',
                ).trim();
                if (!selected) {
                    $('#step01-approver-select')
                        .attr('aria-invalid', 'true')
                        .trigger('focus');
                    const msg = 'กรุณาเลือกผู้อนุมัติ';
                    setStep01Feedback(msg, 'error');
                    await showMessage(msg);
                    return;
                }
                $('#step01-approver-select').removeAttr('aria-invalid');
                await saveStep01Approver(selected);
            },
        );
}

function setDevFeedback(message = '', type = 'info') {
    const $feedback = $('#step01-dev-feedback');
    if (!message) {
        $feedback
            .addClass('hidden')
            .removeClass('text-error text-success text-gray-600')
            .text('');
        return;
    }
    const colorClass =
        type === 'error'
            ? 'text-error'
            : type === 'success'
              ? 'text-success'
              : 'text-gray-600';
    $feedback
        .removeClass('hidden text-error text-success text-gray-600')
        .addClass(colorClass)
        .text(message);
}

function formatPlanDate(value) {
    if (!value) return '-';
    const d = dayjs(value);
    return d.isValid() ? d.format('YYYY-MM-DD') : String(value);
}

function getFormKeysPayload() {
    return {
        NFRMNO: Number($('#NFRMNO').val()),
        VORGNO: String($('#VORGNO').val() || '').trim(),
        CYEAR: String($('#CYEAR').val() || '').trim(),
        CYEAR2: String($('#CYEAR2').val() || '').trim(),
        NRUNNO: Number($('#NRUNNO').val()),
    };
}

function renderDeveloperTable() {
    const $tbody = $('#table-dev-assignment tbody');
    const devs = [...devAssignState.developers].sort(
        (a, b) => Number(a.DEV_SEQ ?? 0) - Number(b.DEV_SEQ ?? 0),
    );
    $('#step01-dev-count').text(`${devs.length} คน`);

    if (devs.length === 0) {
        const colspan = devAssignState.editable ? 7 : 6;
        $tbody.html(
            `<tr><td colspan="${colspan}" class="text-center py-4 text-gray-400">ยังไม่มีการกำหนดผู้รับผิดชอบ (IS-Developer)</td></tr>`,
        );
        return;
    }

    const rowsHtml = devs.map((dev) => {
        const picCode = String(dev.DEV_PIC ?? '').trim();
        const candidate = devAssignState.candidates.find(
            (u) => String(u.SEMPNO ?? '').trim() === picCode,
        );
        const picName = dev.info?.SNAME || candidate?.SNAME || '';
        const picLabel = picName ? `${picCode} - ${picName}` : picCode;
        const planTime = Number(dev.DEV_PLANTIME ?? 0);
        const seq = Number(dev.DEV_SEQ ?? 0);

        const actionCell = devAssignState.editable
            ? `<td class="text-center">
                <button type="button" class="btn btn-xs btn-error btn-outline btn-delete-developer" data-seq="${escapeHtml(seq)}" title="ลบรายการ">
                    <i class="fi fi-rr-trash"></i>
                </button>
               </td>`
            : '';

        return `<tr data-seq="${escapeHtml(seq)}">
            <td class="text-center font-mono font-semibold">${escapeHtml(seq)}</td>
            <td>${escapeHtml(picLabel)}</td>
            <td>${escapeHtml(dev.DEV_TITLE ?? '-')}</td>
            <td class="text-center font-mono">${escapeHtml(formatPlanDate(dev.DEV_PLANSTART))}</td>
            <td class="text-center font-mono">${escapeHtml(formatPlanDate(dev.DEV_PLANEND))}</td>
            <td class="text-right font-mono">${escapeHtml(Number.isFinite(planTime) ? planTime : '-')}</td>
            ${actionCell}
        </tr>`;
    });

    $tbody.html(rowsHtml.join(''));
}

async function initDeveloperAssignment(row, empNo) {
    const { isApprover, isCextdata01 } = getActiveApprovalContext(
        row.form,
        empNo,
    );
    const isEditable = isApprover && isCextdata01;
    const developers = Array.isArray(row.developers) ? [...row.developers] : [];

    devAssignState = {
        editable: isEditable,
        developers,
        candidates: [],
    };

    if (!isEditable && developers.length === 0) {
        $('#step01-developer-section').addClass('hidden');
        return;
    }

    $('#step01-developer-section').removeClass('hidden');
    $('#step01-dev-form').toggleClass('hidden', !isEditable);
    $('#table-dev-assignment .dev-action-col').toggleClass(
        'hidden',
        !isEditable,
    );
    setDevFeedback('');

    if (isEditable) {
        try {
            const res = await searchUser({
                SDEPCODE: TARGET_APPROVER_DEPT,
                CSTATUS: '1',
            });
            const list = Array.isArray(res) ? res : res?.data || [];
            devAssignState.candidates = list
                .filter(
                    (u) =>
                        String(u.SDEPCODE ?? '').trim() ===
                            TARGET_APPROVER_DEPT &&
                        (u.CSTATUS == null || String(u.CSTATUS).trim() === '1'),
                )
                .sort((a, b) =>
                    String(a.SEMPNO ?? '').localeCompare(
                        String(b.SEMPNO ?? ''),
                    ),
                );
        } catch (err) {
            console.error('Error loading IS-Developer candidates:', err);
            setDevFeedback('ไม่สามารถโหลดรายชื่อ IS-Developer ได้', 'error');
        }

        const optionsHtml = [
            '<option value="">-- เลือก IS-Developer --</option>',
        ];
        for (const u of devAssignState.candidates) {
            const code = String(u.SEMPNO ?? '').trim();
            const label = `${code} - ${u.SNAME ?? ''}${u.SSEC ? ` (${u.SSEC})` : ''}`;
            optionsHtml.push(
                `<option value="${escapeHtml(code)}">${escapeHtml(label)}</option>`,
            );
        }
        $('#dev-pic-select').html(optionsHtml.join(''));
    }

    renderDeveloperTable();

    $(document)
        .off('click.devAssign', '#btn-add-developer')
        .on('click.devAssign', '#btn-add-developer', async function () {
            if (!devAssignState.editable) return;

            const devPic = String($('#dev-pic-select').val() ?? '').trim();
            const devTitle = String($('#dev-title-input').val() ?? '').trim();
            const devPlanTime = Number($('#dev-plantime-input').val());
            const devPlanStart = String(
                $('#dev-planstart-input').val() ?? '',
            ).trim();
            const devPlanEnd = String(
                $('#dev-planend-input').val() ?? '',
            ).trim();

            if (!devPic) {
                setDevFeedback('กรุณาเลือก IS-Developer (PIC)', 'error');
                $('#dev-pic-select').trigger('focus');
                await showMessage('กรุณาเลือก IS-Developer (PIC)');
                return;
            }
            if (!devTitle) {
                setDevFeedback('กรุณาระบุงาน / หน้าที่รับผิดชอบ', 'error');
                $('#dev-title-input').trigger('focus');
                await showMessage('กรุณาระบุงาน / หน้าที่รับผิดชอบ');
                return;
            }
            if (!Number.isFinite(devPlanTime) || devPlanTime <= 0) {
                setDevFeedback(
                    'กรุณาระบุ Plan Time (ชั่วโมง) ที่มากกว่า 0',
                    'error',
                );
                $('#dev-plantime-input').trigger('focus');
                await showMessage('กรุณาระบุ Plan Time (ชั่วโมง) ที่มากกว่า 0');
                return;
            }
            if (!devPlanStart || !devPlanEnd) {
                setDevFeedback(
                    'กรุณาระบุวันที่ Plan Start และ Plan End',
                    'error',
                );
                await showMessage('กรุณาระบุวันที่ Plan Start และ Plan End');
                return;
            }
            if (dayjs(devPlanEnd).isBefore(dayjs(devPlanStart), 'day')) {
                setDevFeedback(
                    'วันที่ Plan End ต้องไม่น้อยกว่า Plan Start',
                    'error',
                );
                $('#dev-planend-input').trigger('focus');
                await showMessage('วันที่ Plan End ต้องไม่น้อยกว่า Plan Start');
                return;
            }

            const maxSeq = devAssignState.developers.reduce(
                (max, d) => Math.max(max, Number(d.DEV_SEQ ?? 0)),
                0,
            );
            const nextSeq = maxSeq + 1;

            const payload = {
                ...getFormKeysPayload(),
                DEV_SEQ: nextSeq,
                DEV_PIC: devPic,
                DEV_TITLE: devTitle,
                DEV_PLANTIME: devPlanTime,
                DEV_PLANSTART: devPlanStart,
                DEV_PLANEND: devPlanEnd,
            };

            const $btn = $('#btn-add-developer');
            $btn.prop('disabled', true);
            $btn.find('.loading-spinner').removeClass('hidden');
            $btn.find('i').addClass('hidden');
            setDevFeedback('');

            try {
                const created = await addDeveloperIsDev(payload);
                const candidate = devAssignState.candidates.find(
                    (u) => String(u.SEMPNO ?? '').trim() === devPic,
                );
                const record =
                    created && created.DEV_PIC
                        ? created
                        : { ...payload, info: candidate || null };
                devAssignState.developers.push(record);
                renderDeveloperTable();

                $('#dev-pic-select').val('');
                $('#dev-title-input').val('');
                $('#dev-plantime-input').val('');
                $('#dev-planstart-input').val('');
                $('#dev-planend-input').val('');

                setDevFeedback('เพิ่มผู้รับผิดชอบเรียบร้อยแล้ว', 'success');
                await showMessage('เพิ่มผู้รับผิดชอบเรียบร้อยแล้ว', 'success');
            } catch (err) {
                console.error('Error adding developer:', err);
                setDevFeedback('เกิดข้อผิดพลาดในการเพิ่มผู้รับผิดชอบ', 'error');
                await showMessage('เกิดข้อผิดพลาดในการเพิ่มผู้รับผิดชอบ');
            } finally {
                $btn.prop('disabled', false);
                $btn.find('.loading-spinner').addClass('hidden');
                $btn.find('i').removeClass('hidden');
            }
        });

    $(document)
        .off('click.devAssign', '.btn-delete-developer')
        .on('click.devAssign', '.btn-delete-developer', async function () {
            if (!devAssignState.editable) return;
            const seq = Number($(this).data('seq'));
            if (!Number.isFinite(seq) || seq <= 0) return;

            const $btn = $(this);
            $btn.prop('disabled', true);
            setDevFeedback('');

            try {
                await deleteDeveloperIsDev({
                    ...getFormKeysPayload(),
                    DEV_SEQ: seq,
                });
                devAssignState.developers = devAssignState.developers.filter(
                    (d) => Number(d.DEV_SEQ) !== seq,
                );
                renderDeveloperTable();
                setDevFeedback('ลบผู้รับผิดชอบเรียบร้อยแล้ว', 'success');
                await showMessage('ลบผู้รับผิดชอบเรียบร้อยแล้ว', 'success');
            } catch (err) {
                console.error('Error deleting developer:', err);
                setDevFeedback('เกิดข้อผิดพลาดในการลบผู้รับผิดชอบ', 'error');
                await showMessage('เกิดข้อผิดพลาดในการลบผู้รับผิดชอบ');
            } finally {
                $btn.prop('disabled', false);
            }
        });
}

export function renderAttachments(files) {
    const $list = $('#attachment-list ul');
    $list.empty();

    if (!Array.isArray(files) || files.length === 0) {
        $list.append('<li class="text-sm text-gray-400">ไม่มีเอกสารแนบ</li>');
        return;
    }

    files.forEach((f) => {
        const originalName = f.FILE_ONAME || f.FILE_FNAME || 'Attachment';
        const storedName = f.FILE_FNAME || f.FILE_ONAME || '';
        const baseDir = f.FILE_PATH || '';

        const $li = $('<li class="flex items-center gap-2 text-sm"></li>');
        if (baseDir && storedName) {
            $li.append('<i class="fi fi-rr-clip text-primary"></i>');
            const $link = $(
                '<a href="#" rel="noopener noreferrer" class="link link-primary hover:underline download-attachment"></a>',
            )
                .text(originalName)
                .attr('data-base-dir', baseDir)
                .attr('data-stored-name', storedName)
                .attr('data-original-name', originalName);
            $li.append($link);
        } else {
            $li.addClass('text-gray-700');
            $li.append('<i class="fi fi-rr-clip text-gray-500"></i>');
            $li.append($('<span></span>').text(originalName));
        }
        $list.append($li);
    });

    $(document)
        .off('click.downloadAttachment', '.download-attachment')
        .on(
            'click.downloadAttachment',
            '.download-attachment',
            async function (e) {
                e.preventDefault();

                const baseDir = $(this).attr('data-base-dir');
                const storedName = $(this).attr('data-stored-name');
                const originalName = $(this).attr('data-original-name');

                if (!baseDir || !storedName) return;

                try {
                    await downloadOrOpenFile({
                        baseDir,
                        storedName,
                        originalName,
                        mode: 'download',
                    });
                } catch (error) {
                    console.error('Error downloading attachment:', error);
                }
            },
        );
}
