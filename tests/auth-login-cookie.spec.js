const fs = require('fs');
const path = require('path');
const CryptoJS = require('crypto-js');
const { test, expect } = require('@playwright/test');

const LOGIN_BUNDLE = path.resolve(__dirname, '../assets/dist/js/login.js');
const JQUERY_PATH = path.resolve(
    __dirname,
    '../node_modules/jquery/dist/jquery.min.js',
);

const APPS_LIST = [
    {
        APP_ID: 1,
        APP_NAME: 'New Web Flow',
        APP_LOCATION: 'form',
        APP_TYPE: '0',
    },
    {
        APP_ID: 6,
        APP_NAME: 'IT Work Space',
        APP_LOCATION: 'itadmin',
        APP_TYPE: '0',
    },
    {
        APP_ID: 20,
        APP_NAME: 'HR System',
        APP_LOCATION: 'gpsystem',
        APP_TYPE: '1',
    },
];

function buildLoginHtml(appId) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="base_url" content="http://localhost:8082/form/">
    <meta name="appname" content="form">
    <meta name="appstatus" content="local">
</head>
<body>
    <input type="hidden" id="appid" value="${appId}">
    <div class="splash-screen"></div>
    <h1 id="login-title"></h1>
    <div id="frm-password" class="loginform">
        <input class="username" type="text" />
        <input class="password" type="password" />
    </div>
    <div id="frm-rfid" class="loginform hidden"></div>
    <script src="http://localhost:8082/test/jquery.min.js"></script>
    <script src="http://localhost:8082/test/login.js"></script>
</body>
</html>`;
}

async function setupRoutes(page, appId) {
    const loginBundle = fs.readFileSync(LOGIN_BUNDLE, 'utf8');
    const jqueryBundle = fs.readFileSync(JQUERY_PATH, 'utf8');

    await page.route('**/*', async (route) => {
        const url = route.request().url();
        if (url === `http://localhost:8082/form/authen/index/${appId}`) {
            return route.fulfill({
                status: 200,
                contentType: 'text/html',
                body: buildLoginHtml(appId),
            });
        }
        if (url === 'http://localhost:8082/test/jquery.min.js') {
            return route.fulfill({
                status: 200,
                contentType: 'application/javascript',
                body: jqueryBundle,
            });
        }
        if (url === 'http://localhost:8082/test/login.js') {
            return route.fulfill({
                status: 200,
                contentType: 'application/javascript',
                body: loginBundle,
            });
        }
        if (url.includes('/docinv/application')) {
            return route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(APPS_LIST),
            });
        }
        if (url.includes('/gpreport') || url.includes('/news')) {
            return route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify([]),
            });
        }
        if (url.includes('/form/leave.json')) {
            return route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify([]),
            });
        }
        if (url.includes('/auth/check-ip')) {
            return route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ ip: '127.0.0.1' }),
            });
        }
        if (
            url.startsWith('http://localhost:8082/itadmin') ||
            url.startsWith('http://localhost:8082/gpsystem') ||
            url.startsWith('http://localhost:8082/form/home')
        ) {
            return route.fulfill({
                status: 200,
                contentType: 'text/html',
                body: `<html><body>Redirected to ${url}</body></html>`,
            });
        }
        return route.fulfill({ status: 200, contentType: 'text/plain', body: '' });
    });
}

test.describe('Shared login page cookie/session detection', () => {
    test('redirects to /itadmin/ when itadmin cookie is valid for app id 6', async ({
        context,
        page,
    }) => {
        const encrypted = CryptoJS.AES.encrypt('6-24008', 'itadmin').toString();
        await context.addCookies([
            {
                name: 'itadmin',
                value: encrypted,
                domain: 'localhost',
                path: '/',
            },
        ]);
        await setupRoutes(page, 6);

        await page.goto('http://localhost:8082/form/authen/index/6');
        await page.waitForURL('http://localhost:8082/itadmin/');
        expect(page.url()).toBe('http://localhost:8082/itadmin/');
    });

    test('redirects to /gpsystem/authen/move/ when gpsystem cookie is valid for APP_TYPE 1 (app id 20)', async ({
        context,
        page,
    }) => {
        const encrypted = CryptoJS.AES.encrypt('20-24008', 'gpsystem').toString();
        await context.addCookies([
            {
                name: 'gpsystem',
                value: encrypted,
                domain: 'localhost',
                path: '/',
            },
        ]);
        await setupRoutes(page, 20);

        await page.goto('http://localhost:8082/form/authen/index/20');
        await page.waitForURL('http://localhost:8082/gpsystem/authen/move/');
        expect(page.url()).toBe('http://localhost:8082/gpsystem/authen/move/');
    });

    test('clears invalid itadmin cookie and stays on login page with APP_NAME title', async ({
        context,
        page,
    }) => {
        await context.addCookies([
            {
                name: 'itadmin',
                value: 'corrupted-cookie-value',
                domain: 'localhost',
                path: '/',
            },
        ]);
        await setupRoutes(page, 6);

        await page.goto('http://localhost:8082/form/authen/index/6');
        await expect(page.locator('#login-title')).toHaveText('IT Work Space');
        expect(page.url()).toBe('http://localhost:8082/form/authen/index/6');

        const cookies = await context.cookies('http://localhost:8082');
        expect(cookies.find((c) => c.name === 'itadmin')).toBeUndefined();
    });

    test('redirects to /form/home/ when form cookie is valid for app id 1', async ({
        context,
        page,
    }) => {
        const encrypted = CryptoJS.AES.encrypt('1-24008', 'form').toString();
        await context.addCookies([
            {
                name: 'form',
                value: encrypted,
                domain: 'localhost',
                path: '/',
            },
        ]);
        await setupRoutes(page, 1);

        await page.goto('http://localhost:8082/form/authen/index/1');
        await page.waitForURL('http://localhost:8082/form/home/');
        expect(page.url()).toBe('http://localhost:8082/form/home/');
    });
});
