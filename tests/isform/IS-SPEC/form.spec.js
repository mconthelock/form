const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.APP_ENV || 'http://localhost:8082/form';

const MOCK_USERS = {
    '24008': {
        SEMPNO: '24008',
        SNAME: 'MR. SUTTHIPONG DEV',
        STNAME: 'สุทธิพงษ์',
        SPOSNAME: 'ENGINEER',
        SDIV: 'IS',
        SDEPT: 'IS DEV',
        SSEC: 'WEB',
        SRECMAIL: 'dev@amec.co.th',
        CSTATUS: '1',
    },
    '11001': {
        SEMPNO: '11001',
        SNAME: 'MS. REVIEWER USER',
        STNAME: 'ผู้ตรวจ',
        SPOSNAME: 'SECTION MANAGER',
        SDIV: 'PRO',
        SDEPT: 'PRO DEPT',
        SSEC: 'PLAN',
        SRECMAIL: 'reviewer@amec.co.th',
        CSTATUS: '1',
    },
};

const MOCK_DIVISIONS = [
    { SDIVCODE: '050101', SDIV: 'IS', SDIVISION: 'INFORMATION SYSTEM DIV.' },
    { SDIVCODE: '040101', SDIV: 'PRO', SDIVISION: 'PRODUCTION DIV.' },
];

const MOCK_IMAGE =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

function buildMockSpecRow(overrides = {}) {
    return {
        NFRMNO: 20,
        VORGNO: '050601',
        CYEAR: '26',
        CYEAR2: '2026',
        NRUNNO: 7,
        REF_NFRMNO: 13,
        REF_VORGNO: '050601',
        REF_CYEAR: '26',
        REF_CYEAR2: '2026',
        REF_NRUNNO: 12,
        DEV_PIC: '24008',
        DEV_SEQ: 1,
        REVIEWER: '11001',
        SPEC_TITLE: 'Inventory Stock Control Specification',
        DEV_TYPE: '1',
        DIV_CODE: '050101',
        PROGRAM_ID: '101',
        PROGRAM_NAME: 'IS-101 : Inventory Portal',
        MODULE_ID: '002',
        MODULE_NAME: 'M002 : Stock Adjustment',
        MODULE_REV: '01',
        REV_MESSAGE: 'Initial specification for stock adjustment flow',
        REMARK: 'Please review before development',
        devInfo: MOCK_USERS['24008'],
        reviewerInfo: MOCK_USERS['11001'],
        files: [
            {
                FILE_ID: 1,
                FILE_ONAME: 'Inventory_Spec_v01.pdf',
                FILE_FNAME: '1700000000-spec.pdf',
                FILE_PATH: '/files/IS/IS-SPEC/IS-SPEC26-000007',
                FILE_TYPE: 1,
            },
        ],
        form: {
            NFRMNO: 20,
            VORGNO: '050601',
            CYEAR: '26',
            CYEAR2: '2026',
            NRUNNO: 7,
            CST: '1',
            VREQNO: '24008',
            VINPUTER: '24008',
            VREMARK: 'Please review before development',
            formmst: {
                VANAME: 'IS-SPEC',
                VNAME: 'Specification Approval',
                VDESC: 'แบบฟอร์มขออนุมัติเอกสาร Specification และ Data Dictionary',
            },
            flow: [
                {
                    CSTEPNO: '--',
                    CSTEPNEXTNO: '19',
                    CSTEPST: '5',
                    VAPVNO: '24008',
                    DAPVDATE: '2026-12-22',
                    CAPVTIME: '10:00:00',
                    STEPMST: { CNO: '--', VNAME: 'Requester' },
                },
                {
                    CSTEPNO: '19',
                    CSTEPNEXTNO: '00',
                    CSTEPST: '3',
                    VAPVNO: '11001',
                    VREPNO: '',
                    STEPMST: { CNO: '19', VNAME: 'Reviewer' },
                },
            ],
        },
        form1: {
            NFRMNO: 13,
            VORGNO: '050601',
            CYEAR: '26',
            CYEAR2: '2026',
            NRUNNO: 12,
            SYSTEMNAME: 'Inventory Portal',
            TITLE: 'Inventory Stock Control Phase 1',
            form: {
                formmst: {
                    VANAME: 'IS-DEV',
                    VFORMPAGE: `${BASE_URL}/isform/IS-DEV/form/main`,
                },
            },
        },
        ...overrides,
    };
}

async function setupMocks(page, specRow = buildMockSpecRow()) {
    await page.route('**/form/is/is-spec/search', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify([specRow]),
        });
    });

    await page.route('**/amec/division**', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(MOCK_DIVISIONS),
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
        const empNo = url.split('/').pop()?.split('?')[0] || '24008';
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(MOCK_USERS[empNo] || MOCK_USERS['24008']),
        });
    });
}

test('IS-SPEC approve page renders spec detail, FORM-1 reference, attachments, and approver controls', async ({
    page,
}) => {
    await setupMocks(page);

    const url = `${BASE_URL}/isform/is-spec/form/main?no=20&orgNo=050601&y=26&y2=2026&runNo=7&empno=11001`;
    await page.goto(url, { waitUntil: 'networkidle' });

    await expect(page.locator('#spec-title-view')).toHaveText(
        'Inventory Stock Control Specification',
    );
    await expect(page.locator('#gate-ref-system')).toHaveText('Inventory Portal');
    await expect(page.locator('#gate-ref-title')).toHaveText(
        'Inventory Stock Control Phase 1',
    );
    await expect(page.locator('#spec-div-view')).toContainText('INFORMATION SYSTEM DIV.');
    await expect(page.locator('#spec-extra-files-view')).toContainText(
        'Inventory_Spec_v01.pdf',
    );
    await expect(page.locator('#spec-categorized-files-wrap')).toHaveClass(/hidden/);
    await expect(
        page.locator('#form-button-container button[data-attr="approve"]'),
    ).toBeVisible();
    await expect(page.locator('#form-flow-wrap')).toBeVisible();
});
