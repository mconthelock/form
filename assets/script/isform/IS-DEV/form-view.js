import '@flaticon/flaticon-uicons/css/all/all.css';
import dayjs from 'dayjs';
import { showMessage } from '@amec/webasset/utils';
import {
    doaction,
    updateFlow,
    deleteFlowStep,
} from '@amec/webasset/api/webform';
import { redirectWebflow } from '@amec/webasset/form';
import { formFlowApproval, formApprovalBtn } from '../../service';
import {
    getFormIsDev,
    renderBenefitTable,
    autoCreateForm2FromForm1,
} from './data.js';
import { initLaborTable } from './labor.js';
import { initInvestmentTable } from './investment.js';
import {
    DEFAULT_FORM_MST,
    REQUEST_TYPE_LABELS,
    findSystemStep,
    isProjectJobType,
    isNonProjectJobType,
    escapeHtml,
    getFormKeys,
    getFormQueryPayload,
    getActiveApprovalContext,
    resolveRepresent,
    renderFormHeaderAndInfo,
    toggleRoiSection,
    recalculateTotals,
    renderAttachments,
} from './shared.js';
import {
    initStep01ApproverChanger,
    syncStep01ApproverBeforeApprove,
} from './step01-approver.js';
import {
    initDeveloperAssignment,
    validateDeveloperAssignmentBeforeApprove,
    getAssignedDeveloperPic,
} from './developer.js';

export { renderAttachments };

let viewContext = {
    form: null,
    empNo: '',
    jobType: null,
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

async function handleFormAction({ action, remark }) {
    try {
        let shouldAutoCreateForm2 = false;

        if (action === 'approve') {
            const { isApprover, isCextdata01, isDeveloperStep, currentStep } =
                getActiveApprovalContext(viewContext.form, viewContext.empNo);

            if (isApprover && isDeveloperStep) {
                await showMessage(
                    'ผู้รับผิดชอบ (Developer) ไม่สามารถอนุมัติแบบฟอร์มจากหน้านี้ได้ กรุณาไปปิดงานที่ระบบ ITAdmin เท่านั้น',
                );
                return;
            }

            if (!(await syncStep01ApproverBeforeApprove())) return;
            if (!(await validateDeveloperAssignmentBeforeApprove())) return;

            const isLastStep =
                String(currentStep?.CSTEPNEXTNO ?? '').trim() === '00';

            if (isApprover && isCextdata01) {
                const flowList = Array.isArray(viewContext.form?.flow)
                    ? viewContext.form.flow
                    : [];
                const systemStep = findSystemStep(flowList, currentStep);
                const systemStepNo = String(systemStep?.CSTEPNO ?? '').trim();

                if (isNonProjectJobType(viewContext.jobType)) {
                    const devPic = getAssignedDeveloperPic();
                    if (!devPic) {
                        await showMessage(
                            'กรุณาเพิ่มผู้รับผิดชอบ (IS-Developer) อย่างน้อย 1 คนก่อนอนุมัติ',
                        );
                        return;
                    }
                    if (!systemStepNo) {
                        await showMessage(
                            'ไม่พบขั้นตอนถัดไป (SYSTEM) สำหรับอัปเดตผู้อนุมัติ',
                        );
                        return;
                    }
                    const repEmpNo = await resolveRepresent(devPic);
                    const updateRes = await updateFlow({
                        condition: {
                            ...getFormKeys({ numeric: true }),
                            CSTEPNO: systemStepNo,
                        },
                        VAPVNO: devPic,
                        VREPNO: repEmpNo,
                    });
                    if (updateRes === false || updateRes?.status === false) {
                        await showMessage(
                            updateRes?.message ||
                                `ไม่สามารถอัปเดตผู้อนุมัติขั้นตอน Step ${systemStepNo} (SYSTEM) ได้`,
                        );
                        return;
                    }
                } else if (isProjectJobType(viewContext.jobType)) {
                    if (systemStepNo) {
                        const delRes = await deleteFlowStep({
                            ...getFormKeys({ numeric: true }),
                            CSTEPNO: systemStepNo,
                        });
                        if (delRes === false || delRes?.status === false) {
                            await showMessage(
                                delRes?.message ||
                                    `ไม่สามารถลบขั้นตอน Step ${systemStepNo} (SYSTEM) ได้`,
                            );
                            return;
                        }
                    }
                    shouldAutoCreateForm2 = true;
                }
            } else if (
                isApprover &&
                isLastStep &&
                isProjectJobType(viewContext.jobType)
            ) {
                shouldAutoCreateForm2 = true;
            }
        }

        const res = await doaction({
            ...getFormQueryPayload(),
            ACTION: action,
            REMARK: remark,
        });

        if (res && res.status) {
            const isCompleted =
                res.CST === undefined || String(res.CST).trim() === '2';
            if (shouldAutoCreateForm2 && isCompleted) {
                try {
                    const keys = getFormKeys({ numeric: true });
                    const f2Res = await autoCreateForm2FromForm1({
                        REF_NFRMNO: keys.NFRMNO,
                        REF_VORGNO: keys.VORGNO,
                        REF_CYEAR: keys.CYEAR,
                        REF_CYEAR2: keys.CYEAR2,
                        REF_NRUNNO: keys.NRUNNO,
                        APPROVER_EMPNO: viewContext.empNo,
                        CREATED_BY: viewContext.empNo,
                    });
                    if (f2Res?.status === false) {
                        await showMessage(
                            f2Res?.message ||
                                'อนุมัติแบบฟอร์มเรียบร้อยแล้ว แต่ไม่สามารถสร้าง FORM-2 อัตโนมัติได้ กรุณาตรวจสอบข้อมูล',
                        );
                    }
                } catch (form2Err) {
                    console.error('Auto-create IS-FORM2 failed:', form2Err);
                    await showMessage(
                        'อนุมัติแบบฟอร์มเรียบร้อยแล้ว แต่ไม่สามารถสร้าง FORM-2 อัตโนมัติได้ กรุณาตรวจสอบข้อมูล',
                    );
                }
            }
            redirectWebflow();
        } else {
            await showMessage(res?.message || 'ไม่สามารถดำเนินการอนุมัติได้');
        }
    } catch (err) {
        console.error('Approval action error:', err);
        await showMessage('เกิดข้อผิดพลาดในการดำเนินการ กรุณาลองใหม่อีกครั้ง');
    }
}

function redirectDraftOwnerToEdit(row, empNo) {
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
            return true;
        }
    }
    return false;
}

function populateMappedViewFields(row, jobType) {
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

    $('#form-data')
        .find('.map-data')
        .each(function () {
            const key = $(this).data('key');
            const group = $(this).data('group');
            const value =
                group == ''
                    ? res[key]
                    : res[group]
                      ? res[group][key]
                      : undefined;
            $(this).html(escapeHtml(value ?? '').replace(/\n/g, '<br>'));
        });

    if (String(row.AS400) === '1') {
        $('#as400').toggleClass('fi-rr-square');
        $('#as400').toggleClass('fi-rr-checkbox');
    }
    if (String(row.WINDOWS) === '1') {
        $('#windows').toggleClass('fi-rr-square');
        $('#windows').toggleClass('fi-rr-checkbox');
    }
}

async function initForm(defaultFormMst) {
    const data = await getFormIsDev(getFormQueryPayload());
    if (!data || !data[0]) return;

    const row = data[0];
    const empNo = String($('#EMPNO').val() ?? '').trim();
    if (redirectDraftOwnerToEdit(row, empNo)) return;

    await renderFormHeaderAndInfo(row, {
        defaultFormMst,
        fallbackHeader: true,
    });

    const { isApprover, isDeveloperStep } = getActiveApprovalContext(
        row.form,
        empNo,
    );
    const isDeveloperApprover = isApprover && isDeveloperStep;

    await formApprovalBtn(row.form || null, {
        approve: !isDeveloperApprover,
        reject: true,
        return: false,
        remark: true,
        print: true,
        empno: $('#EMPNO').val(),
        onApprove: handleFormAction,
        onReject: handleFormAction,
        onReturn: handleFormAction,
    });
    $('#developer-approve-notice').toggleClass('hidden', !isDeveloperApprover);

    if (Array.isArray(row.form?.flow) && row.form.flow.length > 0) {
        $('#form-flow-wrap').removeClass('hidden');
        await formFlowApproval(row.form);
    }
    await initStep01ApproverChanger(row.form, empNo);
    await initDeveloperAssignment(row, empNo);

    const jobType = row.JOBTYPE ?? row.REQUEST_TYPE ?? row.type?.TYPE_ID;
    viewContext = {
        form: row.form || null,
        empNo,
        jobType,
    };
    window.__onDebugApproveComplete = async ({ lastEmpNo, isCompleted }) => {
        if (!isCompleted || !isProjectJobType(viewContext.jobType)) return;
        const keys = getFormKeys({ numeric: true });
        const approver = String(lastEmpNo || viewContext.empNo || '').trim();
        await autoCreateForm2FromForm1({
            REF_NFRMNO: keys.NFRMNO,
            REF_VORGNO: keys.VORGNO,
            REF_CYEAR: keys.CYEAR,
            REF_CYEAR2: keys.CYEAR2,
            REF_NRUNNO: keys.NRUNNO,
            APPROVER_EMPNO: approver,
            CREATED_BY: approver,
        });
    };
    toggleRoiSection(jobType);
    populateMappedViewFields(row, jobType);
    renderAttachments(row.files || row.attachments || row.file || []);

    await renderBenefitTable({
        readonly: true,
        values: row.benefit || row.benefits || [],
    });
    await initLaborTable({
        readonly: true,
        data: row.manhours || row.manhour || row.labor || [],
    });
    await initInvestmentTable({
        readonly: true,
        data: row.invest || row.investments || row.investment || [],
    });

    await recalculateTotals();
}
