const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.APP_ENV || 'http://localhost:8082/form';

const MOCK_REPORT_ALL = {
    scope: {
        level: 'ALL',
        empNo: '24008',
        empName: 'MR. SUTTHIPONG',
        posCode: '40',
        posName: 'STAFF',
        divCode: '050000',
        divName: 'IT & Engineering Div',
        deptCode: '050601',
        deptName: 'Information Systems Dept',
    },
    kpi: {
        total: 2,
        form1: 1,
        isDev: 1,
        pending: 0,
        inProgress: 1,
        completed: 1,
        cancelled: 0,
        overdue: 1,
        specUnconfirmed: 1,
        specOverdue: 1,
    },
    byStatus: [
        { STATUS_ID: 2, STATUS_ACTION: 'Developing', STATUS_DESC: 'In Progress', BUCKET: 'inProgress', COUNT: 1 },
        { STATUS_ID: 3, STATUS_ACTION: 'Completed', STATUS_DESC: 'Completed', BUCKET: 'completed', COUNT: 1 },
    ],
    byDepartment: [
        {
            divCode: '050000',
            divName: 'IT & Engineering Div',
            deptCode: '051401',
            deptName: 'Industrial Engineering Dept',
            total: 1,
            form1: 1,
            isDev: 0,
            pending: 0,
            inProgress: 1,
            completed: 0,
            cancelled: 0,
            overdue: 1,
            specUnconfirmed: 1,
            specOverdue: 1,
            planHours: 40,
            actualHours: 25,
            laborHoursSaved: 80,
            totalSavingKBaht: 100,
            investmentKBaht: 20,
            netBenefitKBaht: 80,
        },
        {
            divCode: '080000',
            divName: 'Finance Div',
            deptCode: '080101',
            deptName: 'Finance Dept',
            total: 1,
            form1: 0,
            isDev: 1,
            pending: 0,
            inProgress: 0,
            completed: 1,
            cancelled: 0,
            overdue: 0,
            specUnconfirmed: 0,
            specOverdue: 0,
            planHours: 16,
            actualHours: 14,
            laborHoursSaved: 20,
            totalSavingKBaht: 30,
            investmentKBaht: 0,
            netBenefitKBaht: 30,
        },
    ],
    rows: [
        {
            NFRMNO: 13, VORGNO: '050601', CYEAR: '25', CYEAR2: '2026', NRUNNO: 1,
            FORM_NO: 'IS-FORM12026-000001',
            CATEGORY: 1,
            CATEGORY_NAME: 'Annual Development Plan',
            JOBTYPE: 1,
            JOBTYPE_DESC: 'New Program',
            OBJECTIVE: 1,
            OBJECTIVE_DESC: 'Cost Reduction',
            STATUS: 2,
            STATUS_ACTION: 'Developing',
            STATUS_DESC: 'In Progress',
            STATUS_BUCKET: 'inProgress',
            CST: '1',
            IS_OVERDUE: true,
            PLANYEAR: 2026,
            SYSTEMNAME: 'IE Cost Tracker',
            TITLE: 'Annual IE Cost System',
            PURPOSE: 'Track manufacturing cost automatically',
            REQ_DATE: '2026-01-10',
            REQ_PIC: '10001',
            REQ_NAME: 'Somchai IE',
            ORG: { divCode: '050000', divName: 'IT & Engineering Div', deptCode: '051401', deptName: 'Industrial Engineering Dept', secCode: '051402', secName: 'IE Sec' },
            SPEC_CONFIRM_PLAN: '2026-01-12',
            SPEC_CONFIRM_ACTUAL: '2026-01-13',
            DEV_START_PLAN: '2026-01-15',
            DEV_END_PLAN: '2026-02-01',
            DEV_START_ACTUAL: '2026-01-16',
            DEV_END_ACTUAL: null,
            DEVELOPERS: [{ seq: 1, empNo: '24008', name: 'Dev A', title: 'Backend + UI', planHours: 40, actualHours: 25, planStart: '2026-01-15', planEnd: '2026-02-01', actualStart: '2026-01-16', actualEnd: null }],
            DEV_PLAN_HOURS: 40,
            DEV_ACTUAL_HOURS: 25,
            SPEC_CONFIRM: {
                hasForm2: true,
                form2Key: { NFRMNO: 20, VORGNO: '050601', CYEAR: '25', CYEAR2: '2026', NRUNNO: 101 },
                form2No: 'IS-FORM22026-000101',
                status: 0,
                state: 'DRAFT_INCOMPLETE',
                stateLabel: 'Draft / Checklist (2/5)',
                userCanConfirm: false,
                userConfirmed: false,
                isConfirmed: false,
                userUnconfirmed: true,
                specOverdue: true,
                checklistDone: 2,
                checklistTotal: 5,
                missingChecklist: ['Business Logic', 'Data Source', 'Acceptance Criteria'],
                userSignEmpNo: null,
                userSignName: null,
                userSignAt: null,
                isSignEmpNo: null,
                isSignName: null,
                isSignAt: null,
                confirmedDate: null,
                remark: 'Waiting user to clarify logic',
            },
            ROI: { laborHoursSaved: 80, totalSavingKBaht: 100, investmentKBaht: 20, netBenefitKBaht: 80 },
        },
        {
            NFRMNO: 14, VORGNO: '050601', CYEAR: '25', CYEAR2: '2026', NRUNNO: 2,
            FORM_NO: 'IS-DEV2026-000002',
            CATEGORY: 2,
            CATEGORY_NAME: 'Workflow Request',
            JOBTYPE: 2,
            JOBTYPE_DESC: 'Modify Program',
            OBJECTIVE: 2,
            OBJECTIVE_DESC: 'Efficiency',
            STATUS: 3,
            STATUS_ACTION: 'Completed',
            STATUS_DESC: 'Completed',
            STATUS_BUCKET: 'completed',
            CST: '2',
            IS_OVERDUE: false,
            PLANYEAR: 2026,
            SYSTEMNAME: 'Finance Export',
            TITLE: 'Modify Tax Export',
            PURPOSE: 'Add tax columns',
            REQ_DATE: '2026-02-01',
            REQ_PIC: '20001',
            REQ_NAME: 'Suda Fin',
            ORG: { divCode: '080000', divName: 'Finance Div', deptCode: '080101', deptName: 'Finance Dept', secCode: '080102', secName: 'Cost Sec' },
            SPEC_CONFIRM_PLAN: null,
            SPEC_CONFIRM_ACTUAL: null,
            DEV_START_PLAN: '2026-02-05',
            DEV_END_PLAN: '2026-02-20',
            DEV_START_ACTUAL: '2026-02-05',
            DEV_END_ACTUAL: '2026-02-18',
            DEVELOPERS: [],
            DEV_PLAN_HOURS: 16,
            DEV_ACTUAL_HOURS: 14,
            SPEC_CONFIRM: {
                hasForm2: true,
                form2Key: { NFRMNO: 20, VORGNO: '050601', CYEAR: '25', CYEAR2: '2026', NRUNNO: 102 },
                form2No: 'IS-FORM22026-000102',
                status: 2,
                state: 'CONFIRMED',
                stateLabel: 'Spec Confirmed',
                userCanConfirm: false,
                userConfirmed: true,
                isConfirmed: true,
                userUnconfirmed: false,
                specOverdue: false,
                checklistDone: 5,
                checklistTotal: 5,
                missingChecklist: [],
                userSignEmpNo: '20001',
                userSignName: 'Suda Fin',
                userSignAt: '2026-02-04',
                isSignEmpNo: '24008',
                isSignName: 'Dev A',
                isSignAt: '2026-02-04',
                confirmedDate: '2026-02-04',
                remark: null,
            },
            ROI: { laborHoursSaved: 20, totalSavingKBaht: 30, investmentKBaht: 0, netBenefitKBaht: 30 },
        },
    ],
    filterOptions: {
        divisions: [
            { code: '050000', name: 'IT & Engineering Div' },
            { code: '080000', name: 'Finance Div' },
        ],
        departments: [
            { code: '051401', name: 'Industrial Engineering Dept', divCode: '050000' },
            { code: '080101', name: 'Finance Dept', divCode: '080000' },
        ],
        developers: [{ code: '24008', name: '24008 - Dev A' }],
        statuses: [
            { STATUS_ID: 2, STATUS_DESC: 'In Progress' },
            { STATUS_ID: 3, STATUS_DESC: 'Completed' },
        ],
        types: [
            { TYPE_ID: 1, TYPE_DESC: 'New Program' },
            { TYPE_ID: 2, TYPE_DESC: 'Modify Program' },
        ],
        categories: [
            { CATEGORY_ID: 1, CATEGORY_NAME: 'Annual Development Plan' },
            { CATEGORY_ID: 2, CATEGORY_NAME: 'Workflow Request' },
        ],
        planYears: [2026],
    },
};

test.describe('IS-DEV & IS-FORM1 Overview Report', () => {
    test('shows Summary, Benefit, and Time Schedule on first tab and Request Details on second tab for ALL scope (050601)', async ({ page }) => {
        await page.route('**/form/is/is-dev/report', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(MOCK_REPORT_ALL),
            });
        });

        await page.goto(`${BASE_URL}/isform/IS-DEV/report?empno=24008`);

        await expect(page.locator('#scope-badge')).toContainText('SCOPE: ALL ORGANIZATIONS');
        await expect(page.locator('#kpi-total')).toHaveText('2');
        await expect(page.locator('#kpi-source-split')).toContainText('FORM-1: 1');
        await expect(page.locator('#kpi-source-split')).toContainText('IS-DEV: 1');
        await expect(page.locator('#kpi-in-progress')).toHaveText('1');
        await expect(page.locator('#kpi-completed')).toHaveText('1');
        await expect(page.locator('#kpi-overdue')).toHaveText('1');
        await expect(page.locator('#kpi-spec-unconfirmed')).toHaveText('1');

        // First tab (Summary, Benefit & Schedule) is active by default; Request Details tab is hidden
        await expect(page.locator('#tab-btn-summary')).toHaveAttribute('aria-selected', 'true');
        await expect(page.locator('#tab-panel-summary')).toBeVisible();
        await expect(page.locator('#tab-panel-list')).toBeHidden();

        // Summary section
        await expect(page.locator('#summary-dept-tbody')).toContainText('Industrial Engineering Dept');
        await expect(page.locator('#summary-dept-tfoot')).toContainText('130.00');

        // Benefit section
        await expect(page.locator('#benefit-labor-hours')).toHaveText('100.00 Hrs');
        await expect(page.locator('#benefit-total-saving')).toHaveText('130.00 KBath');
        await expect(page.locator('#benefit-total-investment')).toHaveText('20.00 KBath');
        await expect(page.locator('#benefit-net-total')).toHaveText('110.00 KBath');
        await expect(page.locator('#benefit-dept-bars')).toContainText('Industrial Engineering Dept');

        // Time Schedule section
        await expect(page.locator('#schedule-hours-summary')).toHaveText('56.0 / 39.0 Hrs');
        await expect(page.locator('#schedule-overdue-count')).toHaveText('1');
        await expect(page.locator('#schedule-timeline-tbody')).toContainText('IS-FORM12026-000001');
        await expect(page.locator('#schedule-timeline-tbody')).toContainText('IS-DEV2026-000002');

        // Open Detail modal from Time Schedule row
        await page.locator('.btn-schedule-detail').first().click();
        await expect(page.locator('#isdev-detail-modal')).toBeVisible();
        await expect(page.locator('#modal-spec-missing')).toContainText('Business Logic, Data Source, Acceptance Criteria');
        await expect(page.locator('#modal-roi-hours')).toHaveText('80.00 Hrs');
        await expect(page.locator('#modal-roi-saving')).toHaveText('100.00 KBath');
        await expect(page.locator('#modal-roi-invest')).toHaveText('20.00 KBath');
        await expect(page.locator('#modal-roi-net')).toHaveText('80.00 KBath');
        await page.locator('#isdev-detail-modal button:has-text("Close")').click();

        // Switch to Request Details tab
        await page.locator('#tab-btn-list').click();
        await expect(page.locator('#tab-btn-list')).toHaveAttribute('aria-selected', 'true');
        await expect(page.locator('#tab-panel-list')).toBeVisible();
        await expect(page.locator('#tab-panel-summary')).toBeHidden();

        // Table shows both IS-FORM1 and IS-DEV rows + Form 2 spec status
        await expect(page.locator('#isdev-report-table')).toContainText('IS-FORM12026-000001');
        await expect(page.locator('#isdev-report-table')).toContainText('Draft / Checklist (2/5)');
        await expect(page.locator('#isdev-report-table')).toContainText('SPEC OVERDUE');
        await expect(page.locator('#isdev-report-table')).toContainText('IS-DEV2026-000002');
        await expect(page.locator('#isdev-report-table')).toContainText('Spec Confirmed');

        // Open Detail modal from Request Details table
        await page.locator('.btn-view-detail').first().click();
        await expect(page.locator('#isdev-detail-modal')).toBeVisible();
        await page.locator('#isdev-detail-modal button:has-text("Close")').click();
    });

    test('hides Division and Department filters for DEPARTMENT scope', async ({ page }) => {
        const deptOnlyPayload = {
            ...MOCK_REPORT_ALL,
            scope: {
                level: 'DEPARTMENT',
                empNo: '10001',
                empName: 'Somchai IE',
                posCode: '40',
                posName: 'ENGINEER',
                divCode: '050000',
                divName: 'IT & Engineering Div',
                deptCode: '051401',
                deptName: 'Industrial Engineering Dept',
            },
            rows: [MOCK_REPORT_ALL.rows[0]],
        };

        await page.route('**/form/is/is-dev/report', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(deptOnlyPayload),
            });
        });

        await page.goto(`${BASE_URL}/isform/IS-DEV/report?empno=10001`);

        await expect(page.locator('#scope-badge')).toContainText('SCOPE: DEPARTMENT');
        await expect(page.locator('#filter-division-wrap')).toBeHidden();
        await expect(page.locator('#filter-department-wrap')).toBeHidden();
    });
});
