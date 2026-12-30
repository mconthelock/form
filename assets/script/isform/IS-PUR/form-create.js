import '@flaticon/flaticon-uicons/css/all/all.css';
import '@amec/webasset/css/select2.min.css';
import select2 from 'select2';
import { displayEmpInfo } from '@amec/webasset/indexDB';
import { showMessage, intVal } from '@amec/webasset/utils';
import { formHeader, formHeaderInfo, formApprovalBtn, formFlowApproval } from '../../service';
import { getMetaIsPur, getFormIsPur, createFormIsPur, updateFormIsPur } from './data.js';
import {
    DEFAULT_FORM_MST,
    escapeHtml,
    formatGroupLabel,
    getFormQueryPayload,
    populateGroupSelect,
    populatePermissionSelect,
    renderFormHeaderAndInfo,
    renderGroupPermissionsPreview,
    renderSpecialPermissionsTable,
} from './shared.js';

select2();

const state = {
    meta: {
        program: 35,
        groups: [],
        permissions: [],
        groupPermissions: [],
        currentUserAccess: null,
    },
    groupMap: new Map(),
    permissionMap: new Map(),
    selectedPermissions: [],
};

function renderSpecialPerms() {
    renderSpecialPermissionsTable({
        items: state.selectedPermissions,
        permissionMap: state.permissionMap,
        tbodySelector: '#special-perm-tbody',
        countSelector: '#special-perm-count',
        editable: true,
        onRemove: (permKey) => {
            state.selectedPermissions = state.selectedPermissions.filter(
                (item) => item.PERM_KEY !== permKey,
            );
            renderSpecialPerms();
        },
    });
}

function renderCurrentAccessBanner(access) {
    const $banner = $('#current-access-banner');
    const $summary = $('#current-access-summary');
    const $badge = $('#current-access-badge');
    const $overrides = $('#current-access-overrides');

    if (!access) {
        $banner.addClass('hidden');
        return;
    }

    if (access.exists) {
        const currentGroup = state.groupMap.get(Number(access.groupId));
        const groupText = currentGroup
            ? formatGroupLabel(currentGroup)
            : `Group #${access.groupId}`;
        $summary.text(`มีสิทธิ์ใช้งานอยู่แล้ว — กลุ่มปัจจุบัน: ${groupText}`);
        $badge
            .text('EXISTING USER')
            .removeClass('badge-neutral')
            .addClass('badge-info');

        if (Array.isArray(access.overrides) && access.overrides.length > 0) {
            const tags = access.overrides
                .map(
                    (o) =>
                        `<span class="badge badge-sm ${o.EFFECT === 'DENY' ? 'badge-error' : 'badge-success'} font-mono mr-1.5">${escapeHtml(o.PERM_KEY)} (${escapeHtml(o.EFFECT)}${o.DATA_SCOPE ? `:${escapeHtml(o.DATA_SCOPE)}` : ''})</span>`,
                )
                .join('');
            $overrides
                .html(`<span class="font-semibold mr-2">สิทธิ์พิเศษเดิม:</span>${tags}`)
                .removeClass('hidden');
        } else {
            $overrides.addClass('hidden').empty();
        }
    } else {
        $summary.text('ยังไม่มีสิทธิ์เข้าใช้งานระบบ Procurement (ลงทะเบียนใหม่)');
        $badge
            .text('NEW USER')
            .removeClass('badge-info')
            .addClass('badge-neutral');
        $overrides.addClass('hidden').empty();
    }

    $banner.removeClass('hidden');
}

async function loadMetaForUser(empNo, { autoSelectDefaults = false } = {}) {
    const meta = await getMetaIsPur(empNo);
    state.meta = meta || state.meta;
    state.groupMap = new Map((meta?.groups || []).map((g) => [Number(g.GROUP_ID), g]));
    state.permissionMap = new Map(
        (meta?.permissions || []).map((p) => [String(p.PERM_KEY), p]),
    );

    renderCurrentAccessBanner(meta?.currentUserAccess || null);

    if (autoSelectDefaults && meta?.currentUserAccess) {
        const isExisting = Boolean(meta.currentUserAccess.exists);
        $(`.req-type[value="${isExisting ? '2' : '1'}"]`).prop('checked', true);
    }

    return meta;
}

function handleAddSpecialPermission() {
    const permKey = String($('#sp-perm-key').val() || '').trim();
    const effect = String($('#sp-effect').val() || 'ALLOW').trim();
    const dataScope = effect === 'DENY' ? null : String($('#sp-scope').val() || 'DEPT').trim();
    const remark = String($('#sp-remark').val() || '').trim();

    if (!permKey) {
        showMessage('กรุณาเลือกสิทธิ์พิเศษ (Permission Key) ที่ต้องการเพิ่ม', 'warning');
        return;
    }

    const existingIdx = state.selectedPermissions.findIndex((p) => p.PERM_KEY === permKey);
    const entry = {
        PERM_KEY: permKey,
        EFFECT: effect === 'DENY' ? 'DENY' : 'ALLOW',
        DATA_SCOPE: dataScope,
        REMARK: remark || null,
    };

    if (existingIdx >= 0) {
        state.selectedPermissions[existingIdx] = entry;
    } else {
        state.selectedPermissions.push(entry);
    }

    renderSpecialPerms();

    $('#sp-perm-key').val('').trigger('change');
    $('#sp-remark').val('');
}

function bindEvents() {
    $(document).on('change', '#group-id', function () {
        const gid = $(this).val();
        $(this).removeClass('border-red-500');
        $(this).next('.select2-container').find('.select2-selection').removeClass('border-red-500');

        const group = state.groupMap.get(Number(gid));
        const remark = String(group?.GROUP_REMARK || '').trim();
        $('#group-remark-hint')
            .text(remark ? `รายละเอียดกลุ่ม: ${remark}` : '')
            .toggleClass('hidden', !remark);

        renderGroupPermissionsPreview({
            groupId: gid,
            groupPermissions: state.meta.groupPermissions,
            permissionMap: state.permissionMap,
            containerSelector: '#group-perms-preview',
            listSelector: '#group-perms-list',
            countSelector: '#group-perms-count',
        });
    });

    $(document).on('input', '#req-reason', function () {
        $('#reason-count').text(String($(this).val() || '').length);
        $(this).removeClass('border-red-500');
    });

    $(document).on('change', '#sp-effect', function () {
        const isDeny = $(this).val() === 'DENY';
        $('#sp-scope').prop('disabled', isDeny);
        $('#sp-scope-wrap').toggleClass('opacity-50', isDeny);
    });

    $(document).on('click', '#btn-add-special-perm', handleAddSpecialPermission);

    // Refresh current Procurement access info when requester is changed in form-header-info
    $(document).on('change', '#form-header-req-no', async function () {
        const reqNo = String($(this).val() || '').trim();
        if (!reqNo) return;
        try {
            const meta = await loadMetaForUser(reqNo, { autoSelectDefaults: true });
            if (meta?.currentUserAccess?.groupId && !$('#group-id').val()) {
                $('#group-id').val(String(meta.currentUserAccess.groupId)).trigger('change');
            }
        } catch (err) {
            console.error('Failed to reload Procurement access for requester:', err);
        }
    });
}

async function verifyForm({ isDraft = false } = {}) {
    $('#form-is-pur').find('.border-red-500').removeClass('border-red-500');
    let valid = true;

    const groupId = String($('#group-id').val() || '').trim();
    if (!groupId) {
        $('#group-id')
            .next('.select2-container')
            .find('.select2-selection')
            .addClass('border-red-500');
        valid = false;
    }

    if (!isDraft) {
        const reason = String($('#req-reason').val() || '').trim();
        if (!reason) {
            $('#req-reason').addClass('border-red-500');
            valid = false;
        }
    }

    if (!valid) {
        await showMessage(
            isDraft
                ? 'กรุณาเลือกกลุ่มผู้ใช้งานที่ต้องการลงทะเบียนก่อนบันทึกแบบร่าง'
                : 'กรุณาเลือกกลุ่มผู้ใช้งานและระบุเหตุผลในการขอใช้งานให้ครบถ้วน',
            'warning',
        );
        return false;
    }

    return true;
}

async function buildPayload(draft = false) {
    const requestor = String($('#form-header-req-no').val() || $('#EMPNO').val() || '').trim();
    const inputBy = String($('#EMPNO').val() || '').trim();
    const remark = String($('#form-header-remark-input').val() || '').trim();

    let reqOrg = '';
    try {
        const user = await displayEmpInfo(requestor);
        if (user) {
            reqOrg =
                user.SSECCODE && user.SSECCODE !== '00'
                    ? user.SSECCODE
                    : user.SDEPCODE && user.SDEPCODE !== '00'
                      ? user.SDEPCODE
                      : user.SDIVCODE || '';
        }
    } catch {
        // Ignore if emp cache unavailable
    }

    const payload = {
        NFRMNO: Number($('#NFRMNO').val()),
        VORGNO: String($('#VORGNO').val() || '').trim(),
        CYEAR: String($('#CYEAR').val() || '').trim(),
        INPUTBY: inputBy,
        REQBY: requestor,
        TARGET_EMPNO: requestor,
        PROGRAM: state.meta.program || 35,
        REQ_TYPE: Number($('.req-type:checked').val() || 1),
        STATUS: draft ? 0 : 1,
        CURRENT_GROUP_ID: state.meta.currentUserAccess?.groupId ?? null,
        GROUP_ID: Number($('#group-id').val()),
        REASON: String($('#req-reason').val() || '').trim(),
        REQ_ORG: reqOrg || undefined,
        REQ_PIC: requestor,
        PERMISSIONS: state.selectedPermissions,
    };

    if (remark) payload.VREMARK = remark;
    if (draft) payload.DRAFT = '1';

    if ($('#MODE').val() == '2' || intVal($('#NRUNNO').val()) > 0) {
        payload.CYEAR2 = String($('#CYEAR2').val() || '').trim();
        payload.NRUNNO = Number($('#NRUNNO').val());
    }

    return payload;
}

function redirectAfterSave(saved, { mode } = {}) {
    const row = Array.isArray(saved) ? saved[0] : saved;
    if (!row?.NRUNNO) return;

    const params = new URLSearchParams({
        no: row.NFRMNO,
        orgno: row.VORGNO,
        y: row.CYEAR,
        y2: row.CYEAR2,
        runno: row.NRUNNO,
        empno: $('#EMPNO').val() || '',
    });
    if (mode) params.set('mode', mode);
    window.location.href = `${window.location.pathname}?${params.toString()}`;
}

async function handleSaveDraft() {
    if (!(await verifyForm({ isDraft: true }))) return;
    try {
        const payload = await buildPayload(true);
        const isEdit = $('#MODE').val() == '2' || intVal($('#NRUNNO').val()) > 0;
        const saved = isEdit ? await updateFormIsPur(payload) : await createFormIsPur(payload);
        await showMessage('บันทึกแบบร่างเรียบร้อยแล้ว', 'success');
        redirectAfterSave(saved, { mode: '2' });
    } catch (error) {
        await showMessage(error?.message || 'ไม่สามารถบันทึกแบบร่างได้', 'error');
    }
}

async function handleSubmitForm() {
    if (!(await verifyForm({ isDraft: false }))) return;
    try {
        const payload = await buildPayload(false);
        const isEdit = $('#MODE').val() == '2' || intVal($('#NRUNNO').val()) > 0;
        const saved = isEdit ? await updateFormIsPur(payload) : await createFormIsPur(payload);
        await showMessage('ส่งแบบฟอร์มลงทะเบียนขอใช้งานระบบ Procurement เรียบร้อยแล้ว', 'success');
        redirectAfterSave(saved);
    } catch (error) {
        await showMessage(error?.message || 'ไม่สามารถส่งแบบฟอร์มได้', 'error');
    }
}

async function loadDraftData() {
    const rows = await getFormIsPur(getFormQueryPayload());
    const row = Array.isArray(rows) ? rows[0] : rows;
    if (!row) return;

    await renderFormHeaderAndInfo(row, {
        defaultFormMst: DEFAULT_FORM_MST,
        editableReq: true,
        fallbackHeader: true,
    });

    const targetEmp = row.TARGET_EMPNO || row.REQ_PIC || $('#EMPNO').val();
    const meta = await loadMetaForUser(targetEmp, { autoSelectDefaults: false });

    await populateGroupSelect('#group-id', meta?.groups || [], row.GROUP_ID || '');
    await populatePermissionSelect('#sp-perm-key', meta?.permissions || []);

    const reqType = String(row.REQ_TYPE ?? '1');
    $(`.req-type[value="${reqType}"]`).prop('checked', true);

    $('#req-reason').val(row.REASON ?? '');
    $('#reason-count').text(String(row.REASON ?? '').length);

    state.selectedPermissions = Array.isArray(row.permissions)
        ? row.permissions.map((p) => ({
              PERM_KEY: p.PERM_KEY,
              EFFECT: p.EFFECT,
              DATA_SCOPE: p.DATA_SCOPE,
              REMARK: p.REMARK,
          }))
        : [];
    renderSpecialPerms();

    if (row.form?.flow?.length > 0) {
        $('#form-flow-wrap').removeClass('hidden');
        await formFlowApproval(row.form);
    }
}

export function initIsPurCreateForm() {
    $(document).ready(async function () {
        const mode = $('#MODE').val();
        const nrunno = intVal($('#NRUNNO').val());
        const empNo = String($('#EMPNO').val() || '').trim();

        await formHeader({
            CST: '0',
            formmst: DEFAULT_FORM_MST,
        });
        await formHeaderInfo(
            {
                VREQNO: empNo,
                VINPUTER: empNo,
            },
            { editableReq: true },
        );

        await formApprovalBtn(null, {
            draft: true,
            submit: true,
            print: false,
            onDraft: handleSaveDraft,
            onSubmit: handleSubmitForm,
        });

        bindEvents();

        if (mode == '2' || nrunno > 0) {
            await loadDraftData();
        } else {
            try {
                const meta = await loadMetaForUser(empNo, { autoSelectDefaults: true });
                const defaultGroup = meta?.currentUserAccess?.groupId || '';
                await populateGroupSelect('#group-id', meta?.groups || [], defaultGroup);
                await populatePermissionSelect('#sp-perm-key', meta?.permissions || []);
                renderSpecialPerms();
            } catch (err) {
                console.error('Failed to load IS-PUR metadata:', err);
                await showMessage('ไม่สามารถโหลดข้อมูลกลุ่มและสิทธิ์ของระบบ Procurement ได้', 'error');
            }
        }
    });
}
