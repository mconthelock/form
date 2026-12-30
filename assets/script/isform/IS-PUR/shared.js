import { setSelect2, destroySelect2 } from '@amec/webasset/select2';
import { formHeader, formHeaderInfo } from '../../service';

export const DEFAULT_FORM_MST = {
    VANAME: 'IS-PUR',
    VNAME: 'Procurement System User Registration Form',
    VDESC: 'แบบฟอร์มลงทะเบียนขอใช้งานและขอสิทธิ์พิเศษระบบ Procurement',
};

export const REQ_TYPE_LABELS = {
    1: 'ลงทะเบียนขอใช้งานใหม่ (New Registration)',
    2: 'ขอเปลี่ยนแปลงกลุ่ม / เพิ่มเติมสิทธิ์พิเศษ (Modify Access)',
};

export const PROVISION_ACTION_LABELS = {
    CREATED: 'เพิ่มผู้ใช้งานใหม่ใน IT Admin (Created)',
    UPDATED: 'อัปเดตกลุ่ม/สิทธิ์ผู้ใช้งานใน IT Admin (Updated)',
};

export function escapeHtml(value) {
    return $('<div>')
        .text(value ?? '')
        .html();
}

export function getFormKeys({ numeric = false } = {}) {
    const nfrmno = $('#NFRMNO').val();
    const nrunno = $('#NRUNNO').val();
    return {
        NFRMNO: numeric ? Number(nfrmno) : nfrmno,
        VORGNO: String($('#VORGNO').val() || '').trim(),
        CYEAR: String($('#CYEAR').val() || '').trim(),
        CYEAR2: String($('#CYEAR2').val() || '').trim(),
        NRUNNO: numeric ? Number(nrunno) : nrunno,
    };
}

export function getFormQueryPayload() {
    return {
        ...getFormKeys(),
        EMPNO: $('#EMPNO').val(),
    };
}

export async function renderFormHeaderAndInfo(
    row,
    { defaultFormMst, editableReq = false, fallbackHeader = false } = {},
) {
    if (row?.form?.formmst) {
        await formHeader(row.form);
    } else if (fallbackHeader) {
        await formHeader({
            CST: row?.form?.CST ?? row?.STATUS ?? '1',
            formmst: defaultFormMst || DEFAULT_FORM_MST,
        });
    }

    const empNo = $('#EMPNO').val();
    const reqBy = row?.TARGET_EMPNO || row?.REQ_PIC || row?.form?.VREQNO || empNo;
    const inputter = row?.INPUTBY || row?.form?.VINPUTER || empNo;

    await formHeaderInfo(
        {
            ...(row?.form || {}),
            VREQNO: reqBy,
            VINPUTER: inputter,
        },
        editableReq ? { editableReq: true } : undefined,
    );
}

export function getActiveApprovalContext(form, empNo) {
    const flowList = Array.isArray(form?.flow) ? form.flow : [];
    const emp = String(empNo ?? '').trim();
    const currentStep =
        flowList.find((step) => String(step.CSTEPST ?? '').trim() === '3') || null;

    const isApprover = Boolean(
        currentStep &&
            emp &&
            (String(currentStep.VAPVNO ?? '').trim() === emp ||
                String(currentStep.VREPNO ?? '').trim() === emp),
    );
    const currentCext = String(currentStep?.CEXTDATA ?? '').trim();
    const isCextdata01 = Boolean(currentStep) && currentCext === '01';

    return {
        flowList,
        currentStep,
        currentCext,
        isApprover,
        isCextdata01,
    };
}

export function formatGroupLabel(group) {
    if (!group) return '-';
    const code = String(group.GROUP_CODE ?? '').trim();
    const desc = String(group.GROUP_DESC ?? '').trim();
    return code ? `[${code}] ${desc}` : desc || `Group #${group.GROUP_ID}`;
}

export async function populateGroupSelect(selector, groups = [], selectedGroupId = '') {
    const $select = $(selector);
    if ($select.data('select2')) {
        destroySelect2(selector);
    }

    $select.empty().append('<option value="">-- เลือกกลุ่มผู้ใช้งานระบบ Procurement --</option>');
    groups.forEach((g) => {
        const label = formatGroupLabel(g);
        $select.append(
            `<option value="${escapeHtml(g.GROUP_ID)}" data-remark="${escapeHtml(g.GROUP_REMARK || '')}">${escapeHtml(label)}</option>`,
        );
    });

    await setSelect2({
        element: selector,
        placeholder: '-- เลือกกลุ่มผู้ใช้งานระบบ Procurement --',
    });

    if (selectedGroupId) {
        $select.val(String(selectedGroupId)).trigger('change');
    }
}

export async function populatePermissionSelect(selector, permissions = []) {
    const $select = $(selector);
    if ($select.data('select2')) {
        destroySelect2(selector);
    }

    $select.empty().append('<option value="">-- เลือกสิทธิ์พิเศษที่ต้องการ --</option>');

    const byModule = new Map();
    permissions.forEach((p) => {
        const mod = String(p.MODULE || 'GENERAL').trim();
        if (!byModule.has(mod)) byModule.set(mod, []);
        byModule.get(mod).push(p);
    });

    for (const [mod, list] of byModule.entries()) {
        const $optgroup = $(`<optgroup label="${escapeHtml(mod)}"></optgroup>`);
        list.forEach((p) => {
            const desc = p.DESCRIPTION ? ` — ${p.DESCRIPTION}` : '';
            $optgroup.append(
                `<option value="${escapeHtml(p.PERM_KEY)}">${escapeHtml(`${p.PERM_KEY}${desc}`)}</option>`,
            );
        });
        $select.append($optgroup);
    }

    await setSelect2({
        element: selector,
        placeholder: '-- เลือกสิทธิ์พิเศษที่ต้องการ --',
    });
}

export function renderGroupPermissionsPreview({
    groupId,
    groupPermissions = [],
    permissionMap = new Map(),
    containerSelector,
    listSelector,
    countSelector,
}) {
    const $container = $(containerSelector);
    const $list = $(listSelector);
    const $count = $(countSelector);

    const gid = Number(groupId);
    if (!gid) {
        $container.addClass('hidden');
        $list.empty();
        $count.text('0');
        return;
    }

    const items = groupPermissions.filter((gp) => Number(gp.GROUP_ID) === gid);
    $count.text(String(items.length));
    $list.empty();

    if (items.length === 0) {
        $list.append(
            '<span class="text-sm text-gray-500">กลุ่มนี้ยังไม่มีการกำหนดสิทธิ์มาตรฐานเพิ่มเติมใน Catalog</span>',
        );
    } else {
        items.forEach((gp) => {
            const master = permissionMap.get(gp.PERM_KEY);
            const title = master?.DESCRIPTION || gp.PERM_KEY;
            $list.append(
                `<span class="badge badge-sm badge-outline gap-1.5 py-3 px-2.5 font-mono text-gray-700 bg-white" title="${escapeHtml(title)}">
                    <span>${escapeHtml(gp.PERM_KEY)}</span>
                    <span class="badge badge-sm badge-neutral">${escapeHtml(gp.DATA_SCOPE || 'DEPT')}</span>
                </span>`,
            );
        });
    }

    $container.removeClass('hidden');
}

export function renderSpecialPermissionsTable({
    items = [],
    permissionMap = new Map(),
    tbodySelector,
    countSelector,
    editable = false,
    onRemove,
}) {
    const $tbody = $(tbodySelector);
    const $count = $(countSelector);

    $count.text(`${items.length} รายการ`);
    $tbody.empty();

    if (!items.length) {
        const colSpan = editable ? 7 : 6;
        $tbody.append(
            `<tr>
                <td colspan="${colSpan}" class="text-center py-6 text-gray-400">
                    ${
                        editable
                            ? 'ยังไม่ได้เลือกสิทธิ์พิเศษเพิ่มเติม (ใช้สิทธิ์ตามกลุ่มมาตรฐานที่เลือก)'
                            : 'ไม่มีรายการสิทธิ์พิเศษเพิ่มเติม'
                    }
                </td>
            </tr>`,
        );
        return;
    }

    items.forEach((item, idx) => {
        const master = permissionMap.get(item.PERM_KEY);
        const modBadge = master?.MODULE
            ? `<span class="badge badge-sm badge-outline font-mono mr-1.5">${escapeHtml(master.MODULE)}</span>`
            : '';
        const descText = escapeHtml(master?.DESCRIPTION || '-');
        const effectClass = item.EFFECT === 'DENY' ? 'badge-error' : 'badge-success';
        const scopeText = item.EFFECT === 'DENY' ? '-' : escapeHtml(item.DATA_SCOPE || 'DEPT');

        const $tr = $(`
            <tr class="border-b border-gray-200 hover:bg-gray-50">
                <td class="text-center font-mono text-gray-500">${idx + 1}</td>
                <td class="font-mono font-semibold text-gray-800">${escapeHtml(item.PERM_KEY)}</td>
                <td class="text-gray-700">${modBadge}<span>${descText}</span></td>
                <td class="text-center">
                    <span class="badge badge-sm ${effectClass} font-mono">${escapeHtml(item.EFFECT)}</span>
                </td>
                <td class="text-center font-mono text-gray-700">${scopeText}</td>
                <td class="text-gray-700">${escapeHtml(item.REMARK || '-')}</td>
            </tr>
        `);

        if (editable) {
            const $actionTd = $('<td class="text-center"></td>');
            const $btn = $(
                `<button type="button" class="btn btn-sm btn-ghost text-error" title="ลบรายการ">
                    <i class="fi fi-rr-trash text-base"></i>
                </button>`,
            );
            $btn.on('click', () => {
                if (typeof onRemove === 'function') {
                    onRemove(item.PERM_KEY);
                }
            });
            $actionTd.append($btn);
            $tr.append($actionTd);
        }

        $tbody.append($tr);
    });
}
