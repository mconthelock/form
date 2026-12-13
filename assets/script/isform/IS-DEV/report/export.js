import { defaultExcel, exportExcel } from '@amec/webasset/excel';
import { formatDate } from '@amec/webasset/dayjs';
import { CST_LABELS } from './data.js';

export async function exportReportToExcel(rows = []) {
    if (!rows.length) return;

    const exportData = rows.map((r) => ({
        FORM_NO: r.FORM_NO,
        SOURCE: Number(r.CATEGORY) === 1 ? 'IS-FORM1' : 'IS-DEV',
        PLANYEAR: r.PLANYEAR || '',
        SYSTEMNAME: r.SYSTEMNAME || '',
        TITLE: r.TITLE || '',
        JOBTYPE: r.JOBTYPE_DESC || '',
        DIVISION: r.ORG?.divName || '',
        DEPARTMENT: r.ORG?.deptName || '',
        REQUESTER: [r.REQ_PIC, r.REQ_NAME].filter(Boolean).join(' - '),
        REQ_DATE: r.REQ_DATE ? formatDate(r.REQ_DATE, 'YYYY-MM-DD') : '',
        DEVELOPERS: (r.DEVELOPERS || [])
            .map((d) => [d.empNo, d.name].filter(Boolean).join(' - '))
            .join('\n'),
        DEV_START_PLAN: r.DEV_START_PLAN
            ? formatDate(r.DEV_START_PLAN, 'YYYY-MM-DD')
            : '',
        DEV_END_PLAN: r.DEV_END_PLAN
            ? formatDate(r.DEV_END_PLAN, 'YYYY-MM-DD')
            : '',
        DEV_START_ACTUAL: r.DEV_START_ACTUAL
            ? formatDate(r.DEV_START_ACTUAL, 'YYYY-MM-DD')
            : '',
        DEV_END_ACTUAL: r.DEV_END_ACTUAL
            ? formatDate(r.DEV_END_ACTUAL, 'YYYY-MM-DD')
            : '',
        DEV_PLAN_HOURS: r.DEV_PLAN_HOURS ?? 0,
        DEV_ACTUAL_HOURS: r.DEV_ACTUAL_HOURS ?? 0,
        ISDEV_STATUS: r.STATUS_DESC || r.STATUS_ACTION || '',
        OVERDUE: r.IS_OVERDUE ? 'OVERDUE' : 'ON-TRACK',
        FORM2_NO: r.SPEC_CONFIRM?.form2No || '',
        SPEC_CONFIRM_STATE: r.SPEC_CONFIRM?.stateLabel || 'No Form 2',
        SPEC_CHECKLIST: r.SPEC_CONFIRM?.hasForm2
            ? `${r.SPEC_CONFIRM.checklistDone}/${r.SPEC_CONFIRM.checklistTotal}`
            : '-',
        USER_SPEC_CONFIRMED: r.SPEC_CONFIRM?.userConfirmed ? 'YES' : 'NO',
        SPEC_OVERDUE: r.SPEC_CONFIRM?.specOverdue ? 'OVERDUE' : 'ON-TRACK',
        FORM_FLOW: CST_LABELS[String(r.CST)]?.label || r.CST || '',
        LABOR_SAVED_HRS: r.ROI?.laborHoursSaved ?? 0,
        TOTAL_SAVING_KBATH: r.ROI?.totalSavingKBaht ?? 0,
        INVESTMENT_KBATH: r.ROI?.investmentKBaht ?? 0,
        NET_BENEFIT_KBATH: r.ROI?.netBenefitKBaht ?? 0,
    }));

    const workbook = await defaultExcel({
        sheetName: 'IS-DEV & FORM1 Overview',
        data: exportData,
        column: [
            { key: 'FORM_NO', header: 'Form No.' },
            { key: 'SOURCE', header: 'Source' },
            { key: 'PLANYEAR', header: 'Plan Year', type: 'number' },
            { key: 'SYSTEMNAME', header: 'System Name' },
            { key: 'TITLE', header: 'Subject / Title' },
            { key: 'JOBTYPE', header: 'Job Type' },
            { key: 'DIVISION', header: 'Division' },
            { key: 'DEPARTMENT', header: 'Department' },
            { key: 'REQUESTER', header: 'Requester' },
            { key: 'REQ_DATE', header: 'Request Date' },
            { key: 'DEVELOPERS', header: 'Developer(s)' },
            { key: 'DEV_START_PLAN', header: 'Dev Plan Start' },
            { key: 'DEV_END_PLAN', header: 'Dev Plan End' },
            { key: 'DEV_START_ACTUAL', header: 'Dev Actual Start' },
            { key: 'DEV_END_ACTUAL', header: 'Dev Actual End' },
            { key: 'DEV_PLAN_HOURS', header: 'Plan Hours', type: 'number' },
            { key: 'DEV_ACTUAL_HOURS', header: 'Actual Hours', type: 'number' },
            { key: 'ISDEV_STATUS', header: 'IS-DEV Status' },
            { key: 'OVERDUE', header: 'Schedule State' },
            { key: 'FORM2_NO', header: 'Form 2 No.' },
            { key: 'SPEC_CONFIRM_STATE', header: 'Spec Confirm Status' },
            { key: 'SPEC_CHECKLIST', header: 'Spec Checklist' },
            { key: 'USER_SPEC_CONFIRMED', header: 'User Confirmed Spec' },
            { key: 'SPEC_OVERDUE', header: 'Spec Confirm Schedule' },
            { key: 'FORM_FLOW', header: 'Form Workflow' },
            { key: 'LABOR_SAVED_HRS', header: 'Labor Saved (Hrs)', type: 'number' },
            { key: 'TOTAL_SAVING_KBATH', header: 'Total Saving (KBath)', type: 'number' },
            { key: 'INVESTMENT_KBATH', header: 'Investment (KBath)', type: 'number' },
            { key: 'NET_BENEFIT_KBATH', header: 'Net Benefit (KBath)', type: 'number' },
        ],
    });

    const stamp = formatDate(new Date(), 'YYYYMMDD_HHmm');
    await exportExcel(workbook, `IS_DEV_FORM1_Report_${stamp}`);
}
