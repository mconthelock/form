import { fetchUtils } from '@amec/webasset/api/fetch-utils';

export const CST_LABELS = {
    0: { label: 'Draft', badgeClass: 'badge-ghost' },
    1: { label: 'Running', badgeClass: 'badge-warning' },
    2: { label: 'Approved', badgeClass: 'badge-success text-white' },
    3: { label: 'Rejected', badgeClass: 'badge-error text-white' },
    4: { label: 'Cancelled', badgeClass: 'badge-neutral text-white' },
};

export const BUCKET_BADGE_CLASS = {
    pending: 'badge-warning',
    inProgress: 'badge-info text-white',
    completed: 'badge-success text-white',
    cancelled: 'badge-error text-white',
};

export const SPEC_STATE_BADGE_CLASS = {
    CONFIRMED: 'badge-success text-white',
    WAIT_IS_SIGN: 'badge-info text-white',
    WAIT_USER_SIGN: 'badge-warning',
    DRAFT_INCOMPLETE: 'badge-error text-white',
    NO_FORM2: 'badge-ghost',
};

export function buildFormViewUrl(row, empNo = '') {
    const baseUrl =
        document.querySelector('meta[name="base_url"]')?.getAttribute('content') ||
        '/form/';
    const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    const folder = Number(row.CATEGORY) === 1 ? 'FORM-1' : 'IS-DEV';
    const params = new URLSearchParams({
        no: String(row.NFRMNO ?? ''),
        orgNo: String(row.VORGNO ?? ''),
        y: String(row.CYEAR ?? ''),
        y2: String(row.CYEAR2 ?? ''),
        runNo: String(row.NRUNNO ?? ''),
        ...(empNo ? { empno: String(empNo) } : {}),
    });
    return `${normalizedBase}isform/${folder}/form/main?${params.toString()}`;
}

export function buildForm2ViewUrl(form2Key, empNo = '') {
    if (!form2Key) return '#';
    const baseUrl =
        document.querySelector('meta[name="base_url"]')?.getAttribute('content') ||
        '/form/';
    const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    const params = new URLSearchParams({
        no: String(form2Key.NFRMNO ?? ''),
        orgNo: String(form2Key.VORGNO ?? ''),
        y: String(form2Key.CYEAR ?? ''),
        y2: String(form2Key.CYEAR2 ?? ''),
        runNo: String(form2Key.NRUNNO ?? ''),
        ...(empNo ? { empno: String(empNo) } : {}),
    });
    return `${normalizedBase}isform/FORM-2/form/main?${params.toString()}`;
}

export async function fetchIsDevReport(payload) {
    return fetchUtils({
        url: `${process.env.APP_API}/form/is/is-dev/report`,
        method: 'POST',
        data: payload,
    });
}
