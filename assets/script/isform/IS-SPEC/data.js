import { getAllDivision } from '@amec/webasset/api/amec';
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

let divisionCachePromise = null;

export async function searchFormIsSpec(payload) {
    return await searchGateForm('/form/is/is-spec/search', payload);
}

export async function resolveDivisionLabel(divCode) {
    const code = String(divCode ?? '').trim();
    if (!code) return '-';

    try {
        if (!divisionCachePromise) {
            divisionCachePromise = getAllDivision().catch(() => []);
        }
        const list = await divisionCachePromise;
        const rows = Array.isArray(list)
            ? list
            : Array.isArray(list?.data)
              ? list.data
              : [];
        const match = rows.find(
            (d) =>
                String(d?.SDIVCODE || '').trim().toUpperCase() ===
                    code.toUpperCase() ||
                String(d?.SDIV || '').trim().toUpperCase() === code.toUpperCase(),
        );
        if (match) {
            const shortCode = match.SDIV || match.SDIVCODE || code;
            return match.SDIVISION
                ? `${shortCode} — ${match.SDIVISION}`
                : shortCode;
        }
    } catch {
        // Fallback to raw code
    }
    return code;
}
