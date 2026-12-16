import '@flaticon/flaticon-uicons/css/all/all.css';
import { BrowserMultiFormatReader } from '@zxing/browser';
import QRScanner from '@amec/webasset/qrScanner';
import {
    setApplication,
    setImage,
    setInfo,
    getApp,
    getGroup,
    deleteGroup,
    deleteMenu,
} from '@amec/webasset/indexDB';
import { getCookie, deleteCookie } from '@amec/webasset/jsCookie';
import { decryptText } from '@amec/webasset/crypto';
import { directlogin, passwordLogin } from '@amec/webasset/api/auth';
import { createCarousel } from '@amec/webasset/api/gpreport';
import { showMessage, showErrorMessage } from '@amec/webasset/utils';

import {
    sendSession,
    host,
    uri,
    clientIp,
    clearSidebarSnapshot,
} from '../utils';
import { getAppsList } from '../service/docinv';
import { splashScreen } from './login-utils';
import { showLoader } from '@amec/webasset/preloader';

var camera;
function resolveAppRedirectUrl(app, groupHome = '') {
    const appId = app?.APP_ID ?? $('#appid').val();
    const isCurrentApp = String(appId) === String(process.env.APP_ID || '1');
    if (isCurrentApp) {
        return `${process.env.APP_ENV}/${groupHome || 'home'}/`;
    }
    if (!app?.APP_LOCATION) {
        return `${process.env.APP_ENV}/home/`;
    }
    if (String(app.APP_TYPE) === '1') {
        return `${process.env.APP_HOST}/${app.APP_LOCATION}/authen/move/`;
    }
    return `${process.env.APP_HOST}/${app.APP_LOCATION}/${groupHome || ''}`;
}

$(document).ready(async function () {
    const id = $('#appid').val();
    const isCurrentApp = String(id) === String(process.env.APP_ID || '1');
    const appdata = await getAppsDB(id).catch((err) => {
        console.warn('Failed to load app metadata:', err);
        return null;
    });
    const cookieName =
        appdata?.APP_LOCATION || (isCurrentApp ? process.env.APP_NAME : '');
    if (cookieName) {
        const existingCookie = getCookie(cookieName);
        if (existingCookie) {
            try {
                const decrypted = decryptText(existingCookie, cookieName);
                const [decryptedAppId, empno] = (decrypted || '').split('-');
                if (String(decryptedAppId) === String(id) && empno) {
                    const groupRecord = await getGroup(decrypted).catch(
                        () => null,
                    );
                    const groupHome = groupRecord?.data?.GROUP_HOME || '';
                    window.location.replace(
                        resolveAppRedirectUrl(appdata, groupHome),
                    );
                    return;
                }
            } catch (err) {
                console.warn('Invalid login cookie, clearing...', err);
            }
            deleteCookie(cookieName);
        }
    }
    $('#login-title').text(appdata?.APP_NAME || 'AMEC Webflow');
    await splashScreen();
    await createCarousel('login');
    await initBarcodeScanner();
    const leaveNode = await getLeaveNode();
    const { ip } = await clientIp();
    const isLeaveNode = leaveNode.some((node) => node.ip === ip);
    if (isLeaveNode) {
        $('.toggle-login').data('type', 'frm-rfid').click();

        return;
    }

    $('.loginform:visible').find('input').first().focus();
});

const MAX_IDLE_MS = 30 * 60 * 1000;
let lastActive = Date.now();

function reloadIfStale() {
    if (Date.now() - lastActive < MAX_IDLE_MS) return;
    const typing = $('.loginform:visible input').filter(function () {
        return $(this).val();
    }).length;
    if (typing) return;
    window.location.reload();
}

['keydown', 'mousemove', 'touchstart', 'click'].forEach((evt) =>
    document.addEventListener(evt, () => (lastActive = Date.now()), {
        passive: true,
    }),
);
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) reloadIfStale();
});
window.addEventListener('online', reloadIfStale);
setInterval(reloadIfStale, 60 * 1000);

$(document).on('click', '#show-password', function (e) {
    e.preventDefault();
    const status = $(this).hasClass('show-password');
    if (status) {
        $(this).closest('label').find('input').attr('type', 'text');
        $(this).removeClass('show-password');
        $(this).find('.eye-close').addClass('hidden');
        $(this).find('.eye-open').removeClass('hidden').addClass('flex');
    } else {
        $(this).closest('label').find('input').attr('type', 'password');
        $(this).addClass('show-password');
        $(this).find('.eye-close').removeClass('hidden');
        $(this).find('.eye-open').addClass('hidden');
    }
});

$(document).on('click', '.toggle-login', function (e) {
    e.preventDefault();
    const target = $(this).attr('data-type');
    $('.toggle-login').each(function () {
        if ($(this).attr('data-type') !== target) {
            $(this).removeClass('hidden');
        } else {
            $(this).addClass('hidden');
        }
    });

    $('.loginform').each(async function () {
        if ($(this).attr('id') !== target) {
            $(this).addClass('hidden');
        } else {
            $(this).removeClass('hidden');
            $(this).find('input').val('');
            $(this).find('input').first().focus();
        }
    });
});

//Click Login Button
$(document).on('submit', '#passwordLogin', async function (e) {
    e.preventDefault();
    const frm = $('.form-cover');
    frm.find('.loading').removeClass('hidden');
    frm.find('input').attr('readonly', true);
    frm.find('.btn').attr('disabled', true);

    const form = $('#frm-password');
    const usr = {
        username: form.find('.username').val(),
        password: form.find('.password').val(),
        appid: $('#appid').val(),
    };
    const user = await passwordLogin(usr);
    if (user.status !== undefined) {
        await showErrorMessage(user.message);
        frm.find('.loading').addClass('hidden');
        frm.find('input').attr('readonly', false);
        frm.find('.btn').attr('disabled', false);
        return;
    }
    const url = await successLogin(user);
    window.location.replace(url);
});

//RFID Login Button
$(document).on('keyup', '#rfid-input', async function (e) {
    console.log($(this).val());
    e.preventDefault();
    if ($(this).val().length == 5) {
        $(this).prop('disabled', true);
        const sid = await new Promise((resolve) => {
            $.ajax({
                type: 'post',
                url: `${host}authen/setMD5`,
                dataType: 'json',
                data: {
                    id: $(this).val(),
                },
                success: function (response) {
                    resolve(response);
                },
            });
        });
        const client = await getIP(); //Reduce -- 1
        const usr = {
            username: sid,
            program: $('#appid').val(),
            auth: await getAuth(), //$("#auth").val() || 0,
            client: client.IP,
        };
        const user = await bglogin(usr);
        if (user.status === true) {
            const apps = user.message.apps;
            const location = apps.APP_LOCATION;
            const dir = await sendSession(`${uri}/${location}`, user.message);
            // await setAuthen(id, user.message);
            window.location.replace(`${uri}/${location}/${dir.url}`);
        } else {
            showMessage(user.message);
            $(this).prop('disabled', false);
        }
    }
});

$(document).on('submit', '#rfidLogin', async function (e) {
    e.preventDefault();
});

//Barcode Login Button
$(document).on('keyup', '#barcode-input', async function (e) {
    if (e.key == 'Enter') {
        await barcodeLogin($(this).val());
    }
});

$(document).on('click', '#opencamera', async function (e) {
    e.preventDefault();
    //if target is "Barcode Login", check camera on device and turn it on.
    camera = await showCamera('frm-barcode');
    if (camera) return;
});

$(document).on('click', '#close-camera', function (e) {
    e.preventDefault();
    $('#frm-barcode').removeClass('hidden');
    $('#frm-barcode').find('input').val('');
    $('#frm-barcode').find('input').first().focus();
    $('#open-camera').hide();
    camera.stop();
});

async function successLogin(user) {
    const emp = await setInfo(user.appuser.SEMPNO, user.appuser);
    const empprofile = await setImage(user.appuser.SEMPNO, user.appuser.image);
    const appId = user.apps?.APP_ID ?? $('#appid').val();
    const indexedDBID = `${appId}-${user.appuser.SEMPNO}`;
    clearSidebarSnapshot();
    await Promise.all([
        deleteGroup(indexedDBID),
        deleteMenu(indexedDBID),
    ]).catch(() => {});
    return resolveAppRedirectUrl(user.apps, user.appgroup?.GROUP_HOME);
}

//สร้าง  Session ในระบบ
export function setSession(data) {
    return new Promise((resolve) => {
        $.ajax({
            type: 'post',
            url: `${process.env.APP_ENV}/authen/setSession`,
            dataType: 'json',
            data: data,
            success: function (response) {
                resolve(response);
            },
        });
    });
}

export async function getAuth(appid) {
    let app = await getApp(appid);
    if (!app) {
        await setApplication({ id: appid });
        app = await getApp(appid);
    }
    return app.data.APP_LOGIN;
}

async function barcodeLogin(barcode) {
    const empcode = ('00000' + (barcode / 4 - 92).toString()).slice(-5);
    const appid = $('#appid').val();
    const frm = $('.form-cover');
    frm.find('.loading').removeClass('hidden');
    frm.find('input').attr('readonly', true);
    frm.find('.btn').attr('disabled', true);
    const user = await directlogin(empcode, appid);
    if (user.status !== undefined) {
        await showErrorMessage(user.message);
        frm.find('.loading').addClass('hidden');
        frm.find('input').attr('readonly', false);
        frm.find('.btn').attr('disabled', false);
        return;
    }
    const url = await successLogin(user);
    window.location.replace(url);
}

async function showCamera(target) {
    if (target !== 'frm-barcode') return false;
    try {
        const videoElement = document.getElementById('video');
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputDevices = devices.filter(
            (device) => device.kind === 'videoinput',
        );

        if (videoInputDevices.length === 0) {
            return;
        }

        $('#open-camera').removeClass('hidden');
        const codeReader = new BrowserMultiFormatReader();
        let selectedDeviceId = videoInputDevices[0].deviceId;
        const preferred = videoInputDevices.find(
            (device) =>
                /back|rear/i.test(device.label) &&
                !/depth|ultrawide/i.test(device.label),
        );

        if (preferred) {
            selectedDeviceId = preferred.deviceId;
        }

        return await codeReader.decodeFromVideoDevice(
            selectedDeviceId,
            videoElement,
            async (result, error, controls) => {
                if (result) {
                    const empno = (
                        '00000' + (result.getText() / 4 - 92).toString()
                    ).slice(-5);
                    const user = await directlogin(empno, 1);
                    //await barcodeLogin(result.getText());
                    if (user.status !== undefined) {
                        await showErrorMessage(user.message);
                        return false;
                    }
                    //$("#open-camera").hide();
                    controls.stop();
                    const url = await successLogin(user);
                    window.location.replace(url);
                }
                if (error) {
                    console.warn('อ่านผิดพลาด: ', error.message);
                }
            },
        );
        //return true;
    } catch (err) {
        console.error('เกิดข้อผิดพลาด:', err);
    }
    const scanner = new QRScanner({
        onScan: ({ text, added, duplicate }) => {
            console.log(text);
        },
    });
}

async function getAppsDB(id) {
    const appData = (await getApp(id)) || (await getApp(Number(id)));
    if (appData) return appData.data || appData;
    const apps = await getAppsList();
    for (const app of apps) {
        await setApplication(app);
    }
    return apps.find((app) => app.APP_ID == id);
}

async function getLeaveNode() {
    const data = await fetch('/form/leave.json').then((res) => res.json());
    return data;
}

export function initBarcodeScanner() {
    let scanValue = '';
    $(document).on('keydown', async function (e) {
        if ($('#frm-rfid').hasClass('hidden')) return;
        if (
            e.key === 'Shift' ||
            e.key === 'F12' ||
            e.key === 'CapsLock' ||
            e.key === 'F5' ||
            e.key === 'Enter'
        ) {
            return;
        }

        const key = e.key;
        if (key === 'Enter') {
            console.log('Enter อัตโนมัติจาก Scanner, ข้าม');
            return;
        }

        // Validate input (only alphanumeric)
        if (!/^[a-zA-Z0-9]$/.test(key)) {
            console.log('กดตัวไม่ใช่ตัวอักษร/ตัวเลข ข้าม');
            showMessage('กรุณาเปลี่ยนภาษาที่คีย์บอร์ด', 'error');
            return;
        }

        // Build scan value
        //8914A0B2 บัตรยืม
        scanValue += e.key;
        if (scanValue.length == 8) {
            await showLoader();
            const user = await cardLogin(scanValue);
            if (user.status !== undefined) {
                await showErrorMessage(user.message);
                frm.find('.loading').addClass('hidden');
                frm.find('input').attr('readonly', false);
                frm.find('.btn').attr('disabled', false);
                return;
            }
            const url = await successLogin(user);
            window.location.replace(url);
            scanValue = '';
        }
    });
}

function cardLogin(data) {
    return new Promise((resolve, reject) => {
        $.ajax({
            url: `${process.env.APP_API}/auth/cardlogin/`,
            type: 'post',
            dataType: 'json',
            data: { username: data, appid: $('#appid').val() },
            xhrFields: {
                withCredentials: true,
            },
            success: function (res) {
                resolve(res);
            },
            error: function (xhr, err) {
                console.log(err);
                reject(err);
            },
        });
    });
}
