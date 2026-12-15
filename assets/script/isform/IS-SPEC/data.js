import { searchGateForm } from '../gate-shared.js';

export const DEFAULT_SPEC_MST = {
    VANAME: 'IS-SPEC',
    VNAME: 'Specification Approval',
    VDESC: 'แบบฟอร์มขออนุมัติเอกสาร Specification และ Data Dictionary',
};

export const SPEC_DEV_TYPE_LABELS = {
    1: 'Web / Windows Application',
    2: 'IS Task Scheduler',
    3: 'RPA / Automation',
    4: 'AS400 Application',
};

export async function searchFormIsSpec(payload) {
    return await searchGateForm('/form/is/is-spec/search', payload);
}
