import '@flaticon/flaticon-uicons/css/all/all.css';
import '@amec/webasset/css/select2.min.css';
import dayjs from 'dayjs';
import select2 from 'select2';
import { setSelect2 } from '@amec/webasset/select2';
import { setDatePicker, setDatefpk } from '@amec/webasset/flatpickr';
import { showMessage } from '@amec/webasset/utils';
import { doaction } from '@amec/webasset/api/webform';
import { redirectWebflow } from '@amec/webasset/form';
import { formFlowApproval, formApprovalBtn } from '../../service';
import { getFormIsMo, updatePlanIsMo, updateSupportIsMo } from './data.js';
import {
    DEFAULT_FORM_MST,
    REQ_TYPE_LABELS,
    PRIORITY_CONFIG,
    escapeHtml,
    getFormKeys,
    getFormQueryPayload,
    getActiveApprovalContext,
    loadSupportUsers,
    renderFormHeaderAndInfo,
    renderAttachments,
    setFeedback,
    toggleSoftwareSection,
} from './shared.js';

select2();

let viewContext = {
    row: null,
    form: null,
    empNo: '',
    isCextdata01Approver: false,
    isCextdata02Approver: false,
};

function formatWorkerText(row) {
    return row.supportUser?.SNAME
        ? `${row.SUPPORT_PIC} - ${row.supportUser.SNAME}`
        : row.SUPPORT_PIC || '-';
}

function renderPlanSummary(row) {
    $('#view-plan-pic').text(formatWorkerText(row));
    $('#view-plan-start').text(
        row.PLAN_START_DATE ? dayjs(row.PLAN_START_DATE).format('YYYY-MM-DD') : '-',
    );
    $('#view-plan-end').text(
        row.PLAN_END_DATE ? dayjs(row.PLAN_END_DATE).format('YYYY-MM-DD') : '-',
    );
    const hours =
        row.PLAN_HOURS !== null && row.PLAN_HOURS !== undefined && row.PLAN_HOURS !== ''
            ? `${Number(row.PLAN_HOURS)} ชม.`
            : '-';
    $('#view-plan-hours').text(hours);
}

function renderSupportSummary(row) {
    $('#view-actual-start').text(
        row.ACTUAL_START_DATE ? dayjs(row.ACTUAL_START_DATE).format('YYYY-MM-DD') : '-',
    );
    $('#view-actual-end').text(
        row.ACTUAL_END_DATE ? dayjs(row.ACTUAL_END_DATE).format('YYYY-MM-DD') : '-',
    );
    const actualHours =
        row.ACTUAL_HOURS !== null && row.ACTUAL_HOURS !== undefined && row.ACTUAL_HOURS !== ''
            ? `${Number(row.ACTUAL_HOURS)} ชม.`
            : '-';
    $('#view-actual-hours').text(actualHours);
    $('#view-root-cause').text(row.ROOT_CAUSE || '-');
    $('#view-action-taken').text(row.ACTION_TAKEN || '-');
}

async function populateWorkerSelect($select, row, placeholder) {
    const users = await loadSupportUsers();
    $select.empty().append(`<option value="">${escapeHtml(placeholder)}</option>`);

    const seen = new Set();
    users.forEach((u) => {
        const empNo = String(u.SEMPNO ?? '').trim();
        if (!empNo || seen.has(empNo)) return;
        seen.add(empNo);
        const name = String(u.SNAME ?? '').trim();
        $select.append(
            `<option value="${escapeHtml(empNo)}">${escapeHtml(`${empNo} - ${name}`)}</option>`,
        );
    });

    if (row.SUPPORT_PIC && !seen.has(row.SUPPORT_PIC)) {
        const label = formatWorkerText(row);
        $select.append(
            `<option value="${escapeHtml(row.SUPPORT_PIC)}">${escapeHtml(label)}</option>`,
        );
    }

    await setSelect2({
        element: `#${$select.attr('id')}`,
        placeholder,
    });
}

async function initPlanEditor(row) {
    const $select = $('#plan-worker-pic');
    await populateWorkerSelect($select, row, '-- เลือกผู้ปฏิบัติงาน --');

    if (row.SUPPORT_PIC) {
        $select.val(row.SUPPORT_PIC).trigger('change');
    }

    await setDatePicker({
        element: '#plan-start-date',
        altInput: true,
        allowInput: true,
        altFormat: 'Y-m-d',
        dateFormat: 'Y-m-d',
    });
    await setDatePicker({
        element: '#plan-end-date',
        altInput: true,
        allowInput: true,
        altFormat: 'Y-m-d',
        dateFormat: 'Y-m-d',
    });

    if (row.PLAN_START_DATE) {
        setDatefpk('#plan-start-date', dayjs(row.PLAN_START_DATE).format('YYYY-MM-DD'));
    }
    if (row.PLAN_END_DATE) {
        setDatefpk('#plan-end-date', dayjs(row.PLAN_END_DATE).format('YYYY-MM-DD'));
    }
    if (row.PLAN_HOURS !== null && row.PLAN_HOURS !== undefined) {
        $('#plan-hours').val(row.PLAN_HOURS);
    }

    $('#plan-readonly-wrap').addClass('hidden');
    $('#plan-edit-wrap').removeClass('hidden');
}

function collectAndValidatePlanPayload() {
    const workerPic = String($('#plan-worker-pic').val() || '').trim();
    const planStart = String($('#plan-start-date').val() || '').trim();
    const planEnd = String($('#plan-end-date').val() || '').trim();
    const planHours = Number($('#plan-hours').val());

    $('#plan-edit-wrap').find('.border-red-500').removeClass('border-red-500');

    let errorMsg = '';
    if (!workerPic) {
        $('#plan-worker-pic')
            .next('.select2-container')
            .find('.select2-selection')
            .addClass('border-red-500');
        errorMsg = 'กรุณาเลือกชื่อคนทำงาน (ผู้ปฏิบัติงาน)';
    } else if (!planStart) {
        $('#plan-start-date').addClass('border-red-500');
        errorMsg = 'กรุณาระบุแผนเริ่มงาน';
    } else if (!planEnd) {
        $('#plan-end-date').addClass('border-red-500');
        errorMsg = 'กรุณาระบุแผนจบงาน';
    } else if (dayjs(planEnd).isBefore(dayjs(planStart), 'day')) {
        $('#plan-end-date').addClass('border-red-500');
        errorMsg = 'แผนจบงานต้องไม่น้อยกว่าแผนเริ่มงาน';
    } else if (!Number.isFinite(planHours) || planHours <= 0) {
        $('#plan-hours').addClass('border-red-500');
        errorMsg = 'กรุณาระบุจำนวนชั่วโมงทำงานให้ถูกต้อง (มากกว่า 0)';
    }

    if (errorMsg) {
        return { valid: false, errorMsg };
    }

    return {
        valid: true,
        payload: {
            ...getFormKeys({ numeric: true }),
            SUPPORT_PIC: workerPic,
            PLAN_START_DATE: planStart,
            PLAN_END_DATE: planEnd,
            PLAN_HOURS: planHours,
            SUPPORT_UPDATED_BY: viewContext.empNo,
        },
    };
}

async function savePlanSchedule() {
    const check = collectAndValidatePlanPayload();
    if (!check.valid) {
        setFeedback('#plan-save-feedback', check.errorMsg, 'error');
        await showMessage(check.errorMsg, 'warning');
        return false;
    }

    setFeedback('#plan-save-feedback');

    try {
        const res = await updatePlanIsMo(check.payload);
        if (res?.data) {
            viewContext.row = res.data;
            viewContext.form = res.data.form || viewContext.form;
            renderPlanSummary(res.data);
            renderSupportSummary(res.data);
            if (res.data.form?.flow?.length > 0) {
                $('#form-flow-wrap').removeClass('hidden');
                await formFlowApproval(res.data.form);
            }
        }
        return true;
    } catch (error) {
        const msg = error?.message || 'ไม่สามารถบันทึกแผนการทำงานได้';
        setFeedback('#plan-save-feedback', msg, 'error');
        await showMessage(msg, 'error');
        return false;
    }
}

async function initSupportEditor(row) {
    $('#support-root-cause').val(row.ROOT_CAUSE || '');
    $('#support-action-taken').val(row.ACTION_TAKEN || '');
    if (row.ACTUAL_HOURS !== null && row.ACTUAL_HOURS !== undefined) {
        $('#actual-hours').val(row.ACTUAL_HOURS);
    }

    await setDatePicker({
        element: '#actual-start-date',
        altInput: true,
        allowInput: true,
        altFormat: 'Y-m-d',
        dateFormat: 'Y-m-d',
    });
    await setDatePicker({
        element: '#actual-end-date',
        altInput: true,
        allowInput: true,
        altFormat: 'Y-m-d',
        dateFormat: 'Y-m-d',
    });

    if (row.ACTUAL_START_DATE) {
        setDatefpk('#actual-start-date', dayjs(row.ACTUAL_START_DATE).format('YYYY-MM-DD'));
    }
    if (row.ACTUAL_END_DATE) {
        setDatefpk('#actual-end-date', dayjs(row.ACTUAL_END_DATE).format('YYYY-MM-DD'));
    }

    $('#support-readonly-wrap').addClass('hidden');
    $('#support-edit-wrap').removeClass('hidden');
}

function collectAndValidateSupportPayload() {
    const actualStart = String($('#actual-start-date').val() || '').trim();
    const actualEnd = String($('#actual-end-date').val() || '').trim();
    const actualHours = Number($('#actual-hours').val());
    const rootCause = String($('#support-root-cause').val() || '').trim();
    const actionTaken = String($('#support-action-taken').val() || '').trim();

    $('#support-edit-wrap').find('.border-red-500').removeClass('border-red-500');

    let errorMsg = '';
    if (!actualStart) {
        $('#actual-start-date').addClass('border-red-500');
        errorMsg = 'กรุณาระบุวันที่เริ่มดำเนินการ';
    } else if (!actualEnd) {
        $('#actual-end-date').addClass('border-red-500');
        errorMsg = 'กรุณาระบุวันที่แล้วเสร็จ';
    } else if (dayjs(actualEnd).isBefore(dayjs(actualStart), 'day')) {
        $('#actual-end-date').addClass('border-red-500');
        errorMsg = 'วันที่แล้วเสร็จต้องไม่น้อยกว่าวันที่เริ่มดำเนินการ';
    } else if (!Number.isFinite(actualHours) || actualHours <= 0) {
        $('#actual-hours').addClass('border-red-500');
        errorMsg = 'กรุณาระบุชั่วโมงทำงานจริงให้ถูกต้อง (มากกว่า 0)';
    } else if (!actionTaken) {
        $('#support-action-taken').addClass('border-red-500');
        errorMsg = 'กรุณาระบุรายละเอียดการดำเนินการแก้ไขหรือติดตั้ง';
    }

    if (errorMsg) {
        return { valid: false, errorMsg };
    }

    return {
        valid: true,
        payload: {
            ...getFormKeys({ numeric: true }),
            SUPPORT_STATUS: 3,
            ROOT_CAUSE: rootCause,
            ACTION_TAKEN: actionTaken,
            ACTUAL_START_DATE: actualStart,
            ACTUAL_END_DATE: actualEnd,
            ACTUAL_HOURS: actualHours,
            SUPPORT_UPDATED_BY: viewContext.empNo,
        },
    };
}

async function saveSupportResult() {
    const check = collectAndValidateSupportPayload();
    if (!check.valid) {
        setFeedback('#support-save-feedback', check.errorMsg, 'error');
        await showMessage(check.errorMsg, 'warning');
        return false;
    }

    setFeedback('#support-save-feedback');

    try {
        const res = await updateSupportIsMo(check.payload);
        if (res?.data) {
            viewContext.row = res.data;
            renderPlanSummary(res.data);
            renderSupportSummary(res.data);
        }
        return true;
    } catch (error) {
        const msg = error?.message || 'ไม่สามารถบันทึกผลการดำเนินงานได้';
        setFeedback('#support-save-feedback', msg, 'error');
        await showMessage(msg, 'error');
        return false;
    }
}

async function handleFormAction({ action, remark }) {
    try {
        if (action === 'approve' && viewContext.isCextdata01Approver) {
            const saved = await savePlanSchedule();
            if (!saved) return;
        }
        if (action === 'approve' && viewContext.isCextdata02Approver) {
            const saved = await saveSupportResult();
            if (!saved) return;
        }

        const res = await doaction({
            ...getFormQueryPayload(),
            ACTION: action,
            REMARK: remark,
        });

        if (res?.status === false) {
            await showMessage(res.message || 'ไม่สามารถดำเนินการอนุมัติได้', 'error');
            return;
        }

        await showMessage('ดำเนินการเรียบร้อยแล้ว', 'success');
        redirectWebflow();
    } catch (error) {
        await showMessage(error?.message || 'เกิดข้อผิดพลาดในการดำเนินการ', 'error');
    }
}

async function initForm() {
    const empNo = String($('#EMPNO').val() || '').trim();
    viewContext.empNo = empNo;

    const rows = await getFormIsMo(getFormQueryPayload());
    const row = Array.isArray(rows) ? rows[0] : rows;

    if (!row) {
        await renderFormHeaderAndInfo(null, {
            defaultFormMst: DEFAULT_FORM_MST,
            fallbackHeader: true,
        });
        await formApprovalBtn(null, { print: true });
        return;
    }

    viewContext.row = row;
    viewContext.form = row.form || null;

    await renderFormHeaderAndInfo(row, {
        defaultFormMst: DEFAULT_FORM_MST,
        fallbackHeader: true,
    });

    const reqType = Number(row.REQ_TYPE || 1);
    $('#view-req-type').text(REQ_TYPE_LABELS[reqType] || '-');

    const priorityCfg = PRIORITY_CONFIG[Number(row.PRIORITY || 1)] || PRIORITY_CONFIG[1];
    $('#view-priority').html(
        `<span class="badge ${priorityCfg.badgeClass} text-sm">${escapeHtml(priorityCfg.label)}</span>`,
    );

    $('#view-expected-date').text(
        row.EXPECTED_DATE ? dayjs(row.EXPECTED_DATE).format('YYYY-MM-DD') : '-',
    );
    $('#view-title').text(row.TITLE || '-');
    $('#view-detail').text(row.DETAIL || '-');
    $('#view-computer-name').text(row.COMPUTER_NAME || '-');
    $('#view-contact-tel').text(row.CONTACT_TEL || '-');
    $('#view-location').text(row.LOCATION || '-');

    toggleSoftwareSection(reqType);
    if (reqType === 3) {
        $('#view-sw-name').text(row.SW_NAME || '-');
        $('#view-sw-version').text(row.SW_VERSION || '-');
        $('#view-sw-reason').text(row.SW_REASON || '-');
    }

    renderAttachments(row.files || [], { editable: false });

    const { isApprover, isCextdata01, isCextdata02 } = getActiveApprovalContext(
        row.form,
        empNo,
    );
    const isCompleted = String(row.form?.CST ?? '') === '2';
    const hasPlanData = Boolean(
        row.SUPPORT_PIC ||
            row.PLAN_START_DATE ||
            row.PLAN_END_DATE ||
            (row.PLAN_HOURS !== null && row.PLAN_HOURS !== undefined && row.PLAN_HOURS !== ''),
    );
    const hasSupportResult = Boolean(
        row.ROOT_CAUSE ||
            row.ACTION_TAKEN ||
            row.ACTUAL_START_DATE ||
            row.ACTUAL_END_DATE ||
            (row.ACTUAL_HOURS !== null &&
                row.ACTUAL_HOURS !== undefined &&
                row.ACTUAL_HOURS !== ''),
    );

    const showPlanSection = isCextdata01 || isCextdata02 || hasPlanData || isCompleted;
    const showSupportSection = isCextdata02 || hasSupportResult || isCompleted;

    $('#plan-assignment-section').toggleClass('hidden', !showPlanSection);
    $('#support-action-section').toggleClass('hidden', !showSupportSection);

    viewContext.isCextdata01Approver = isApprover && isCextdata01 && !isCompleted;
    viewContext.isCextdata02Approver = isApprover && isCextdata02 && !isCompleted;

    if (showPlanSection) {
        renderPlanSummary(row);
        if (viewContext.isCextdata01Approver) {
            await initPlanEditor(row);
        }
    }

    if (showSupportSection) {
        renderSupportSummary(row);
        if (viewContext.isCextdata02Approver) {
            await initSupportEditor(row);
        }
    }

    await formApprovalBtn(row.form || null, {
        approve: true,
        reject: true,
        return: false,
        remark: true,
        print: true,
        empno: empNo,
        onApprove: handleFormAction,
        onReject: handleFormAction,
        onReturn: handleFormAction,
    });

    if (row.form?.flow?.length > 0) {
        $('#form-flow-wrap').removeClass('hidden');
        await formFlowApproval(row.form);
    }
}

export function initIsMoViewForm() {
    $(document).ready(async function () {
        await initForm();
    });
}
