import { searchGateForm } from '../gate-shared.js';

export const DEFAULT_RLS_MST = {
    VANAME: 'IS-RLS',
    VNAME: 'Release Report',
    VDESC: 'แบบฟอร์มรายงานและขออนุมัติการปล่อยระบบขึ้นใช้งานจริง (Production Release)',
};

export const RELEASE_TYPE_LABELS = {
    1: 'Full Release',
    2: 'Separate Release',
};

export async function searchFormIsRls(payload) {
    return await searchGateForm('/form/is/is-rls/search', payload);
}
