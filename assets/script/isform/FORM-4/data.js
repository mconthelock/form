import { fetchUtils } from '@amec/webasset/api/fetch-utils';

export async function searchForm4(payload) {
    return fetchUtils({
        url: `${process.env.APP_API}/form/is/is-form4/search`,
        method: 'POST',
        data: payload,
    });
}

export async function saveForm4(payload) {
    return fetchUtils({
        url: `${process.env.APP_API}/form/is/is-form4/save`,
        method: 'POST',
        data: payload,
    });
}

export async function submitForm4(payload) {
    return fetchUtils({
        url: `${process.env.APP_API}/form/is/is-form4/submit`,
        method: 'POST',
        data: payload,
    });
}
