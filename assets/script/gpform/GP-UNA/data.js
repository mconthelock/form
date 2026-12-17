import { fetchUtils } from '@amec/webasset/api/fetch-utils';

const API_BASE = process.env.APP_API;

export const DEFAULT_FORM_MASTER = {
    VANAME: 'GP-UNA',
    VNAME: 'Monthly Uniform Stock Movement Report',
    VDESC: 'รายงานความเคลื่อนไหว Stock Uniform ประจำเดือน',
};

export function getFormKeysFromDom() {
    return {
        NFRMNO: Number($('#NFRMNO').val() || 0),
        VORGNO: String($('#VORGNO').val() || '').trim(),
        CYEAR: String($('#CYEAR').val() || '').trim(),
        CYEAR2: String($('#CYEAR2').val() || '').trim(),
        NRUNNO: Number($('#NRUNNO').val() || 0),
    };
}

export async function searchGpUnaForm(params) {
    return fetchUtils({
        url: `${API_BASE}/gpform/gp-una/search`,
        method: 'POST',
        data: params,
    });
}

export async function refreshGpUnaData(payload) {
    return fetchUtils({
        url: `${API_BASE}/gpform/gp-una/refresh`,
        method: 'POST',
        data: payload,
    });
}

export async function submitGpUnaDraft(payload) {
    return fetchUtils({
        url: `${API_BASE}/gpform/gp-una/submit`,
        method: 'POST',
        data: payload,
    });
}

export async function approveGpUnaForm(payload) {
    return fetchUtils({
        url: `${API_BASE}/gpform/gp-una/approve`,
        method: 'POST',
        data: payload,
    });
}
