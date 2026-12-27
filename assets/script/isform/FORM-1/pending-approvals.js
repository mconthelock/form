import CryptoJS from 'crypto-js';
import dayjs from 'dayjs';
import { displayEmpInfo } from '@amec/webasset/indexDB';

export const BLOCKING_APPROVAL_VANAMES = [
    'IS-FORM2',
    'FORM-2',
    'IS-SPEC',
    'IS-UAT',
    'IS-RLS',
    'IS-FORM4',
    'FORM-4',
];

const FORM_TYPE_META = {
    'IS-FORM2': {
        label: 'FORM-2',
        order: 1,
        badgeClass: 'badge-info',
    },
    'FORM-2': {
        label: 'FORM-2',
        order: 1,
        badgeClass: 'badge-info',
    },
    'IS-SPEC': {
        label: 'IS-SPEC',
        order: 2,
        badgeClass: 'badge-secondary',
    },
    'IS-UAT': {
        label: 'IS-UAT',
        order: 3,
        badgeClass: 'badge-warning',
    },
    'IS-RLS': {
        label: 'IS-RLS',
        order: 4,
        badgeClass: 'badge-accent',
    },
    'IS-FORM4': {
        label: 'FORM-4',
        order: 5,
        badgeClass: 'badge-primary',
    },
    'FORM-4': {
        label: 'FORM-4',
        order: 5,
        badgeClass: 'badge-primary',
    },
};

function escapeHtml(value) {
    return $('<div>')
        .text(value ?? '')
        .html();
}

function normalizeVaname(value) {
    return String(value ?? '')
        .trim()
        .toUpperCase();
}

function formatFormNo(form) {
    const vaname = String(form?.formmst?.VANAME ?? '').trim();
    const year2 = String(form?.CYEAR2 ?? '').slice(-2);
    const runNo = String(form?.NRUNNO ?? '').padStart(6, '0');
    return `${vaname}${year2}-${runNo}`;
}

function buildPendingFormUrl(item, empno) {
    const form = item?.form || item || {};
    const rawPage = String(
        form.VFORMPAGE || form.formmst?.VFORMPAGE || item?.VURL || '',
    ).trim();

    if (!rawPage) return '#';

    const serve = rawPage.startsWith('http')
        ? rawPage.startsWith('https')
            ? rawPage
            : window.location.protocol === 'https:'
              ? rawPage.replace(/^http:\/\//i, 'https://')
              : rawPage
        : `https://webflow.mitsubishielevatorasia.co.th/${rawPage.replace(/^\/+/, '')}`;

    const conjunction = serve.includes('?') ? '&' : '?';
    const emp = String(empno ?? '').trim();
    const hash = CryptoJS.MD5(emp).toString().toUpperCase();

    return (
        `${serve}${conjunction}` +
        `no=${encodeURIComponent(form.NFRMNO ?? '')}` +
        `&orgNo=${encodeURIComponent(form.VORGNO ?? '')}` +
        `&y=${encodeURIComponent(form.CYEAR ?? '')}` +
        `&y2=${encodeURIComponent(form.CYEAR2 ?? '')}` +
        `&runNo=${encodeURIComponent(form.NRUNNO ?? '')}` +
        `&empno=${encodeURIComponent(emp)}` +
        `&empnolv=${encodeURIComponent(hash)}`
    );
}

async function fetchWaitForApprove(empno) {
    return new Promise((resolve, reject) => {
        $.ajax({
            url: `${process.env.APP_API}/form/waitforapprove/${encodeURIComponent(empno)}`,
            type: 'GET',
            dataType: 'json',
            success: (response) => resolve(response),
            error: (error) => reject(error),
        });
    });
}

export function filterPendingApprovalForms(
    items = [],
    allowedVanames = BLOCKING_APPROVAL_VANAMES,
) {
    const allowedSet = new Set(allowedVanames.map(normalizeVaname));
    const uniqueMap = new Map();

    for (const item of Array.isArray(items) ? items : []) {
        if (!item) continue;
        const form = item.form || item;
        const vaname = normalizeVaname(form?.formmst?.VANAME);
        if (!allowedSet.has(vaname)) continue;

        const key = [
            form?.NFRMNO ?? '',
            form?.VORGNO ?? '',
            form?.CYEAR ?? '',
            form?.CYEAR2 ?? '',
            form?.NRUNNO ?? '',
        ].join('|');

        if (!uniqueMap.has(key)) {
            uniqueMap.set(key, { item, form, vaname });
        }
    }

    return Array.from(uniqueMap.values()).sort((a, b) => {
        const orderA = FORM_TYPE_META[a.vaname]?.order ?? 99;
        const orderB = FORM_TYPE_META[b.vaname]?.order ?? 99;
        if (orderA !== orderB) return orderA - orderB;

        const dateA = a.form?.DREQDATE ? new Date(a.form.DREQDATE).getTime() : 0;
        const dateB = b.form?.DREQDATE ? new Date(b.form.DREQDATE).getTime() : 0;
        if (dateA !== dateB) return dateA - dateB;

        return Number(a.form?.NRUNNO ?? 0) - Number(b.form?.NRUNNO ?? 0);
    });
}

async function resolveRequesterNames(entries) {
    const empNos = Array.from(
        new Set(
            entries
                .map((e) => String(e.form?.VREQNO ?? '').trim())
                .filter(Boolean),
        ),
    );
    const nameMap = new Map();
    await Promise.all(
        empNos.map(async (code) => {
            try {
                const user = await displayEmpInfo(code);
                if (user?.SNAME) {
                    nameMap.set(code, user.SNAME);
                }
            } catch {
                // Keep employee code fallback
            }
        }),
    );
    return nameMap;
}

function renderPendingApprovalsPanel(entries, empno, requesterNames) {
    const $main = $('#form-is-dev main');
    if ($main.length === 0) return;

    $main.children().not('header').addClass('hidden');
    $('#form1-pending-approvals-panel').remove();

    const rowsHtml = entries
        .map(({ item, form, vaname }, idx) => {
            const meta = FORM_TYPE_META[vaname] || {
                label: vaname,
                badgeClass: 'badge-neutral',
            };
            const formNo = formatFormNo(form);
            const url = buildPendingFormUrl(item, empno);
            const formName = String(form?.formmst?.VNAME || '').trim();
            const remark = String(form?.VREMARK || '').trim();
            const reqNo = String(form?.VREQNO || '').trim();
            const reqName = requesterNames.get(reqNo);
            const reqDisplay = reqName ? `${reqName} (${reqNo})` : reqNo || '-';
            const reqDate = form?.DREQDATE
                ? dayjs(form.DREQDATE).isValid()
                    ? dayjs(form.DREQDATE).format('YYYY-MM-DD')
                    : String(form.DREQDATE)
                : '-';

            return `
                <tr class="hover:bg-amber-50/40 transition-colors">
                    <td class="text-center font-mono text-gray-500">${idx + 1}</td>
                    <td>
                        <span class="badge badge-sm ${meta.badgeClass} badge-outline font-mono font-bold whitespace-nowrap">
                            ${escapeHtml(meta.label)}
                        </span>
                    </td>
                    <td class="font-mono font-semibold whitespace-nowrap">
                        <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer"
                           class="link link-primary hover:underline inline-flex items-center gap-1">
                            <span>${escapeHtml(formNo)}</span>
                            <i class="fi fi-rr-arrow-up-right-from-square text-xs"></i>
                        </a>
                    </td>
                    <td>
                        <div class="font-medium text-gray-800">${escapeHtml(formName || '-')}</div>
                        ${
                            remark
                                ? `<div class="text-xs text-gray-500 mt-0.5 line-clamp-2">${escapeHtml(remark)}</div>`
                                : ''
                        }
                    </td>
                    <td class="text-sm text-gray-700 whitespace-nowrap">${escapeHtml(reqDisplay)}</td>
                    <td class="font-mono text-sm text-gray-600 whitespace-nowrap">${escapeHtml(reqDate)}</td>
                    <td class="text-center whitespace-nowrap">
                        <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer"
                           class="btn btn-sm btn-warning gap-1.5">
                            <i class="fi fi-rr-check-circle"></i>
                            <span>เปิดเพื่อ Approve</span>
                        </a>
                    </td>
                </tr>
            `;
        })
        .join('');

    const panelHtml = `
        <section id="form1-pending-approvals-panel" class="flex flex-col gap-4 mt-2">
            <div role="alert" class="alert alert-warning border border-amber-400 shadow-sm items-start">
                <i class="fi fi-rr-triangle-warning text-2xl text-amber-700 shrink-0 mt-0.5"></i>
                <div class="flex flex-col gap-1">
                    <h3 class="font-bold text-base text-amber-950">
                        ไม่สามารถสร้าง FORM-1 ใหม่ได้ เนื่องจากคุณมีรายการค้างรอ Approve (${entries.length} รายการ)
                    </h3>
                    <p class="text-sm text-amber-900">
                        กรุณาเข้าไปตรวจสอบและ Approve งานเก่าที่ค้างอยู่ในรายการด้านล่างให้ครบทุกรายการก่อน
                        (FORM-2, IS-SPEC, IS-UAT, IS-RLS, FORM-4) จึงจะสามารถสร้าง FORM-1 ใหม่ได้
                    </p>
                </div>
            </div>

            <div class="bg-white border border-gray-300 shadow-sm overflow-hidden">
                <div class="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-gray-100 border-b border-gray-300">
                    <div class="flex items-center gap-2">
                        <i class="fi fi-rr-list-check text-amber-600"></i>
                        <h4 class="font-bold text-gray-800">รายการเอกสารที่รอการ Approve</h4>
                        <span class="badge badge-warning badge-sm font-mono font-bold">${entries.length}</span>
                    </div>
                    <button type="button" id="btn-recheck-pending-approvals" class="btn btn-sm btn-outline gap-1.5">
                        <i class="fi fi-rr-refresh"></i>
                        <span>ตรวจสอบอีกครั้ง</span>
                    </button>
                </div>

                <div class="overflow-x-auto">
                    <table class="table table-sm w-full">
                        <thead class="bg-gray-50 text-gray-700 border-b border-gray-200">
                            <tr>
                                <th class="w-12 text-center">#</th>
                                <th class="w-28">ประเภทฟอร์ม</th>
                                <th class="w-44">เลขที่เอกสาร</th>
                                <th>ชื่อฟอร์ม / รายละเอียด</th>
                                <th class="w-48">ผู้ขอ (Requester)</th>
                                <th class="w-32">วันที่สร้าง</th>
                                <th class="w-40 text-center">ดำเนินการ</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rowsHtml}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    `;

    $main.append(panelHtml);

    $('#btn-recheck-pending-approvals')
        .off('click')
        .on('click', () => {
            window.location.reload();
        });
}

export async function checkPendingApprovalsBeforeCreate({
    empno,
    vanames = BLOCKING_APPROVAL_VANAMES,
} = {}) {
    const emp = String(empno ?? '').trim();
    if (!emp) return true;

    try {
        const waitList = await fetchWaitForApprove(emp);
        const pendingEntries = filterPendingApprovalForms(waitList, vanames);
        if (pendingEntries.length === 0) {
            return true;
        }

        const requesterNames = await resolveRequesterNames(pendingEntries);
        renderPendingApprovalsPanel(pendingEntries, emp, requesterNames);
        return false;
    } catch (error) {
        console.error('Failed to check pending approvals before FORM-1 create:', error);
        return true;
    }
}
