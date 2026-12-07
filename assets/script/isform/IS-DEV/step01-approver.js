import { showMessage } from '@amec/webasset/utils';
import { updateFlow } from '@amec/webasset/api/webform';
import { getRepresent } from '@amec/webasset/api/rep';
import { displayEmpInfo } from '@amec/webasset/indexDB';
import { formFlowApproval } from '../../service';
import {
    TARGET_APPROVER_DEPT,
    TARGET_APPROVER_POS,
    TARGET_STEP_CEXTDATA,
    getFormKeys,
    getActiveApprovalContext,
    setFeedback,
    setButtonLoading,
    loadDepartmentUsers,
    renderUserOptions,
} from './shared.js';

const FEEDBACK_SEL = '#step01-approver-feedback';

let step01State = {
    form: null,
    targetStep: null,
    candidates: [],
    enabled: false,
};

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
        const { NFRMNO, VORGNO, CYEAR } = getFormKeys({ numeric: true });
        const rep = await getRepresent({ NFRMNO, VORGNO, CYEAR, VEMPNO: empNo });
        const repCode =
            typeof rep === 'string'
                ? rep.trim()
                : String(rep?.VREPNO ?? rep?.EMPNO ?? '').trim();
        return repCode || empNo;
    } catch {
        return empNo;
    }
}

export async function saveStep01Approver(selectedEmpNo, { silent = false } = {}) {
    const $btn = $('#btn-change-step01-approver');
    const $select = $('#step01-approver-select');
    setButtonLoading($btn, true);
    $select.prop('disabled', true);
    setFeedback(FEEDBACK_SEL, '');

    try {
        const repEmpNo = await resolveRepresent(selectedEmpNo);
        const res = await updateFlow({
            condition: {
                ...getFormKeys({ numeric: true }),
                CEXTDATA: TARGET_STEP_CEXTDATA,
            },
            VAPVNO: selectedEmpNo,
            VREPNO: repEmpNo,
        });

        if (res === false || res?.status === false) {
            const errMsg = res?.message || 'ไม่สามารถเปลี่ยนผู้อนุมัติได้';
            setFeedback(FEEDBACK_SEL, errMsg, 'error');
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

        setFeedback(FEEDBACK_SEL, 'เปลี่ยนผู้อนุมัติเรียบร้อยแล้ว', 'success');
        if (!silent) {
            await showMessage('เปลี่ยนผู้อนุมัติเรียบร้อยแล้ว', 'success');
        }
        return true;
    } catch (err) {
        console.error('Error updating step 01 approver:', err);
        const errMsg = 'เกิดข้อผิดพลาดในการเปลี่ยนผู้อนุมัติ';
        setFeedback(FEEDBACK_SEL, errMsg, 'error');
        await showMessage(errMsg);
        return false;
    } finally {
        setButtonLoading($btn, false);
        $select.prop('disabled', false);
    }
}

export async function syncStep01ApproverBeforeApprove() {
    if (!step01State.enabled || !step01State.targetStep) return true;

    const selected = String($('#step01-approver-select').val() ?? '').trim();
    const currentApv = String(step01State.targetStep.VAPVNO ?? '').trim();
    if (selected && selected !== currentApv) {
        return saveStep01Approver(selected, { silent: true });
    }
    return true;
}

export async function initStep01ApproverChanger(form, empNo) {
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

    step01State = { form, targetStep, candidates: [], enabled: true };

    const stepName =
        targetStep.steps?.VNAME || `CEXTDATA ${TARGET_STEP_CEXTDATA}`;
    $('#step01-approver-step-name').text(stepName);
    $('#step01-approver-section').removeClass('hidden');
    setFeedback(FEEDBACK_SEL, '');

    let candidates = [];
    try {
        candidates = await loadDepartmentUsers({
            dept: TARGET_APPROVER_DEPT,
            pos: TARGET_APPROVER_POS,
        });
    } catch (err) {
        console.error('Error loading step 01 approver candidates:', err);
        setFeedback(FEEDBACK_SEL, 'ไม่สามารถโหลดรายชื่อผู้อนุมัติได้', 'error');
    }

    step01State.candidates = candidates;

    const currentApvNo = String(targetStep.VAPVNO ?? '').trim();
    const $select = $('#step01-approver-select');
    renderUserOptions($select, candidates, '-- เลือกผู้อนุมัติ --');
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
                setFeedback(FEEDBACK_SEL, '');
            }
        });

    $(document)
        .off('click.step01Change', '#btn-change-step01-approver')
        .on(
            'click.step01Change',
            '#btn-change-step01-approver',
            async function () {
                const selected = String($select.val() ?? '').trim();
                if (!selected) {
                    $select.attr('aria-invalid', 'true').trigger('focus');
                    const msg = 'กรุณาเลือกผู้อนุมัติ';
                    setFeedback(FEEDBACK_SEL, msg, 'error');
                    await showMessage(msg);
                    return;
                }
                $select.removeAttr('aria-invalid');
                await saveStep01Approver(selected);
            },
        );
}
