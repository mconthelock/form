import 'select2/dist/css/select2.min.css';
import '@amec/webasset/css/select2.min.css';
import dayjs from 'dayjs';
import select2 from 'select2';
import { setSelect2, destroySelect2 } from '@amec/webasset/select2';
import { setDatePicker, clearDatefpk } from '@amec/webasset/flatpickr';
import { showMessage } from '@amec/webasset/utils';
import {
    addDeveloperIsDev,
    deleteDeveloperIsDev,
    autoCreateForm2FromForm1,
    getForm2ByForm1,
    autoCreateForm3FromForm1,
    getForm3ByForm1,
} from './data.js';
import {
    TARGET_APPROVER_DEPT,
    isNonProjectJobType,
    escapeHtml,
    getFormKeys,
    getActiveApprovalContext,
    setFeedback,
    setButtonLoading,
    loadDepartmentUsers,
    renderUserOptions,
} from './shared.js';

select2();

const FEEDBACK_SEL = '#step01-dev-feedback';

function isItgcEnabled(value) {
    return (
        String(value ?? '0') === '1' ||
        String(value ?? '').toUpperCase() === 'Y' ||
        value === true
    );
}

let devAssignState = {
    editable: false,
    isNonProject: false,
    empNo: '',
    developers: [],
    candidates: [],
    form2: null,
    form3BySeq: {},
};

export function getAssignedDeveloperPic() {
    const first = devAssignState.developers[0];
    return String(first?.DEV_PIC ?? '').trim();
}

function syncAddDeveloperButtonState() {
    const limitReached =
        devAssignState.isNonProject && devAssignState.developers.length >= 1;
    $('#btn-add-developer').prop(
        'disabled',
        !devAssignState.editable || limitReached,
    );
}

function buildForm2Url(f2, empNo) {
    const base =
        f2?.form?.formmst?.VFORMPAGE ||
        `${window.location.origin}/form/isform/FORM-2/form/main`;
    const sep = base.includes('?') ? '&' : '?';
    const empParam = empNo ? `&empno=${encodeURIComponent(empNo)}` : '';
    return `${base}${sep}no=${encodeURIComponent(f2.NFRMNO)}&orgNo=${encodeURIComponent(f2.VORGNO)}&y=${encodeURIComponent(f2.CYEAR)}&y2=${encodeURIComponent(f2.CYEAR2)}&runNo=${encodeURIComponent(f2.NRUNNO)}${empParam}`;
}

function renderForm2Banner() {
    const f2 = devAssignState.form2;
    const $banner = $('#form1-form2-banner');
    if (!f2) {
        $banner.addClass('hidden');
        return;
    }

    const status = String(f2.STATUS ?? f2.form?.CST ?? '0');
    const statusMap = {
        0: { label: 'Draft (กำลังสรุป Spec)', cls: 'badge-warning' },
        1: { label: 'Waiting Dual Sign-Off', cls: 'badge-info' },
        2: { label: 'Spec Confirmed (Ready for Dev)', cls: 'badge-success' },
        3: { label: 'Returned / Cancelled', cls: 'badge-error' },
    };
    const st = statusMap[status] || statusMap[0];
    const vaname = f2.form?.formmst?.VANAME || 'IS-FORM2';
    const runStr = String(f2.NRUNNO ?? '').padStart(6, '0');
    const form2No = `${vaname}-${f2.CYEAR2}-${runStr}`;

    $('#form1-form2-link')
        .attr('href', buildForm2Url(f2, devAssignState.empNo))
        .text(form2No);
    $('#form1-form2-badge')
        .attr('class', `badge badge-sm ${st.cls}`)
        .text(st.label);

    if (status === '2') {
        const confirmedDate = formatPlanDate(f2.SPEC_CONFIRMED_DATE);
        $('#form1-form2-desc').text(
            `ยืนยัน Spec เรียบร้อยแล้ว (${confirmedDate}) และสร้าง FORM-3 สำหรับโปรแกรมเมอร์แล้ว`,
        );
    } else {
        $('#form1-form2-desc').text(
            'ระบบจะสร้าง FORM-3 อัตโนมัติเมื่อ User และ IS ยืนยัน Spec ใน FORM-2 ครบทั้ง 2 ฝั่ง',
        );
    }
    $banner.removeClass('hidden');
}

function buildForm3Url(f3, empNo) {
    const base =
        f3?.form?.formmst?.VFORMPAGE ||
        `${window.location.origin}/form/isform/FORM-3/form/main`;
    const sep = base.includes('?') ? '&' : '?';
    const empParam = empNo ? `&empno=${encodeURIComponent(empNo)}` : '';
    return `${base}${sep}no=${encodeURIComponent(f3.NFRMNO)}&orgNo=${encodeURIComponent(f3.VORGNO)}&y=${encodeURIComponent(f3.CYEAR)}&y2=${encodeURIComponent(f3.CYEAR2)}&runNo=${encodeURIComponent(f3.NRUNNO)}${empParam}`;
}

function renderForm3Cell(seq) {
    const f3 = devAssignState.form3BySeq[String(seq)];
    if (!f3) {
        const waitingMsg =
            devAssignState.form2 && String(devAssignState.form2.STATUS) !== '2'
                ? 'รอสรุป Spec (FORM-2)'
                : 'ยังไม่มี FORM-3';
        return `<td class="text-center text-gray-400 text-xs">${escapeHtml(waitingMsg)}</td>`;
    }
    const cst = String(f3.form?.CST ?? f3.STATUS ?? '0');
    const statusMap = {
        0: { label: 'Draft', cls: 'badge-warning' },
        1: { label: 'In Progress', cls: 'badge-info' },
        2: { label: 'Approved', cls: 'badge-success' },
        3: { label: 'Rejected', cls: 'badge-error' },
    };
    const st = statusMap[cst] || { label: 'Draft', cls: 'badge-ghost' };
    const vaname = f3.form?.formmst?.VANAME || 'IS-FORM3';
    const runStr = String(f3.NRUNNO ?? '').padStart(6, '0');
    const formNo = `${vaname}-${f3.CYEAR2}-${runStr}`;
    const url = buildForm3Url(f3, devAssignState.empNo);
    const totalHrs = Number(f3.TOTAL_PLAN_HOURS ?? 0);

    return `<td class="text-center">
        <div class="flex flex-col items-center gap-1">
            <a href="${escapeHtml(url)}" target="_blank" rel="noopener"
                class="link link-primary font-mono text-xs font-semibold">
                ${escapeHtml(formNo)}
            </a>
            <div class="flex items-center gap-1">
                <span class="badge badge-sm ${st.cls}">${escapeHtml(st.label)}</span>
                <span class="text-xs text-gray-500 font-mono">${escapeHtml(totalHrs)}h</span>
            </div>
        </div>
    </td>`;
}

async function refreshLinkedForms() {
    const keys = getFormKeys({ numeric: true });
    const refPayload = {
        REF_NFRMNO: keys.NFRMNO,
        REF_VORGNO: keys.VORGNO,
        REF_CYEAR: keys.CYEAR,
        REF_CYEAR2: keys.CYEAR2,
        REF_NRUNNO: keys.NRUNNO,
    };

    try {
        const f2List = await getForm2ByForm1(refPayload);
        if (Array.isArray(f2List) && f2List.length > 0) {
            devAssignState.form2 =
                f2List.find((item) => String(item.form?.CST) !== '3') || f2List[0];
        } else {
            devAssignState.form2 = null;
        }
    } catch (err) {
        console.warn('Unable to load linked IS-FORM2 record:', err);
    }

    try {
        const list = await getForm3ByForm1(refPayload);
        const map = {};
        if (Array.isArray(list)) {
            list.forEach((item) => {
                const key = String(item.REF_DEV_SEQ ?? '');
                if (!key) return;
                if (!map[key] || String(item.form?.CST) !== '3') {
                    map[key] = item;
                }
            });
        }
        devAssignState.form3BySeq = map;
    } catch (err) {
        console.warn('Unable to load linked IS-FORM3 records:', err);
    }
}

function formatPlanDate(value) {
    if (!value) return '-';
    const d = dayjs(value);
    return d.isValid() ? d.format('YYYY-MM-DD') : String(value);
}

function renderDeveloperTable() {
    const $tbody = $('#table-dev-assignment tbody');
    const devs = [...devAssignState.developers].sort(
        (a, b) => Number(a.DEV_SEQ ?? 0) - Number(b.DEV_SEQ ?? 0),
    );
    $('#step01-dev-count').text(`${devs.length} คน`);

    if (devs.length === 0) {
        const colspan =
            7 +
            (devAssignState.isNonProject ? 1 : 0) +
            (devAssignState.editable ? 1 : 0);
        $tbody.html(
            `<tr><td colspan="${colspan}" class="text-center py-4 text-gray-400">ยังไม่มีการกำหนดผู้รับผิดชอบ (IS-Developer)</td></tr>`,
        );
        syncAddDeveloperButtonState();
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

        const itgcCell = devAssignState.isNonProject
            ? `<td class="text-center">
                <span class="badge badge-sm ${isItgcEnabled(dev.IS_ITGC) ? 'badge-warning font-semibold' : 'badge-ghost'}">${isItgcEnabled(dev.IS_ITGC) ? 'ITGC' : 'Non-ITGC'}</span>
               </td>`
            : '';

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
            ${itgcCell}
            ${renderForm3Cell(seq)}
            ${actionCell}
        </tr>`;
    });

    $tbody.html(rowsHtml.join(''));
    syncAddDeveloperButtonState();
}

export async function validateDeveloperAssignmentBeforeApprove() {
    if (!devAssignState.editable) return true;
    if (devAssignState.developers.length === 0) {
        await showMessage(
            'กรุณาเพิ่มผู้รับผิดชอบ (IS-Developer) อย่างน้อย 1 คนก่อนอนุมัติ',
        );
        return false;
    }
    if (devAssignState.isNonProject && devAssignState.developers.length !== 1) {
        await showMessage(
            'งานประเภทนี้ต้องมีผู้รับผิดชอบ (IS-Developer) เพียง 1 คนก่อนอนุมัติ',
        );
        return false;
    }
    return true;
}

export async function initDeveloperAssignment(row, empNo) {
    const { isApprover, isCextdata01 } = getActiveApprovalContext(
        row.form,
        empNo,
    );
    const isEditable = isApprover && isCextdata01;
    const jobType = row.JOBTYPE ?? row.REQUEST_TYPE ?? row.type?.TYPE_ID;
    const isNonProject = isNonProjectJobType(jobType);
    const developers = Array.isArray(row.developers) ? [...row.developers] : [];

    devAssignState = {
        editable: isEditable,
        isNonProject,
        empNo: String(empNo ?? '').trim(),
        developers,
        candidates: [],
        form2: null,
        form3BySeq: {},
    };

    if (!isEditable && developers.length === 0) {
        $('#step01-developer-section').addClass('hidden');
        return;
    }

    $('#step01-developer-section').removeClass('hidden');
    $('#step01-dev-form').toggleClass('hidden', !isEditable);
    $('#dev-is-itgc-wrap').toggleClass('hidden', !(isEditable && isNonProject));
    $('#dev-is-itgc-input')
        .prop('disabled', !(isEditable && isNonProject))
        .prop('checked', false);
    $('#table-dev-assignment .dev-itgc-col').toggleClass(
        'hidden',
        !isNonProject,
    );
    $('#table-dev-assignment .dev-action-col').toggleClass(
        'hidden',
        !isEditable,
    );
    setFeedback(FEEDBACK_SEL, '');

    if (isEditable) {
        try {
            devAssignState.candidates = await loadDepartmentUsers({
                dept: TARGET_APPROVER_DEPT,
            });
        } catch (err) {
            console.error('Error loading IS-Developer candidates:', err);
            setFeedback(
                FEEDBACK_SEL,
                'ไม่สามารถโหลดรายชื่อ IS-Developer ได้',
                'error',
            );
        }

        const $picSelect = $('#dev-pic-select');
        if ($picSelect.hasClass('select2-hidden-accessible')) {
            destroySelect2('#dev-pic-select');
        }
        renderUserOptions(
            $picSelect,
            devAssignState.candidates,
            '-- เลือก IS-Developer --',
        );
        await setSelect2({
            element: '#dev-pic-select',
            placeholder: '-- เลือก IS-Developer --',
            emptyValue: false,
            width: '100%',
        });

        if (!$('#dev-planstart-input')[0]?._flatpickr) {
            setDatePicker({
                element: '#dev-planstart-input',
                dateFormat: 'Y-m-d',
                allowInput: true,
            });
        }
        if (!$('#dev-planend-input')[0]?._flatpickr) {
            setDatePicker({
                element: '#dev-planend-input',
                dateFormat: 'Y-m-d',
                allowInput: true,
            });
        }
    }

    renderForm2Banner();
    renderDeveloperTable();

    $(document)
        .off('click.devAssign', '#btn-add-developer')
        .on('click.devAssign', '#btn-add-developer', async function () {
            if (!devAssignState.editable) return;
            if (
                devAssignState.isNonProject &&
                devAssignState.developers.length >= 1
            ) {
                const limitMsg =
                    'งานประเภทนี้สามารถกำหนดผู้รับผิดชอบ (IS-Developer) ได้เพียง 1 คนเท่านั้น';
                setFeedback(FEEDBACK_SEL, limitMsg, 'error');
                await showMessage(limitMsg);
                return;
            }

            const devPic = String($('#dev-pic-select').val() ?? '').trim();
            const devTitle = String($('#dev-title-input').val() ?? '').trim();
            const devPlanTime = Number($('#dev-plantime-input').val());
            const devPlanStart = String(
                $('#dev-planstart-input').val() ?? '',
            ).trim();
            const devPlanEnd = String(
                $('#dev-planend-input').val() ?? '',
            ).trim();

            const validationRules = [
                [!devPic, 'กรุณาเลือก IS-Developer (PIC)', '#dev-pic-select'],
                [!devTitle, 'กรุณาระบุงาน / หน้าที่รับผิดชอบ', '#dev-title-input'],
                [
                    !Number.isFinite(devPlanTime) || devPlanTime <= 0,
                    'กรุณาระบุ Plan Time (ชั่วโมง) ที่มากกว่า 0',
                    '#dev-plantime-input',
                ],
                [
                    !devPlanStart || !devPlanEnd,
                    'กรุณาระบุวันที่ Plan Start และ Plan End',
                    null,
                ],
                [
                    dayjs(devPlanEnd).isBefore(dayjs(devPlanStart), 'day'),
                    'วันที่ Plan End ต้องไม่น้อยกว่า Plan Start',
                    '#dev-planend-input',
                ],
            ];

            for (const [invalid, msg, focusSel] of validationRules) {
                if (invalid) {
                    setFeedback(FEEDBACK_SEL, msg, 'error');
                    if (focusSel) $(focusSel).trigger('focus');
                    await showMessage(msg);
                    return;
                }
            }

            const maxSeq = devAssignState.developers.reduce(
                (max, d) => Math.max(max, Number(d.DEV_SEQ ?? 0)),
                0,
            );
            const payload = {
                ...getFormKeys({ numeric: true }),
                DEV_SEQ: maxSeq + 1,
                DEV_PIC: devPic,
                DEV_TITLE: devTitle,
                DEV_PLANTIME: devPlanTime,
                DEV_PLANSTART: devPlanStart,
                DEV_PLANEND: devPlanEnd,
            };
            if (devAssignState.isNonProject) {
                payload.IS_ITGC = $('#dev-is-itgc-input').is(':checked')
                    ? '1'
                    : '0';
            }

            const $btn = $('#btn-add-developer');
            setButtonLoading($btn, true);
            setFeedback(FEEDBACK_SEL, '');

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

                // Flow: FORM-1 / IS-DEV Project (JOBTYPE 1-2) -> Auto-create FORM-2 (Draft Spec Confirmation)
                // If FORM-2 is already Spec Confirmed (STATUS === 2), also auto-create FORM-3 for this new developer
                let flowNotice = '';
                if (!devAssignState.isNonProject) {
                    try {
                        const keys = getFormKeys({ numeric: true });
                        const refPayload = {
                            REF_NFRMNO: keys.NFRMNO,
                            REF_VORGNO: keys.VORGNO,
                            REF_CYEAR: keys.CYEAR,
                            REF_CYEAR2: keys.CYEAR2,
                            REF_NRUNNO: keys.NRUNNO,
                            APPROVER_EMPNO: devAssignState.empNo,
                            CREATED_BY: devAssignState.empNo,
                        };

                        if (
                            devAssignState.form2 &&
                            String(devAssignState.form2.STATUS) === '2'
                        ) {
                            await autoCreateForm3FromForm1({
                                ...refPayload,
                                REF_DEV_SEQ: payload.DEV_SEQ,
                            });
                            flowNotice =
                                ' และสร้าง FORM-3 (Draft) อัตโนมัติเรียบร้อยแล้ว';
                        } else {
                            const f2Res =
                                await autoCreateForm2FromForm1(refPayload);
                            flowNotice = f2Res?.idempotent
                                ? ' (เชื่อมกับ FORM-2 ที่สร้างไว้แล้ว)'
                                : ' และสร้าง FORM-2 (Draft) สำหรับสรุป Spec อัตโนมัติเรียบร้อยแล้ว';
                        }
                        await refreshLinkedForms();
                        renderForm2Banner();
                    } catch (flowErr) {
                        console.error(
                            'Auto-create IS-FORM2/3 failed:',
                            flowErr,
                        );
                        flowNotice =
                            ' (ไม่สามารถสร้าง FORM-2/FORM-3 อัตโนมัติได้ กรุณาตรวจสอบข้อมูล FORMMST)';
                    }
                }

                renderDeveloperTable();

                $('#dev-pic-select').val('').trigger('change');
                $('#dev-title-input, #dev-plantime-input').val('');
                clearDatefpk('#dev-planstart-input');
                clearDatefpk('#dev-planend-input');
                $('#dev-is-itgc-input').prop('checked', false);
                setFeedback(
                    FEEDBACK_SEL,
                    `เพิ่มผู้รับผิดชอบเรียบร้อยแล้ว${flowNotice}`,
                    'success',
                );
                await showMessage(
                    `เพิ่มผู้รับผิดชอบเรียบร้อยแล้ว${flowNotice}`,
                    'success',
                );
            } catch (err) {
                console.error('Error adding developer:', err);
                setFeedback(
                    FEEDBACK_SEL,
                    'เกิดข้อผิดพลาดในการเพิ่มผู้รับผิดชอบ',
                    'error',
                );
                await showMessage('เกิดข้อผิดพลาดในการเพิ่มผู้รับผิดชอบ');
            } finally {
                setButtonLoading($btn, false);
                syncAddDeveloperButtonState();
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
            setFeedback(FEEDBACK_SEL, '');

            try {
                await deleteDeveloperIsDev({
                    ...getFormKeys({ numeric: true }),
                    DEV_SEQ: seq,
                });
                devAssignState.developers = devAssignState.developers.filter(
                    (d) => Number(d.DEV_SEQ) !== seq,
                );
                renderDeveloperTable();
                setFeedback(
                    FEEDBACK_SEL,
                    'ลบผู้รับผิดชอบเรียบร้อยแล้ว',
                    'success',
                );
                await showMessage('ลบผู้รับผิดชอบเรียบร้อยแล้ว', 'success');
            } catch (err) {
                console.error('Error deleting developer:', err);
                setFeedback(
                    FEEDBACK_SEL,
                    'เกิดข้อผิดพลาดในการลบผู้รับผิดชอบ',
                    'error',
                );
                await showMessage('เกิดข้อผิดพลาดในการลบผู้รับผิดชอบ');
            } finally {
                $btn.prop('disabled', false);
            }
        });

    if (!isNonProject) {
        await refreshLinkedForms();
        renderForm2Banner();
        renderDeveloperTable();
    }
}
