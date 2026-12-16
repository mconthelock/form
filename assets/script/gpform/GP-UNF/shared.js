import { showDigits } from '@amec/webasset/utils';

export const UNIFORM_IMG_BASE = `${process.env.APP_HOST}/gpsystem/assets/images/uniform`;
export const UNIFORM_FALLBACK_IMG = `${UNIFORM_IMG_BASE}/no-images.png`;
export const MALE_EXCLUDED_CAT_IDS = new Set([5, 6, 7, 8, 10]);

export function isMaleEmployee(emp) {
    if (!emp) return false;
    const sex = String(emp.EMPSEX ?? '')
        .trim()
        .toUpperCase();
    if (sex) {
        if (['M', 'MALE', '1', 'ชาย'].includes(sex)) return true;
        if (['F', 'FEMALE', '2', 'หญิง'].includes(sex)) return false;
    }
    const preEn = String(emp.SEMPPRE ?? '')
        .trim()
        .toUpperCase();
    const preTh = String(emp.SEMPPRT ?? '').trim();
    return preEn === 'MR.' || preEn === 'MR' || preTh === 'นาย';
}

export const DEFAULT_FORM_MASTER = {
    VANAME: 'GP-UNF',
    VNAME: 'Uniform Requisition Form',
    VDESC: 'แบบฟอร์มขอเบิกชุดพนักงาน',
};

const SIZE_ORDER = [
    'XXS',
    'XS',
    'SS',
    'S',
    'M',
    'L',
    'XL',
    '2XL',
    'XXL',
    '3XL',
    'XXXL',
    '4XL',
    '5XL',
    '6XL',
    'FREE',
    'F',
    'SPECIAL',
];

export function escapeHtml(value) {
    return $('<div>')
        .text(value ?? '')
        .html();
}

export function getUniformImageUrl(catImage) {
    const file = String(catImage || '').trim();
    return file ? `${UNIFORM_IMG_BASE}/${file}` : UNIFORM_FALLBACK_IMG;
}

export function formatMoney(amount) {
    const num = Number(amount) || 0;
    return showDigits(num, 2);
}

export function getFormKeysFromDom() {
    return {
        NFRMNO: Number($('#NFRMNO').val() || 0),
        VORGNO: String($('#VORGNO').val() || '').trim(),
        CYEAR: String($('#CYEAR').val() || '').trim(),
        CYEAR2: String($('#CYEAR2').val() || '').trim(),
        NRUNNO: Number($('#NRUNNO').val() || 0),
    };
}

export function detectRequestTypeFlags(typeDetail) {
    const text = String(typeDetail || '').toLowerCase();
    return {
        isTransfer: text.includes('transfer') || text.includes('ย้าย'),
        isMaternity: text.includes('maternity') || text.includes('คลุมท้อง'),
        isChanging: text.includes('chang') || text.includes('เปลี่ยน'),
        isBuying: text.includes('buy') || text.includes('ซื้อ'),
    };
}

export function getTypeVisualMeta(typeDetail) {
    const flags = detectRequestTypeFlags(typeDetail);
    if (flags.isTransfer) {
        return {
            icon: 'fi-rr-exchange',
            accent: 'text-blue-700 bg-blue-100',
            hint: 'ย้ายตำแหน่งงาน / เปลี่ยนลักษณะงาน',
        };
    }
    if (flags.isMaternity) {
        return {
            icon: 'fi-rr-heart',
            accent: 'text-pink-700 bg-pink-100',
            hint: 'ขอเบิกชุดคลุมท้อง',
        };
    }
    if (flags.isChanging) {
        return {
            icon: 'fi-rr-resize',
            accent: 'text-amber-700 bg-amber-100',
            hint: 'เปลี่ยนขนาดชุดพนักงาน (ระบุขนาดเดิม)',
        };
    }
    if (flags.isBuying) {
        return {
            icon: 'fi-rr-shopping-bag',
            accent: 'text-emerald-700 bg-emerald-100',
            hint: 'ซื้อชุดเพิ่ม (หักค่าชุดจากเงินเดือน)',
        };
    }
    return {
        icon: 'fi-rr-shirt-long-sleeve',
        accent: 'text-slate-700 bg-slate-100',
        hint: 'ขอเบิกชุดพนักงาน',
    };
}

export function sortUniformSizes(items) {
    return [...items].sort((a, b) => {
        const sizeA = String(a?.PROD_SIZES || '')
            .trim()
            .toUpperCase();
        const sizeB = String(b?.PROD_SIZES || '')
            .trim()
            .toUpperCase();

        if (sizeA === 'SPECIAL' && sizeB !== 'SPECIAL') return 1;
        if (sizeB === 'SPECIAL' && sizeA !== 'SPECIAL') return -1;

        const wA = parseFloat(a?.PROD_WIDTH);
        const wB = parseFloat(b?.PROD_WIDTH);
        if (!Number.isNaN(wA) && !Number.isNaN(wB) && wA !== wB) {
            return wA - wB;
        }

        const nA = parseFloat(sizeA);
        const nB = parseFloat(sizeB);
        if (!Number.isNaN(nA) && !Number.isNaN(nB) && nA !== nB) {
            return nA - nB;
        }

        const idxA = SIZE_ORDER.indexOf(sizeA);
        const idxB = SIZE_ORDER.indexOf(sizeB);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;

        return sizeA.localeCompare(sizeB);
    });
}
