import { fetchUtils } from '@amec/webasset/api/fetch-utils';

const API_BASE = process.env.APP_API;

export async function getUniformMaster() {
    return fetchUtils({
        url: `${API_BASE}/gpreport/uniform/master`,
        method: 'GET',
    });
}

export async function getUniformRights() {
    return fetchUtils({
        url: `${API_BASE}/gpreport/uniform/rights`,
        method: 'GET',
    });
}

export async function getRequestTypes() {
    return fetchUtils({
        url: `${API_BASE}/gpform/gp-unf/types`,
        method: 'GET',
    });
}

export async function searchUniformForm(params) {
    return fetchUtils({
        url: `${API_BASE}/gpform/gp-unf/search`,
        method: 'POST',
        data: params,
    });
}

export async function createUniformForm(payload) {
    return fetchUtils({
        url: `${API_BASE}/gpform/gp-unf/create`,
        method: 'POST',
        data: payload,
    });
}

export async function approveUniformForm(payload) {
    return fetchUtils({
        url: `${API_BASE}/gpform/gp-unf/approve`,
        method: 'POST',
        data: payload,
    });
}
