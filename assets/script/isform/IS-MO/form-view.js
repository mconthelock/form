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
    SUPPORT_STATUS_CONFIG,
    escapeHtml,
    getFormKeys,
    getFormQueryPayload,
    getActiveApprovalContext,
    loadSupportUsers,
    renderFormHeaderAndInfo,
    renderAttachments,
    setButtonLoading,
    setFeedback,
    toggleSoftwareSection,
} from './shared.js';

select2();

let viewContext = {
    row: null,
    form: null,
    empNo: '',
    isCextdata01Approver: false,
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
    const statusKey = Number(row.SUPPORT_STATUS || 1);
    const statusCfg = SUPPORT_STATUS_CONFIG[statusKey] || SUPPORT_STATUS_CONFIG[1];

    $('#view-support-status-badge')
        .removeClass('badge-neutral badge-info badge-success badge-warning')
        .addClass(statusCfg.badgeClass)
        .text(statusCfg.label);

    $('#view-support-pic').text(formatWorkerText(row));
    $('#view-actual-start').text(
        row.ACTUAL_START_DATE ? dayjs(row.ACTUAL_START_DATE).format('YYYY-MM-DD') : '-',
    );
    $('#view-actual-end').text(
        row.ACTUAL_END_DATE ? dayjs(row.ACTUAL_END_DATE).format('YYYY-MM-DD') : '-',
    );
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

async function savePlanSchedule({ silentSuccess = false } = {}) {
    const check = collectAndValidatePlanPayload();
    if (!check.valid) {
        setFeedback('#plan-save-feedback', check.errorMsg, 'error');
        await showMessage(check.errorMsg, 'warning');
        return false;
    }

    const $btn = $('#btn-save-plan');
    setFeedback('#plan-save-feedback');
    setButtonLoading($btn, true);

    try {
        const res = await updatePlanIsMo(check.payload);
        if (res?.data) {
            viewContext.row = res.data;
            renderPlanSummary(res.data);
            renderSupportSummary(res.data);
        }
        setFeedback('#plan-save-feedback', 'บันทึกแผนการทำงานเรียบร้อยแล้ว', 'success');
        if (!silentSuccess) {
            await showMessage('บันทึกผู้ปฏิบัติงานและแผนการทำงานเรียบร้อยแล้ว', 'success');
        }
        return true;
    } catch (error) {
        const msg = error?.message || 'ไม่สามารถบันทึกแผนการทำงานได้';
        setFeedback('#plan-save-feedback', msg, 'error');
        await showMessage(msg, 'error');
        return false;
    } finally {
        setButtonLoading($btn, false);
    }
}

async function initSupportEditor(row) {
    const $select = $('#support-pic');
    await populateWorkerSelect($select, row, '-- เลือกผู้รับผิดชอบ (IS Support) --');

    const defaultPic = row.SUPPORT_PIC || viewContext.empNo || '';
    if (defaultPic) {
        $select.val(defaultPic).trigger('change');
    }

    $('#support-status').val(String(row.SUPPORT_STATUS || 1));
    $('#support-root-cause').val(row.ROOT_CAUSE || '');
    $('#support-action-taken').val(row.ACTION_TAKEN || '');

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

async function handleSaveSupport() {
    const $btn = $('#btn-save-support');
    setFeedback('#support-save-feedback');
    setButtonLoading($btn, true);

    try {
        const payload = {
            ...getFormKeys({ numeric: true }),
            SUPPORT_PIC: String($('#support-pic').val() || '').trim(),
            SUPPORT_STATUS: Number($('#support-status').val() || 1),
            ROOT_CAUSE: String($('#support-root-cause').val() || '').trim(),
            ACTION_TAKEN: String($('#support-action-taken').val() || '').trim(),
            ACTUAL_START_DATE: String($('#actual-start-date').val() || '').trim() || undefined,
            ACTUAL_END_DATE: String($('#actual-end-date').val() || '').trim() || undefined,
            SUPPORT_UPDATED_BY: viewContext.empNo,
        };

        const res = await updateSupportIsMo(payload);
        if (res?.data) {
            viewContext.row = res.data;
            renderPlanSummary(res.data);
            renderSupportSummary(res.data);
        }
        setFeedback('#support-save-feedback', 'บันทึกผลการดำเนินงานเรียบร้อยแล้ว', 'success');
        await showMessage('บันทึกผลการดำเนินงานของทีม Support เรียบร้อยแล้ว', 'success');
    } catch (error) {
        const msg = error?.message || 'ไม่สามารถบันทึกผลการดำเนินงานได้';
        setFeedback('#support-save-feedback', msg, 'error');
        await showMessage(msg, 'error');
    } finally {
        setButtonLoading($btn, false);
    }
}

async function handleFormAction({ action, remark }) {
    try {
        if (action === 'approve' && viewContext.isCextdata01Approver) {
            const saved = await savePlanSchedule({ silentSuccess: true });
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
    $('#view-computer-uid').text(row.COMPUTER_UID || '-');
    $('#view-contact-tel').text(row.CONTACT_TEL || '-');
    $('#view-location').text(row.LOCATION || '-');

    toggleSoftwareSection(reqType);
    if (reqType === 3) {
        $('#view-sw-name').text(row.SW_NAME || '-');
        $('#view-sw-version').text(row.SW_VERSION || '-');
        $('#view-sw-reason').text(row.SW_REASON || '-');
    }

    renderAttachments(row.files || [], { editable: false });
    renderPlanSummary(row);
    renderSupportSummary(row);

    const { isApprover, isCextdata01 } = getActiveApprovalContext(row.form, empNo);
    const isCompleted = String(row.form?.CST ?? '') === '2';
    viewContext.isCextdata01Approver = isApprover && isCextdata01 && !isCompleted;

    if (viewContext.isCextdata01Approver) {
        await initPlanEditor(row);
    } else if (isApprover && !isCompleted) {
        await initSupportEditor(row);
    }

    await formApprovalBtn(row.form, {
        print: true,
        onAction: handleFormAction,
    });

    if (row.form?.flow?.length > 0) {
        $('#form-flow-wrap').removeClass('hidden');
        await formFlowApproval(row.form);
    }
}

export function initIsMoViewForm() {
    $(document).ready(async function () {
        $(document).on('click', '#btn-save-plan', () => savePlanSchedule());
        $(document).on('click', '#btn-save-support', handleSaveSupport);
        await initForm();
    });
}
