const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');

const DEBUGGER_BUNDLE = path.resolve(
    __dirname,
    '../assets/dist/js/debugger.js',
);
const TAILWIND_CSS = fs.readFileSync(
    path.resolve(__dirname, '../assets/dist/css/tailwind.css'),
    'utf8',
);

const BASE_HTML = `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
    <meta charset="UTF-8">
    <title>Debugger Test</title>
    <link rel="stylesheet" href="http://debugger.local/tailwind.css">
</head>
<body>
    <section class="flex flex-col w-80">
        <input id="debug-fno" value="13" />
        <input id="debug-vorgno" value="050601" />
        <input id="debug-cyear" value="26" />
        <input id="debug-cyear2" value="2026" />
        <input id="debug-runno" value="42" />
        <input id="debug-empno" value="20001" />
        <button id="debug-view">View</button>
        <button id="debug-create">Create</button>
        <button id="debug-fill">Auto Fill</button>
        <div id="debug-flow" class="mt-5"></div>
    </section>
</body>
</html>`;

const SAMPLE_FLOW = [
    {
        CSTEPNO: '--',
        CSTEPNEXTNO: '01',
        CSTEPST: '5',
        VAPVNO: '10001',
        VREPNO: '10001',
        steps: { VNAME: 'Requester' },
    },
    {
        CSTEPNO: '01',
        CSTEPNEXTNO: '02',
        CSTEPST: '5',
        VAPVNO: '10002',
        VREPNO: '10002',
        steps: { VNAME: 'Sec Mgr' },
    },
    {
        CSTEPNO: '02',
        CSTEPNEXTNO: '03',
        CSTEPST: '3',
        VAPVNO: '20001',
        VREPNO: '20001',
        steps: { VNAME: 'Dept Mgr' },
    },
    {
        CSTEPNO: '03',
        CSTEPNEXTNO: '04',
        CSTEPST: '1',
        VAPVNO: '20002',
        VREPNO: '20002',
        steps: { VNAME: 'Div Mgr' },
    },
    {
        CSTEPNO: '04',
        CSTEPNEXTNO: '05',
        CSTEPST: '1',
        VAPVNO: '20003',
        VREPNO: '20003',
        steps: { VNAME: 'IS Mgr' },
    },
    {
        CSTEPNO: '05',
        CSTEPNEXTNO: '00',
        CSTEPST: '1',
        VAPVNO: '20004',
        VREPNO: '20004',
        steps: { VNAME: 'GM' },
    },
];

async function mountDebuggerPage(page, url = 'http://debugger.local/form/show?no=13&orgNo=050601&y=26&y2=2026&runno=42&empno=20001') {
    await page.route('http://debugger.local/tailwind.css', (route) =>
        route.fulfill({
            status: 200,
            contentType: 'text/css',
            body: TAILWIND_CSS,
        }),
    );
    await page.route('http://debugger.local/form/**', (route) =>
        route.fulfill({
            status: 200,
            contentType: 'text/html',
            body: BASE_HTML,
        }),
    );
    await page.goto(url);
    await page.addScriptTag({ path: DEBUGGER_BUNDLE });
}

test.describe('Debugger Sequential Batch Approve', () => {
    test('enforces sequential selection without skipping steps', async ({ page }) => {
        await page.route('**/flow/getFlowTree', (route) =>
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify([]),
            }),
        );
        await mountDebuggerPage(page);

        await page.evaluate((flow) => {
            document.dispatchEvent(
                new CustomEvent('debugger:flow-updated', { detail: { flow } }),
            );
        }, SAMPLE_FLOW);

        const cbs = page.locator('#debug-flow .debug-approve-cb');
        await expect(cbs).toHaveCount(4);

        // Initially only seqIndex 0 (current Pending step) is enabled
        await expect(cbs.nth(0)).toBeEnabled();
        await expect(cbs.nth(1)).toBeDisabled();
        await expect(cbs.nth(2)).toBeDisabled();
        await expect(cbs.nth(3)).toBeDisabled();
        await expect(page.locator('#debug-approve-selected')).toBeDisabled();

        // Check step 0 -> unlocks step 1 only
        await cbs.nth(0).check();
        await expect(cbs.nth(1)).toBeEnabled();
        await expect(cbs.nth(2)).toBeDisabled();
        await expect(page.locator('#debug-approve-selected')).toBeEnabled();
        await expect(page.locator('#debug-approve-selected')).toHaveText(
            'Approve Selected (1)',
        );
        await expect(page.locator('#debug-approve-target')).toHaveText(
            'Next step: Div Mgr (20002)',
        );

        // Check step 1 -> unlocks step 2
        await cbs.nth(1).check();
        await expect(cbs.nth(2)).toBeEnabled();
        await expect(cbs.nth(3)).toBeDisabled();
        await expect(page.locator('#debug-approve-selected')).toHaveText(
            'Approve Selected (2)',
        );
        await expect(page.locator('#debug-approve-target')).toHaveText(
            'Next step: IS Mgr (20003)',
        );

        // Uncheck step 0 -> automatically unchecks & disables steps 1 and 2
        await cbs.nth(0).uncheck();
        await expect(cbs.nth(1)).not.toBeChecked();
        await expect(cbs.nth(1)).toBeDisabled();
        await expect(cbs.nth(2)).not.toBeChecked();
        await expect(cbs.nth(2)).toBeDisabled();
        await expect(page.locator('#debug-approve-selected')).toBeDisabled();
    });

    test('stops selectable sequence before SYSTEM step', async ({ page }) => {
        await page.route('**/flow/getFlowTree', (route) =>
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify([]),
            }),
        );
        await mountDebuggerPage(page);

        const flowWithSystem = [
            SAMPLE_FLOW[2], // 20001 Pending
            {
                CSTEPNO: '03',
                CSTEPNEXTNO: '04',
                CSTEPST: '1',
                VAPVNO: 'SYSTEM',
                VREPNO: 'SYSTEM',
                steps: { VNAME: 'Assign Dev' },
            },
            SAMPLE_FLOW[4], // 20003 Waiting (after SYSTEM)
        ];

        await page.evaluate((flow) => {
            document.dispatchEvent(
                new CustomEvent('debugger:flow-updated', { detail: { flow } }),
            );
        }, flowWithSystem);

        const cbs = page.locator('#debug-flow .debug-approve-cb');
        await expect(cbs).toHaveCount(1);
        await expect(page.locator('#debug-flow')).toContainText('SYSTEM');
    });

    test('approves selected approvers sequentially and navigates to next step', async ({
        page,
    }) => {
        const doactionCalls = [];
        const approvedEmpNos = new Set();
        await page.route('**/flow/doaction', async (route) => {
            const payload = JSON.parse(route.request().postData() || '{}');
            doactionCalls.push(payload);
            approvedEmpNos.add(payload.EMPNO);
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ status: true, message: 'OK' }),
            });
        });

        let flowTreeCalls = 0;
        await page.route('**/flow/getFlowTree', async (route) => {
            flowTreeCalls++;
            if (flowTreeCalls === 1) {
                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify([]),
                });
                return;
            }
            const nextReadyEmp = !approvedEmpNos.has('20001')
                ? '20001'
                : !approvedEmpNos.has('20002')
                  ? '20002'
                  : '20003';
            const updatedFlow = SAMPLE_FLOW.map((step) => {
                if (approvedEmpNos.has(step.VAPVNO)) {
                    return { ...step, CSTEPST: '5' };
                }
                if (step.VAPVNO === nextReadyEmp) {
                    return { ...step, CSTEPST: '3' };
                }
                return step;
            });
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(updatedFlow),
            });
        });

        await mountDebuggerPage(page);

        await page.evaluate((flow) => {
            document.dispatchEvent(
                new CustomEvent('debugger:flow-updated', { detail: { flow } }),
            );
        }, SAMPLE_FLOW);

        const cbs = page.locator('#debug-flow .debug-approve-cb');
        await cbs.nth(0).check();
        await cbs.nth(1).check();
        await page.locator('#debug-approve-remark').fill('Test batch remark');
        await page.locator('#debug-approve-selected').click();

        // Confirm modal from @amec/webasset/utils showConfirm
        await page.locator('#confirm_accept').click();

        await page.waitForURL(/empno=20003/);

        expect(doactionCalls).toHaveLength(2);
        expect(doactionCalls[0]).toMatchObject({
            NFRMNO: 13,
            VORGNO: '050601',
            CYEAR: '26',
            CYEAR2: '2026',
            NRUNNO: 42,
            ACTION: 'approve',
            EMPNO: '20001',
            REMARK: 'Test batch remark',
        });
        expect(doactionCalls[1]).toMatchObject({
            NFRMNO: 13,
            VORGNO: '050601',
            CYEAR: '26',
            CYEAR2: '2026',
            NRUNNO: 42,
            ACTION: 'approve',
            EMPNO: '20002',
            REMARK: 'Test batch remark',
        });
    });

    test('skips step already auto-approved by backend without calling doaction again', async ({
        page,
    }) => {
        const doactionCalls = [];
        let step01Approved = false;

        await page.route('**/flow/doaction', async (route) => {
            const payload = JSON.parse(route.request().postData() || '{}');
            doactionCalls.push(payload);
            if (payload.EMPNO === '20001') {
                step01Approved = true;
            }
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ status: true, message: 'OK' }),
            });
        });

        let flowTreeCalls = 0;
        await page.route('**/flow/getFlowTree', async (route) => {
            flowTreeCalls++;
            if (flowTreeCalls === 1) {
                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify([]),
                });
                return;
            }
            // Simulate backend auto-approving step 03 when step 02 (20001) is approved
            const liveFlow = SAMPLE_FLOW.map((step) => {
                if (!step01Approved) return step;
                if (step.CSTEPNO === '02' || step.CSTEPNO === '03') {
                    return { ...step, CSTEPST: '5' };
                }
                if (step.CSTEPNO === '04') {
                    return { ...step, CSTEPST: '3' };
                }
                return step;
            });
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(liveFlow),
            });
        });

        await mountDebuggerPage(page);
        await page.evaluate((flow) => {
            document.dispatchEvent(
                new CustomEvent('debugger:flow-updated', { detail: { flow } }),
            );
        }, SAMPLE_FLOW);

        const cbs = page.locator('#debug-flow .debug-approve-cb');
        await cbs.nth(0).check();
        await cbs.nth(1).check();
        await page.locator('#debug-approve-selected').click();
        await page.locator('#confirm_accept').click();

        await page.waitForURL(/empno=20003/);

        // Only called doaction once (step 03 was already CSTEPST=5 in live flow)
        expect(doactionCalls).toHaveLength(1);
        expect(doactionCalls[0].EMPNO).toBe('20001');
    });
});
