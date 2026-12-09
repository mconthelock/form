import { getConfig } from '@amec/webasset/config';

const getApiBase = () => {
    const { APP_API } = getConfig();
    return `${(APP_API || '').replace(/\/$/, '')}/gp-cnt`;
};

async function apiRequest(path, options = {}) {
    const url = `${getApiBase()}${path}`;
    const res = await fetch(url, {
        credentials: 'include',
        ...options,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(text || `HTTP ${res.status}`);
    }
    const contentType = res.headers.get('content-type') || '';
    return contentType.includes('application/json') ? res.json() : res.text();
}

export async function fetchDashboardSummary() {
    try {
        return await apiRequest('/dashboard/summary');
    } catch {
        return { total: 0, pending: 0, returned: 0, approved: 0, expiring: 0, draft: 0 };
    }
}

export async function fetchContracts(params = {}) {
    try {
        const qs = new URLSearchParams(params).toString();
        return await apiRequest(`/contracts${qs ? `?${qs}` : ''}`);
    } catch {
        return [];
    }
}

export async function fetchDrafts() {
    try {
        return await apiRequest('/contracts/drafts');
    } catch {
        return [];
    }
}

export async function fetchDraftById(draftId) {
    return apiRequest(`/contracts/drafts/${encodeURIComponent(draftId)}`);
}

export async function saveDraft(formData) {
    return apiRequest('/contracts/draft', {
        method: 'POST',
        body: formData,
    });
}

export async function deleteDraft(draftId) {
    return apiRequest(`/contracts/drafts/${encodeURIComponent(draftId)}`, {
        method: 'DELETE',
    });
}

export async function submitContract(formData) {
    return apiRequest('/contracts/submit', {
        method: 'POST',
        body: formData,
    });
}

export async function fetchMasterData() {
    try {
        const [types, parties, roles] = await Promise.all([
            apiRequest('/master/types'),
            apiRequest('/master/parties'),
            apiRequest('/master/roles'),
        ]);
        return { types, parties, roles };
    } catch {
        return { types: null, parties: null, roles: null };
    }
}

export function getExportExcelUrl(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return `${getApiBase()}/contracts/export${qs ? `?${qs}` : ''}`;
}
