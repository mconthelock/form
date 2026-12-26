import { fetchUtils } from '@amec/webasset/api/fetch-utils';

const BASE_URL = `${process.env.APP_API}/form/is/is-mo`;
const CBO_URL = `${process.env.APP_API}/form/is/is-cbo`;

export async function getComputersIsMo(uid = '') {
    try {
        const res = await fetchUtils({
            url: `${CBO_URL}/get-device`,
            method: 'POST',
            data: uid ? { uid } : {},
        });
        return Array.isArray(res) ? res : [];
    } catch (error) {
        console.error('Failed to load computer list:', error);
        return [];
    }
}

export async function getFormIsMo(data) {
    return fetchUtils({
        url: `${BASE_URL}/search`,
        method: 'POST',
        data,
    });
}

export async function createFormIsMo(formData) {
    return fetchUtils({
        url: `${BASE_URL}/create`,
        method: 'POST',
        data: formData,
    });
}

export async function updateFormIsMo(formData) {
    return fetchUtils({
        url: `${BASE_URL}/update`,
        method: 'POST',
        data: formData,
    });
}

export async function updatePlanIsMo(data) {
    return fetchUtils({
        url: `${BASE_URL}/plan/update`,
        method: 'POST',
        data,
    });
}

export async function updateSupportIsMo(data) {
    return fetchUtils({
        url: `${BASE_URL}/support/update`,
        method: 'POST',
        data,
    });
}
