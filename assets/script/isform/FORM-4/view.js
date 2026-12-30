import '@flaticon/flaticon-uicons/css/all/all.css';
import { formatDate } from '@amec/webasset/dayjs';
import { withLock } from '@amec/webasset/lock';
import { showLoader } from '@amec/webasset/preloader';
import {
    formRemoveError,
    requiredForm,
    showConfirm,
    showMessage,
} from '@amec/webasset/utils';
import {
    formFlowApproval,
    formHeader,
    formHeaderInfo,
} from '../../service';
import { saveForm4, searchForm4, submitForm4 } from './data.js';
import {
    collectActualBenefitsPayload,
    formatFormNo,
    getForm4Keys,
    recalculateActualSummary,
    renderActualBenefitTable,
    renderFinancialSummary,
    renderReferenceProject,
} from './shared.js';

let currentRow = null;
let formKeys = null;

function getActiveApprovalStep(form, empNo) {
    if (String(form?.CST ?? '').trim() !== '1' || !empNo) return null;
    const flowList = Array.isArray(form?.flow) ? form.flow : [];
    return (
        flowList.find(
            (step) =>
                String(step?.CSTEPST ?? '').trim() === '3' &&
                (String(step?.VAPVNO ?? '').trim() === empNo ||
                    String(step?.VREPNO ?? '').trim() === empNo),
        ) || null
    );
}

function updateStatusBadge(row) {
    const cst = String(row?.form?.CST ?? '').trim();
    const $badge = $('#f4-status-badge').removeClass(
        'badge-neutral badge-warning badge-success badge-error',
    );
    if (cst === '2' || Number(row?.STATUS) === 2) {
        $badge.addClass('badge-success').text('Approved / Evaluated');
    } else if (cst === '3' || Number(row?.STATUS) === 3) {
        $badge.addClass('badge-error').text('Cancelled / Returned');
    } else {
        $badge.addClass('badge-warning').text('Waiting for Evaluation');
    }
}

function renderEvaluationControls(row, canEdit) {
    $('#f4-evaluation-result')
        .val(row.EVALUATION_RESULT || '')
        .prop('disabled', !canEdit);
    $('#f4-remark')
        .val(row.REMARK || '')
        .prop('readonly', !canEdit);
    $('#f4-usage-note')
        .val(row.ACTUAL_USAGE_NOTE || '')
        .prop('readonly', !canEdit);

    if (canEdit) {
        $('#f4-action-bar').removeClass('hidden');
    } else {
        $('#f4-action-bar').addClass('hidden');
    }

    if (Number(row?.STATUS) === 2 || String(row?.form?.CST) === '2') {
        const evalName = row?.evaluatorInfo?.SNAME || row?.EVALUATED_BY || '-';
        const evalDate = row?.EVALUATED_AT
            ? formatDate(row.EVALUATED_AT, 'DD/MM/YYYY HH:mm')
            : '';
        $('#f4-evaluated-text').text(
            `ประเมินผลและอนุมัติเรียบร้อยแล้ว โดย ${evalName}${evalDate ? ` เมื่อ ${evalDate}` : ''}`,
        );
        $('#f4-evaluated-info').removeClass('hidden');
    } else {
        $('#f4-evaluated-info').addClass('hidden');
    }
}

async function loadForm4() {
    showLoader({ show: true });
    try {
        formKeys = getForm4Keys();
        const rows = await searchForm4({
            NFRMNO: formKeys.NFRMNO,
            VORGNO: formKeys.VORGNO,
            CYEAR: formKeys.CYEAR,
            CYEAR2: formKeys.CYEAR2,
            NRUNNO: formKeys.NRUNNO,
        });

        currentRow = Array.isArray(rows) ? rows[0] : rows;
        if (!currentRow) {
            showMessage('ไม่พบข้อมูลแบบฟอร์ม IS-FORM4', 'error');
            return;
        }

        const formNo = formatFormNo(currentRow.form || currentRow, 'IS-FORM4');
        await formHeader({
            title: 'POST-IMPLEMENTATION EVALUATION (IS-FORM4)',
            subtitle: 'แบบฟอร์มประเมินผลลัพธ์และ Actual Benefit หลังใช้งานจริง 1 เดือน',
            formno: formNo,
        });
        await formHeaderInfo(currentRow.form || currentRow);

        const activeStep = getActiveApprovalStep(currentRow.form, formKeys.EMPNO);
        const canEdit =
            Boolean(activeStep) &&
            Number(currentRow.STATUS) !== 2 &&
            Number(currentRow.STATUS) !== 3;

        updateStatusBadge(currentRow);
        renderReferenceProject(currentRow);
        renderFinancialSummary(currentRow);
        renderActualBenefitTable(currentRow, canEdit);
        renderEvaluationControls(currentRow, canEdit);

        if (currentRow.form) {
            $('#form-flow-wrap').removeClass('hidden');
            await formFlowApproval({
                NFRMNO: currentRow.NFRMNO,
                VORGNO: currentRow.VORGNO,
                CYEAR: currentRow.CYEAR,
                CYEAR2: currentRow.CYEAR2,
                NRUNNO: currentRow.NRUNNO,
            });
        }
    } catch (error) {
        console.error(error);
        showMessage(error?.message || 'ไม่สามารถโหลดข้อมูล IS-FORM4 ได้', 'error');
    } finally {
        showLoader({ show: false });
    }
}

function buildPayload(action = null) {
    return {
        NFRMNO: currentRow.NFRMNO,
        VORGNO: currentRow.VORGNO,
        CYEAR: currentRow.CYEAR,
        CYEAR2: currentRow.CYEAR2,
        NRUNNO: currentRow.NRUNNO,
        EMPNO: formKeys.EMPNO,
        actualBenefits: collectActualBenefitsPayload(),
        EVALUATION_RESULT: String($('#f4-evaluation-result').val() || '').trim() || undefined,
        ACTUAL_USAGE_NOTE: String($('#f4-usage-note').val() || '').trim() || undefined,
        REMARK: String($('#f4-remark').val() || '').trim() || undefined,
        ...(action ? { ACTION: action } : {}),
    };
}

function bindEvents() {
    $(document).on('input change', '.f4-actual-input', function () {
        if (currentRow) {
            recalculateActualSummary(currentRow);
        }
    });

    $('#f4-btn-save').on(
        'click',
        withLock(async () => {
            if (!currentRow) return;
            showLoader({ show: true });
            try {
                const res = await saveForm4(buildPayload());
                if (res?.status) {
                    showMessage('บันทึกร่างผลประเมินเรียบร้อยแล้ว', 'success');
                    await loadForm4();
                } else {
                    showMessage(res?.message || 'บันทึกข้อมูลไม่สำเร็จ', 'error');
                }
            } catch (error) {
                console.error(error);
                showMessage(error?.message || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล', 'error');
            } finally {
                showLoader({ show: false });
            }
        }),
    );

    $('#f4-btn-approve').on(
        'click',
        withLock(async () => {
            if (!currentRow) return;
            formRemoveError('#form-data');
            const valid = requiredForm('#form-data', [
                { element: '#f4-evaluation-result', message: 'กรุณาเลือกผลการประเมินโดยรวม' },
            ]);
            if (!valid) return;

            const confirmed = await showConfirm({
                title: 'ยืนยันผลประเมินและอนุมัติ',
                text: 'เมื่ออนุมัติแล้วจะไม่สามารถแก้ไข Actual Benefit ได้ ต้องการดำเนินการต่อหรือไม่?',
                icon: 'question',
            });
            if (!confirmed) return;

            showLoader({ show: true });
            try {
                const res = await submitForm4(buildPayload('approve'));
                if (res?.status) {
                    showMessage('ส่งผลประเมินและอนุมัติเรียบร้อยแล้ว', 'success');
                    await loadForm4();
                } else {
                    showMessage(res?.message || 'ดำเนินการอนุมัติไม่สำเร็จ', 'error');
                }
            } catch (error) {
                console.error(error);
                showMessage(error?.message || 'เกิดข้อผิดพลาดในการอนุมัติ', 'error');
            } finally {
                showLoader({ show: false });
            }
        }),
    );
}

$(document).ready(async () => {
    bindEvents();
    await loadForm4();
});
