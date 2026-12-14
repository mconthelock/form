const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');

const FORM3_VIEW_JS = fs.readFileSync(
    path.resolve(__dirname, '../assets/dist/js/form3View.js'),
    'utf8',
);
const FORM_FLOW_BLADE = fs.readFileSync(
    path.resolve(__dirname, '../application/views/layouts/form-flow.blade.php'),
    'utf8',
);

const MOCK_USERS = {
    10001: {
        SEMPNO: '10001',
        SNAME: 'Alice Requester',
        STNAME: 'อลิซ',
        SPOSITION: 'Engineer',
        SPOSNAME: 'Engineer',
        SDIV: 'ISD',
        SDEPT: 'IS',
        SSEC: 'DEV',
        SRECMAIL: 'alice@example.com',
    },
    10002: {
        SEMPNO: '10002',
        SNAME: 'Bob Manager',
        STNAME: 'บ็อบ',
        SPOSITION: 'Section Manager',
        SPOSNAME: 'Section Manager',
        SDIV: 'ISD',
        SDEPT: 'IS',
        SSEC: 'DEV',
        SRECMAIL: 'bob@example.com',
    },
    10003: {
        SEMPNO: '10003',
        SNAME: 'Carol Dept',
        STNAME: 'แครอล',
        SPOSITION: 'Dept Manager',
        SPOSNAME: 'Dept Manager',
        SDIV: 'ISD',
        SDEPT: 'IS',
        SSEC: '',
        SRECMAIL: 'carol@example.com',
    },
};

const BASE_HTML = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Form Flow STEPMST Test</title></head>
<body>
    <input type="hidden" id="NFRMNO" value="15" />
    <input type="hidden" id="VORGNO" value="050601" />
    <input type="hidden" id="CYEAR" value="26" />
    <input type="hidden" id="CYEAR2" value="2026" />
    <input type="hidden" id="NRUNNO" value="1" />
    <input type="hidden" id="EMPNO" value="10002" />
    <div id="form-flow-wrap" class="hidden">
        ${FORM_FLOW_BLADE}
    </div>
    <script src="http://flow-test.local/form3View.js"></script>
</body>
</html>`;

const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function fulfillJson(route, body, status = 200) {
    if (route.request().method() === 'OPTIONS') {
        return route.fulfill({ status: 204, headers: CORS_HEADERS });
    }
    return route.fulfill({
        status,
        headers: CORS_HEADERS,
        contentType: 'application/json',
        body: JSON.stringify(body),
    });
}

async function mountFlowPage(page, { flow, stepMaster = [] }) {
    let stepMasterCalls = 0;
    const errors = [];
    page.on('pageerror', (err) => errors.push(`PAGEERROR: ${err.message}`));
    page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(`CONSOLE: ${msg.text()}`);
    });

    await page.route('**/users/image/*', (route) =>
        route.fulfill({
            status: 200,
            headers: CORS_HEADERS,
            contentType: 'text/plain',
            body: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
        }),
    );

    await page.route('**/users/*', (route) => {
        const url = route.request().url();
        if (url.includes('/users/image/')) return route.fallback();
        const empno = url.split('/').pop();
        return fulfillJson(
            route,
            MOCK_USERS[empno] || { message: 'Not found' },
            MOCK_USERS[empno] ? 200 : 404,
        );
    });

    await page.route('**/formmst/step/all', (route) => {
        if (route.request().method() !== 'OPTIONS') {
            stepMasterCalls++;
        }
        return fulfillJson(route, stepMaster);
    });

    await page.route('**/form/is/is-form3/search', (route) =>
        fulfillJson(route, [
            {
                NFRMNO: 15,
                VORGNO: '050601',
                CYEAR: '26',
                CYEAR2: '2026',
                NRUNNO: 1,
                REMARK: 'Test',
                schedules: [],
                form: {
                    NFRMNO: 15,
                    VORGNO: '050601',
                    CYEAR: '26',
                    CYEAR2: '2026',
                    NRUNNO: 1,
                    CST: '1',
                    VREQNO: '10001',
                    VINPUTER: '10001',
                    formmst: {
                        VANAME: 'IS-F3',
                        VNAME: 'IS Form 3',
                        VDESC: 'Schedule',
                    },
                    flow,
                },
            },
        ]),
    );

    await page.route('http://flow-test.local/form3View.js', (route) =>
        route.fulfill({
            status: 200,
            contentType: 'application/javascript',
            body: FORM3_VIEW_JS,
        }),
    );

    await page.route('http://flow-test.local/show', (route) =>
        route.fulfill({
            status: 200,
            contentType: 'text/html',
            body: BASE_HTML,
        }),
    );

    await page.goto('http://flow-test.local/show');
    try {
        await expect(page.locator('#form-flow-table tbody tr')).toHaveCount(
            flow.length,
        );
    } catch (err) {
        if (errors.length) {
            err.message += `\nBrowser errors:\n${errors.join('\n')}`;
        }
        throw err;
    }

    return { getStepMasterCalls: () => stepMasterCalls };
}

test.describe('form-flow.blade.php ROLE/TIER column (STEPMST.VNAME)', () => {
    test('displays STEPMST.VNAME directly when embedded in flow items', async ({
        page,
    }) => {
        const { getStepMasterCalls } = await mountFlowPage(page, {
            flow: [
                {
                    CSTEPNO: '--',
                    CSTEPNEXTNO: '01',
                    CSTEPST: '5',
                    VAPVNO: '10001',
                    STEPMST: { CNO: '--', VNAME: 'Requester' },
                },
                {
                    CSTEPNO: '01',
                    CSTEPNEXTNO: '02',
                    CSTEPST: '3',
                    VAPVNO: '10002',
                    STEPMST: { CNO: '01', VNAME: 'IS Section Manager' },
                },
                {
                    CSTEPNO: '02',
                    CSTEPNEXTNO: '00',
                    CSTEPST: '1',
                    VAPVNO: '10003',
                    STEPMST: { CNO: '02', VNAME: 'IS Dept. Manager' },
                },
            ],
        });

        const roleCells = page.locator(
            '#form-flow-table tbody tr td:nth-child(2)',
        );
        await expect(roleCells).toHaveText([
            'Requester',
            'IS Section Manager',
            'IS Dept. Manager',
        ]);
        await expect(page.locator('#form-flow-status')).toContainText(
            'IS Section Manager',
        );
        expect(getStepMasterCalls()).toBe(0);
    });

    test('fetches STEPMST (/formmst/step/all) and displays VNAME when flow items omit STEPMST', async ({
        page,
    }) => {
        const { getStepMasterCalls } = await mountFlowPage(page, {
            flow: [
                {
                    CSTEPNO: '--',
                    CSTEPNEXTNO: '01',
                    CSTEPST: '5',
                    VAPVNO: '10001',
                },
                {
                    CSTEPNO: '01',
                    CSTEPNEXTNO: '02',
                    CSTEPST: '3',
                    VAPVNO: '10002',
                },
                {
                    CSTEPNO: '02',
                    CSTEPNEXTNO: '00',
                    CSTEPST: '1',
                    VAPVNO: '10003',
                },
            ],
            stepMaster: [
                { CNO: '--', VNAME: 'Applicant' },
                { CNO: '01', VNAME: 'Section Manager (STEPMST)' },
                { CNO: '02', VNAME: 'Department Manager (STEPMST)' },
            ],
        });

        const roleCells = page.locator(
            '#form-flow-table tbody tr td:nth-child(2)',
        );
        await expect(roleCells).toHaveText([
            'Applicant',
            'Section Manager (STEPMST)',
            'Department Manager (STEPMST)',
        ]);
        await expect(page.locator('#form-flow-status')).toContainText(
            'Section Manager (STEPMST)',
        );
        expect(getStepMasterCalls()).toBe(1);
    });
});
