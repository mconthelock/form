const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.APP_ENV || 'http://localhost:8082/form';

const MOCK_USERS = {
    24008: {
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
    },
};

const MOCK_IMAGE =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const MOCK_OBJECTIVES = [
    { OBJ_ID: 1, OBJ_NAME: 'Cost Reduction' },
    { OBJ_ID: 2, OBJ_NAME: 'Work Efficiency' },
    { OBJ_ID: 8, OBJ_NAME: 'Other' },
];

const MOCK_POSITIONS = [
    { SPOSCODE: '20', SPOSITION: 'Director' },
    { SPOSCODE: '40', SPOSITION: 'Engineer' },
    { SPOSCODE: '50', SPOSITION: 'Senior Engineer' },
    { SPOSCODE: '85', SPOSITION: 'Staff' },
];

const CURRENT_YEAR = new Date().getFullYear().toString();

const MOCK_LABOR_COST = [
    { FYEAR: CURRENT_YEAR, POSITION: '40', COST: 500 },
    { FYEAR: CURRENT_YEAR, POSITION: '50', COST: 800 },
];

const MOCK_DEVICES = [
    { DNO: 1, DEVICE: 'Desktop PC', STANDARD_COST: 25000 },
    { DNO: 2, DEVICE: 'Barcode Scanner', STANDARD_COST: 5000 },
];

async function setupApiMocks(page) {
    await page.route('**/calendar/range', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify([]),
        });
    });

    await page.route('**/users/image/*', async (route) => {
        const empno = route.request().url().split('/').pop();
        if (MOCK_USERS[empno]) {
            await route.fulfill({
                status: 200,
                contentType: 'text/plain',
                body: MOCK_IMAGE,
            });
        } else {
            await route.fulfill({ status: 404, body: 'Not found' });
        }
    });

    await page.route('**/users/*', async (route) => {
        const url = route.request().url();
        if (url.includes('/users/image/') || url.includes('/users/search')) {
            return route.fallback();
        }
        const empno = url.split('/').pop();
        if (MOCK_USERS[empno]) {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(MOCK_USERS[empno]),
            });
        } else {
            await route.fulfill({
                status: 404,
                contentType: 'application/json',
                body: JSON.stringify({ message: 'User not found' }),
            });
        }
    });

    await page.route('**/form/is/is-dev/objective/all', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(MOCK_OBJECTIVES),
        });
    });

    await page.route('**/amec/pposition/all', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(MOCK_POSITIONS),
        });
    });

    await page.route('**/form/is/is-dev/laborcost/all', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(MOCK_LABOR_COST),
        });
    });

    await page.route('**/form/is/is-dev/device/all', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(MOCK_DEVICES),
        });
    });
}

test.describe('FORM-1 Form Controller (application/controllers/isform/FORM-1/Form.php)', () => {
    test.beforeEach(async ({ page }) => {
        await setupApiMocks(page);
    });

    test.describe('Create Mode: main() without NRUNNO', () => {
        test('should render FORM-1 create view with CATEGORY=1, Development Outline Sheet header, and only Request Types 1-2 visible', async ({
            page,
        }) => {
            await page.goto(
                `${BASE_URL}/isform/FORM-1/form/main?no=13&orgNo=050601&y=25&empno=24008`,
            );

            await expect(page.locator('#form-header-title')).toContainText(
                'Development Outline Sheet',
            );
            await expect(page.locator('#form-is-dev')).toBeVisible();
            await expect(page.locator('input[data-map="CATEGORY"]')).toHaveValue('1');
            await expect(page.locator('input[data-map="PLANYEAR"]')).toHaveValue(
                CURRENT_YEAR,
            );
            await expect(page.locator('#form-header-req .name')).toContainText(
                MOCK_USERS['24008'].SNAME,
            );

            await expect(page.locator('input.job-type[value="1"]')).toBeVisible();
            await expect(page.locator('input.job-type[value="2"]')).toBeVisible();
            await expect(
                page.locator('input.job-type[value="3"]').locator('..'),
            ).toBeHidden();
            await expect(
                page.locator('input.job-type[value="3"]'),
            ).toBeDisabled();
            await expect(
                page.locator('input.job-type[value="4"]').locator('..'),
            ).toBeHidden();
            await expect(
                page.locator('input.job-type[value="5"]').locator('..'),
            ).toBeHidden();
        });

        test('should submit FORM-1 create form with ROI data via POST /form/is/is-dev/create', async ({
            page,
        }) => {
            let createCalled = false;
            let postedBody = '';

            await page.route('**/form/is/is-dev/create', async (route) => {
                createCalled = true;
                postedBody = route.request().postData() || '';
                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({ status: true, NRUNNO: 202 }),
                });
            });

            await page.goto(
                `${BASE_URL}/isform/FORM-1/form/main?no=13&orgNo=050601&y=25&empno=24008`,
            );
            await expect(page.locator('#form-header-req .name')).toContainText(
                MOCK_USERS['24008'].SNAME,
            );

            await page.locator('input.job-type[value="1"]').check();
            await page
                .locator('input[name="system_name"]')
                .fill('Annual Dev Plan Portal');
            await page
                .locator('input[name="title"]')
                .fill('Annual System Modernization');

            const detailTextarea = page.locator('textarea[name="detail"]');
            await detailTextarea.fill('Annual system upgrade and automation scope.');
            await detailTextarea.dispatchEvent('keyup');

            await page
                .locator('.file-input-wrap input[type="file"]')
                .first()
                .setInputFiles({
                    name: 'annual-plan-spec.pdf',
                    mimeType: 'application/pdf',
                    buffer: Buffer.from('annual-spec-pdf'),
                });

            await page.locator('#req-objective').selectOption('1', { force: true });
            await page.locator('#req-roi-years').fill('1');
            await page.locator('#req-roi-years').dispatchEvent('change');

            await page.evaluate(() => {
                const el = document.querySelector('[data-map="SPEC_CONFIRM_PLAN"]');
                const nextMonth = new Date();
                nextMonth.setMonth(nextMonth.getMonth() + 1);
                const ym = `${nextMonth.getFullYear()}-${String(
                    nextMonth.getMonth() + 1,
                ).padStart(2, '0')}-01`;
                if (el && el._flatpickr) {
                    el._flatpickr.setDate(ym, true);
                } else if (el) {
                    el.value = ym;
                }
            });

            const currentWf = page.locator('[data-map="CURRENT_WORKFLOW"]');
            await currentWf.fill('Manual Excel tracking across departments.');
            await currentWf.dispatchEvent('keyup');

            const expectedWf = page.locator('[data-map="EXPECTED_WORKFLOW"]');
            await expectedWf.fill('Centralized online tracking via Webflow.');
            await expectedWf.dispatchEvent('keyup');

            const row0 = page.locator('#table-benefit tbody tr').nth(0);
            await row0.locator('.present-cost').fill('100');
            await row0.locator('.present-cost').dispatchEvent('change');
            await row0.locator('.future-cost').fill('20');
            await row0.locator('.future-cost').dispatchEvent('change');

            const laborRow0 = page.locator('#table-labor tbody tr').first();
            await laborRow0
                .locator('.select-position')
                .selectOption('40', { force: true });
            await laborRow0.locator('.labor-present').fill('50');
            await laborRow0.locator('.labor-present').dispatchEvent('change');
            await laborRow0.locator('.labor-future').fill('10');
            await laborRow0.locator('.labor-future').dispatchEvent('change');

            const investRow0 = page.locator('#table-investment tbody tr').first();
            await investRow0
                .locator('.select-device')
                .selectOption('1', { force: true });
            await investRow0.locator('.device-qty').fill('1');
            await investRow0.locator('.device-qty').dispatchEvent('change');

            const createPromise = page.waitForResponse('**/form/is/is-dev/create');
            await page.locator('#form-submit').click();
            const response = await createPromise;

            expect(createCalled).toBe(true);
            expect(response.status()).toBe(200);
            expect(postedBody).toContain('name="CATEGORY"\r\n\r\n1');
            expect(postedBody).toContain('name="STATUS"\r\n\r\n1');
            expect(postedBody).toContain('name="JOBTYPE"\r\n\r\n1');
            expect(postedBody).toContain('Annual Dev Plan Portal');
            expect(postedBody).toContain('Annual System Modernization');
            expect(postedBody).toContain('name="REQ_ORG"');
            expect(postedBody).toContain('050604');
            expect(postedBody).toContain('filename="annual-plan-spec.pdf"');
        });

        test('should save FORM-1 draft via POST /form/is/is-dev/create with STATUS=0 and CATEGORY=1', async ({
            page,
        }) => {
            let draftCalled = false;
            let postedBody = '';

            await page.route('**/form/is/is-dev/create', async (route) => {
                draftCalled = true;
                postedBody = route.request().postData() || '';
                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({ status: true, NRUNNO: 203 }),
                });
            });

            await page.goto(
                `${BASE_URL}/isform/FORM-1/form/main?no=13&orgNo=050601&y=25&empno=24008`,
            );
            await expect(page.locator('#form-header-req .name')).toContainText(
                MOCK_USERS['24008'].SNAME,
            );

            await page
                .locator('input[name="system_name"]')
                .fill('Annual Draft System');
            await page.locator('input[name="title"]').fill('Annual Draft Title');

            const draftPromise = page.waitForResponse('**/form/is/is-dev/create');
            await page.locator('#form-draft').click();
            const response = await draftPromise;

            expect(draftCalled).toBe(true);
            expect(response.status()).toBe(200);
            expect(postedBody).toContain('name="CATEGORY"\r\n\r\n1');
            expect(postedBody).toContain('name="STATUS"\r\n\r\n0');
            expect(postedBody).toContain('Annual Draft System');
        });
    });
});
