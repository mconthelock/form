import { fetchUtils } from '@amec/webasset/api/fetch-utils';
import { displayEmpInfo } from '@amec/webasset/indexDB';

const API_BASE = process.env.APP_API || '';

export const DEFAULT_UAT_MST = {
    VANAME: 'IS-UAT',
    VNAME: 'User Acceptance Testing (UAT)',
    VDESC: 'แบบฟอร์มทดสอบและยืนยันการตรวจรับระบบโดยผู้ใช้งาน (UAT Checksheet)',
};

export function formatOrg(user) {
    if (!user) return '';
    return (
        `${user.SDIV ?? ''}` +
        (user.SDEPT ? ` - ${user.SDEPT}` : '') +
        (user.SSEC ? ` - ${user.SSEC}` : '')
    );
}

export async function renderEmployeeCard(prefix, empno) {
    if (!empno) return null;
    const user = await displayEmpInfo(empno);
    if (!user) return null;

    $(`#${prefix}-img`).find('img').attr('src', user.image).removeClass('hidden');
    $(`#${prefix}-name`).html(user.SNAME);
    $(`#${prefix}-id`).html(user.SEMPNO);
    $(`#${prefix}-organization`).html(formatOrg(user));
    $(`#${prefix}-info`).find('.skeleton').addClass('hidden');
    $(`#${prefix}-info`).removeClass('hidden');
    return user;
}

export async function setParticipants() {
    const inputUser = $('#EMPNO').val();
    if (!inputUser) return;
    await renderEmployeeCard('tester-by', inputUser);
    await renderEmployeeCard('input-by', inputUser);
}

export async function getFormIsUat(data) {
    return await fetchUtils({
        url: `${API_BASE}/form/is/is-uat/search`,
        method: 'POST',
        data,
    });
}

export async function createFormIsUat(data) {
    return await fetchUtils({
        url: `${API_BASE}/form/is/is-uat/create`,
        method: 'POST',
        data,
    });
}

export async function updateFormIsUat(data) {
    return await fetchUtils({
        url: `${API_BASE}/form/is/is-uat/update`,
        method: 'POST',
        data,
    });
}

export async function saveTestResultIsUat(data) {
    return await fetchUtils({
        url: `${API_BASE}/form/is/is-uat/test-result`,
        method: 'POST',
        data,
    });
}
