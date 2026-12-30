import { fetchUtils } from '@amec/webasset/api/fetch-utils';

const BASE_URL = `${process.env.APP_API}/form/is/is-pur`;

export async function getMetaIsPur(empno = '') {
    const query = empno ? `?empno=${encodeURIComponent(empno)}` : '';
    return fetchUtils({
        url: `${BASE_URL}/meta${query}`,
        method: 'GET',
    });
}

export async function getFormIsPur(data) {
    return fetchUtils({
        url: `${BASE_URL}/search`,
        method: 'POST',
        data,
    });
}

export async function createFormIsPur(data) {
    return fetchUtils({
        url: `${BASE_URL}/create`,
        method: 'POST',
        data,
    });
}

export async function updateFormIsPur(data) {
    return fetchUtils({
        url: `${BASE_URL}/update`,
        method: 'POST',
        data,
    });
}

export async function approveProvisionIsPur(data) {
    return fetchUtils({
        url: `${BASE_URL}/approve-provision`,
        method: 'POST',
        data,
    });
}
