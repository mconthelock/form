const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.APP_ENV || 'http://localhost:8082/form';

const MOCK_POSITIONS = [
    { SPOSCODE: '20', SPOSITION: 'Director' },
    { SPOSCODE: '30', SPOSITION: 'Section Manager' },
    { SPOSCODE: '40', SPOSITION: 'Engineer' },
    { SPOSCODE: '85', SPOSITION: 'Staff' },
];

const MOCK_USER = {
    SEMPNO: '24008',
    SNAME: 'MR. SUTTHIPONG TANGMONGKHONCHAROEN',
    SDIV: 'INFORMATION SYSTEM DIV.',
    SDIVCODE: '050101',
    SDEPT: 'IS DEVELOPMENT DEPT.',
    SDEPCODE: '050601',
    SSEC: 'WEB SYSTEM SEC.',
    SSECCODE: '050604',
    SPOSCODE: '40',
    CSTATUS: '1',
};

const MOCK_IMAGE =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

function buildMockForm2Row(overrides = {}) {
    return {
        NFRMNO: 14,
        VORGNO: '050601',
        CYEAR: '25',
        CYEAR2: '2026',
        NRUNNO: 1,
        STATUS: '0',
        SCOPE_IN: 'Test In-Scope',
        SCOPE_OUT: 'Test Out-of-Scope',
        INPUT_SPEC: 'Excel Upload',
        PROCESS_SPEC: 'Validation + Approval',
        OUTPUT_SPEC: 'Dashboard',
        PERMISSION_SPEC:
            '[POSITIONS: 20,40] ตำแหน่งที่เข้าใช้งานได้: Director, Engineer\nDirector อนุมัติได้',
        ACCEPTANCE_CRITERIA: 'UAT Pass 100%',
        REMARK: '',
        CHK_SCOPE: '1',
        CHK_MOCKUP: '1',
        CHK_LOGIC: '1',
        CHK_DATA_SOURCE: '1',
        CHK_ACCEPTANCE: '1',
        files: [],
        form: {
            NFRMNO: 14,
            VORGNO: '050601',
            CYEAR: '25',
            CYEAR2: '2026',
            NRUNNO: 1,
            CST: '0',
            VREQNO: '24008',
            VINPUTER: '24008',
            formmst: {
                VANAME: 'IS-FORM2',
                VNAME: 'Specification Confirmation',
                VDESC: 'Spec Confirmation',
            },
            flow: [],
        },
        form1: {
            SYSTEMNAME: 'Demo System',
            TITLE: 'Demo Request',
            developers: [],
        },
        ...overrides,
    };
}

async function setupApiMocks(page, form2Row = buildMockForm2Row()) {
    await page.route('**/amec/pposition/all', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(MOCK_POSITIONS),
        });
    });

    await page.route('**/users/image/*', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'text/plain',
            body: MOCK_IMAGE,
        });
    });

    await page.route('**/users/*', async (route) => {
        const url = route.request().url();
        if (url.includes('/users/image/') || url.includes('/users/search')) {
            return route.fallback();
        }
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(MOCK_USER),
        });
    });

    await page.route('**/form/is/is-form2/search', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify([form2Row]),
        });
    });
}

test.describe('FORM-2 User Roles & Permissions position checkboxes', () => {
    test('should render position checkboxes and support Select All / Unselect All in create mode', async ({
        page,
    }) => {
        await setupApiMocks(page);

        await page.goto(
            `${BASE_URL}/isform/FORM-2/form/main?no=14&orgNo=050601&y=25&empno=24008`,
        );

        const checkboxes = page.locator('#f2-permission-positions .f2-pos-chk');
        await expect(checkboxes).toHaveCount(MOCK_POSITIONS.length);
        await expect(page.locator('#f2-permission-pos-count')).toContainText(
            '0 / 4 ตำแหน่ง',
        );
        await expect(page.locator('#btn-f2-pos-unselect-all')).toBeDisabled();
        await expect(page.locator('#btn-f2-pos-select-all')).toBeEnabled();

        // Select All
        await page.locator('#btn-f2-pos-select-all').click();
        await expect(
            page.locator('#f2-permission-positions .f2-pos-chk:checked'),
        ).toHaveCount(4);
        await expect(page.locator('#f2-permission-pos-count')).toContainText(
            '4 / 4 ตำแหน่ง',
        );
        await expect(page.locator('#btn-f2-pos-select-all')).toBeDisabled();
        await expect(page.locator('#btn-f2-pos-unselect-all')).toBeEnabled();

        // Unselect All
        await page.locator('#btn-f2-pos-unselect-all').click();
        await expect(
            page.locator('#f2-permission-positions .f2-pos-chk:checked'),
        ).toHaveCount(0);
        await expect(page.locator('#f2-permission-pos-count')).toContainText(
            '0 / 4 ตำแหน่ง',
        );
        await expect(page.locator('#btn-f2-pos-unselect-all')).toBeDisabled();
    });

    test('should restore saved positions & note in edit mode and serialize PERMISSION_SPEC on Save Draft', async ({
        page,
    }) => {
        const mockRow = buildMockForm2Row();
        await setupApiMocks(page, mockRow);

        let postedBody = '';
        await page.route('**/form/is/is-form2/update', async (route) => {
            postedBody = route.request().postData() || '';
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(mockRow),
            });
        });

        await page.goto(
            `${BASE_URL}/isform/FORM-2/form/main?no=14&orgNo=050601&y=25&y2=2026&runNo=1&empno=24008&mode=2`,
        );

        await expect(
            page.locator('#f2-permission-positions .f2-pos-chk[value="20"]'),
        ).toBeChecked();
        await expect(
            page.locator('#f2-permission-positions .f2-pos-chk[value="40"]'),
        ).toBeChecked();
        await expect(
            page.locator('#f2-permission-positions .f2-pos-chk[value="30"]'),
        ).not.toBeChecked();
        await expect(page.locator('#f2-permission-spec')).toHaveValue(
            'Director อนุมัติได้',
        );
        await expect(page.locator('#f2-permission-pos-count')).toContainText(
            '2 / 4 ตำแหน่ง',
        );

        // Toggle position 30 on and update note
        await page
            .locator('#f2-permission-positions .f2-pos-chk[value="30"]')
            .check();
        await page.locator('#f2-permission-spec').fill('Section Manager ตรวจสอบได้');
        await page.locator('#btn-f2-save-draft').click();

        await expect.poll(() => postedBody).toContain('[POSITIONS: 20,30,40]');
        expect(postedBody).toContain('Director, Section Manager, Engineer');
        expect(postedBody).toContain('Section Manager ตรวจสอบได้');
    });

    test('should render readonly checked positions and note in show view', async ({
        page,
    }) => {
        await setupApiMocks(page);

        await page.goto(
            `${BASE_URL}/isform/FORM-2/form/show?no=14&orgNo=050601&y=25&y2=2026&runNo=1&empno=24008`,
        );

        await expect(
            page.locator('#f2-permission-positions .f2-pos-chk'),
        ).toHaveCount(4);
        await expect(
            page.locator('#f2-permission-positions .f2-pos-chk[value="20"]'),
        ).toBeChecked();
        await expect(
            page.locator('#f2-permission-positions .f2-pos-chk[value="20"]'),
        ).toBeDisabled();
        await expect(
            page.locator('#f2-permission-positions .f2-pos-chk[value="40"]'),
        ).toBeChecked();
        await expect(
            page.locator('#f2-permission-positions .f2-pos-chk[value="85"]'),
        ).not.toBeChecked();
        await expect(page.locator('#f2-permission-pos-count')).toContainText(
            '2 / 4 ตำแหน่ง',
        );
        await expect(page.locator('#f2-permission-spec-view')).toHaveText(
            'Director อนุมัติได้',
        );
        await expect(page.locator('#btn-f2-pos-select-all')).toHaveCount(0);
    });

    test('should auto-check and auto-uncheck Definition of Ready Checklist from form inputs', async ({
        page,
    }) => {
        await setupApiMocks(page);

        await page.goto(
            `${BASE_URL}/isform/FORM-2/form/main?no=14&orgNo=050601&y=25&empno=24008`,
        );

        await expect(page.locator('#f2-checklist-progress')).toContainText('0 / 5');
        await expect(page.locator('#chk-scope')).not.toBeChecked();
        await expect(page.locator('#chk-scope + .f2-readiness-icon')).toHaveClass(
            /fi-rr-square/,
        );

        // Placeholder / symbol-only inputs must NOT pass auto-check
        for (const junk of ['-', '---', '...', 'N/A', 'ไม่มี', 'a']) {
            await page.locator('#f2-scope-in').fill(junk);
            await expect(page.locator('#chk-scope')).not.toBeChecked();
            await expect(page.locator('#chk-scope + .f2-readiness-icon')).toHaveClass(
                /fi-rr-square/,
            );
        }

        // 1. In-Scope -> CHK_SCOPE
        await page.locator('#f2-scope-in').fill('Develop FORM-2 auto checklist');
        await expect(page.locator('#chk-scope')).toBeChecked();
        await expect(page.locator('#chk-scope + .f2-readiness-icon')).toHaveClass(
            /fi-rr-checkbox/,
        );
        await expect(page.locator('#f2-checklist-progress')).toContainText('1 / 5');

        // 2. Input & Data Source -> CHK_DATA_SOURCE
        await page.locator('#f2-input-spec').fill('Oracle DB + Excel');
        await expect(page.locator('#chk-data-source')).toBeChecked();
        await expect(page.locator('#f2-checklist-progress')).toContainText('2 / 5');

        // 3. Process + Permission -> CHK_LOGIC (requires both)
        await page.locator('#f2-process-spec').fill('Dual sign-off workflow');
        await expect(page.locator('#chk-logic')).not.toBeChecked();
        await page.locator('#btn-f2-pos-select-all').click();
        await expect(page.locator('#chk-logic')).toBeChecked();
        await expect(page.locator('#f2-checklist-progress')).toContainText('3 / 5');

        // Unselecting all positions unchecks CHK_LOGIC if note is empty
        await page.locator('#btn-f2-pos-unselect-all').click();
        await expect(page.locator('#chk-logic')).not.toBeChecked();
        await page
            .locator('#f2-permission-positions .f2-pos-chk[value="40"]')
            .check();
        await expect(page.locator('#chk-logic')).toBeChecked();

        // 4. Output / Screen / Report -> CHK_MOCKUP
        await page.locator('#f2-output-spec').fill('Web screen + PDF');
        await expect(page.locator('#chk-mockup')).toBeChecked();
        await expect(page.locator('#f2-checklist-progress')).toContainText('4 / 5');

        // 5. Acceptance Criteria -> CHK_ACCEPTANCE
        await page.locator('#f2-acceptance').fill('All UAT cases pass');
        await expect(page.locator('#chk-acceptance')).toBeChecked();
        await expect(page.locator('#f2-checklist-progress')).toContainText('5 / 5');

        // Clearing In-Scope unchecks CHK_SCOPE
        await page.locator('#f2-scope-in').fill('');
        await expect(page.locator('#chk-scope')).not.toBeChecked();
        await expect(page.locator('#chk-scope + .f2-readiness-icon')).toHaveClass(
            /fi-rr-square/,
        );
        await expect(page.locator('#f2-checklist-progress')).toContainText('4 / 5');
    });
});
