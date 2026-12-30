import '@flaticon/flaticon-uicons/css/all/all.css';
import '@amec/webasset/css/select2.min.css';
import dayjs from 'dayjs';
import select2 from 'select2';
import { showMessage } from '@amec/webasset/utils';
import { doaction } from '@amec/webasset/api/webform';
import { redirectWebflow } from '@amec/webasset/form';
import { formFlowApproval, formApprovalBtn } from '../../service';
import { getMetaIsPur, getFormIsPur, approveProvisionIsPur } from './data.js';
import {
    DEFAULT_FORM_MST,
    PROVISION_ACTION_LABELS,
    REQ_TYPE_LABELS,
    formatGroupLabel,
    getActiveApprovalContext,
    getFormKeys,
    getFormQueryPayload,
    populateGroupSelect,
    populatePermissionSelect,
    renderFormHeaderAndInfo,
    renderGroupPermissionsPreview,
    renderSpecialPermissionsTable,
} from './shared.js';

select2();

const viewContext = {
    row: null,
    form: null,
    empNo: '',
    isCextdata01Approver: false,
    meta: {
        groups: [],
        permissions: [],
        groupPermissions: [],
    },
    permissionMap: new Map(),
    editablePermissions: [],
};

function renderViewSpecialPermissions() {
    renderSpecialPermissionsTable({
        items: viewContext.editablePermissions,
        permissionMap: viewContext.permissionMap,
        tbodySelector: '#view-special-perm-tbody',
        countSelector: '#view-special-perm-count',
        editable: viewContext.isCextdata01Approver,
        onRemove: (permKey) => {
            viewContext.editablePermissions = viewContext.editablePermissions.filter(
                (p) => p.PERM_KEY !== permKey,
            );
            renderViewSpecialPermissions();
        },
    });
}

function renderProvisionResult(row) {
    if (!row.PROVISIONED_AT && Number(row.STATUS) !== 2) {
        $('#provision-result-section').addClass('hidden');
        return;
    }

    const actionText =
        PROVISION_ACTION_LABELS[row.PROVISION_ACTION] || row.PROVISION_ACTION || '-';
    const provBy = row.provisionedUser?.SNAME
        ? `${row.PROVISIONED_BY} - ${row.provisionedUser.SNAME}`
        : row.PROVISIONED_BY || '-';
    const provAt = row.PROVISIONED_AT
        ? dayjs(row.PROVISIONED_AT).format('YYYY-MM-DD HH:mm')
        : '-';
    const mailStatus = row.MAIL_SENT_AT
        ? `ส่งเมลแจ้งเตือนแล้ว (${dayjs(row.MAIL_SENT_AT).format('YYYY-MM-DD HH:mm')})`
        : 'ยังไม่ได้ส่ง / ไม่พบอีเมลผู้ใช้งาน';

    $('#view-provision-action').text(actionText);
    $('#view-provisioned-by').text(provBy);
    $('#view-provisioned-at').text(provAt);
    $('#view-mail-status').text(mailStatus);
    $('#provision-result-section').removeClass('hidden');
}

function bindCext01EditorEvents() {
    $(document).on('change', '#approve-group-id', function () {
        renderGroupPermissionsPreview({
            groupId: $(this).val(),
            groupPermissions: viewContext.meta.groupPermissions,
            permissionMap: viewContext.permissionMap,
            containerSelector: '#view-group-perms-preview',
            listSelector: '#view-group-perms-list',
            countSelector: '#view-group-perms-count',
        });
    });

    $(document).on('change', '#view-sp-effect', function () {
        const isDeny = $(this).val() === 'DENY';
        $('#view-sp-scope').prop('disabled', isDeny);
        $('#view-sp-scope-wrap').toggleClass('opacity-50', isDeny);
    });

    $(document).on('click', '#btn-view-add-perm', function () {
        const permKey = String($('#view-sp-perm-key').val() || '').trim();
        const effect = String($('#view-sp-effect').val() || 'ALLOW').trim();
        const dataScope =
            effect === 'DENY' ? null : String($('#view-sp-scope').val() || 'DEPT').trim();
        const remark = String($('#view-sp-remark').val() || '').trim();

        if (!permKey) {
            showMessage('กรุณาเลือกสิทธิ์พิเศษ (Permission Key) ที่ต้องการเพิ่ม', 'warning');
            return;
        }

        const entry = {
            PERM_KEY: permKey,
            EFFECT: effect === 'DENY' ? 'DENY' : 'ALLOW',
            DATA_SCOPE: dataScope,
            REMARK: remark || null,
        };
        const idx = viewContext.editablePermissions.findIndex((p) => p.PERM_KEY === permKey);
        if (idx >= 0) {
            viewContext.editablePermissions[idx] = entry;
        } else {
            viewContext.editablePermissions.push(entry);
        }

        renderViewSpecialPermissions();
        $('#view-sp-perm-key').val('').trigger('change');
        $('#view-sp-remark').val('');
    });
}

async function handleFormAction({ action, remark }) {
    try {
        if (action === 'approve' && viewContext.isCextdata01Approver) {
            const selectedGroupId = Number($('#approve-group-id').val() || viewContext.row.GROUP_ID);
            if (!selectedGroupId) {
                await showMessage('กรุณาเลือกกลุ่มผู้ใช้งานก่อนอนุมัติ', 'warning');
                return;
            }

            const res = await approveProvisionIsPur({
                ...getFormKeys({ numeric: true }),
                EMPNO: viewContext.empNo,
                REMARK: remark || '',
                GROUP_ID: selectedGroupId,
                PERMISSIONS: viewContext.editablePermissions,
            });

            if (res?.status === false) {
                await showMessage(res.message || 'ไม่สามารถอนุมัติและกำหนดสิทธิ์ได้', 'error');
                return;
            }

            const mailNote = res?.mailSent
                ? 'และส่งอีเมลแจ้งเตือนผู้ใช้งานเรียบร้อยแล้ว'
                : '(บันทึกสิทธิ์เรียบร้อยแล้ว แต่ไม่สามารถส่งอีเมลแจ้งเตือนได้)';
            await showMessage(
                `อนุมัติและอัปเดตสิทธิ์ใน IT Admin เรียบร้อยแล้ว ${mailNote}`,
                'success',
            );
            redirectWebflow();
            return;
        }

        const res = await doaction({
            ...getFormQueryPayload(),
            ACTION: action,
            REMARK: remark,
        });

        if (res?.status === false) {
            await showMessage(res.message || 'ไม่สามารถดำเนินการอนุมัติได้', 'error');
            return;
        }

        await showMessage('ดำเนินการเรียบร้อยแล้ว', 'success');
        redirectWebflow();
    } catch (error) {
        await showMessage(error?.message || 'เกิดข้อผิดพลาดในการดำเนินการ', 'error');
    }
}

async function initForm() {
    const empNo = String($('#EMPNO').val() || '').trim();
    viewContext.empNo = empNo;

    const [rows, meta] = await Promise.all([
        getFormIsPur(getFormQueryPayload()),
        getMetaIsPur().catch(() => null),
    ]);

    const row = Array.isArray(rows) ? rows[0] : rows;
    if (meta) {
        viewContext.meta = meta;
        viewContext.permissionMap = new Map(
            (meta.permissions || []).map((p) => [String(p.PERM_KEY), p]),
        );
    }

    if (!row) {
        await renderFormHeaderAndInfo(null, {
            defaultFormMst: DEFAULT_FORM_MST,
            fallbackHeader: true,
        });
        await formApprovalBtn(null, { print: true });
        return;
    }

    viewContext.row = row;
    viewContext.form = row.form || null;
    viewContext.editablePermissions = Array.isArray(row.permissions)
        ? row.permissions.map((p) => ({
              PERM_KEY: p.PERM_KEY,
              EFFECT: p.EFFECT,
              DATA_SCOPE: p.DATA_SCOPE,
              REMARK: p.REMARK,
          }))
        : [];

    await renderFormHeaderAndInfo(row, {
        defaultFormMst: DEFAULT_FORM_MST,
        fallbackHeader: true,
    });

    const reqType = Number(row.REQ_TYPE || 1);
    $('#view-req-type-badge').text(REQ_TYPE_LABELS[reqType] || '-');

    const targetLabel = row.targetUser?.SNAME
        ? `${row.TARGET_EMPNO} - ${row.targetUser.SNAME}`
        : row.TARGET_EMPNO || '-';
    $('#view-target-user').text(targetLabel);

    const currentGroupText = row.currentGroup
        ? formatGroupLabel(row.currentGroup)
        : row.CURRENT_GROUP_ID
          ? `Group #${row.CURRENT_GROUP_ID}`
          : 'ยังไม่มีสิทธิ์ในระบบ (ผู้ใช้งานใหม่)';
    $('#view-current-group').text(currentGroupText);

    const requestedGroupText = row.group
        ? formatGroupLabel(row.group)
        : `Group #${row.GROUP_ID}`;
    $('#view-requested-group').text(requestedGroupText);
    $('#view-reason').text(row.REASON || '-');

    renderGroupPermissionsPreview({
        groupId: row.GROUP_ID,
        groupPermissions: viewContext.meta.groupPermissions,
        permissionMap: viewContext.permissionMap,
        containerSelector: '#view-group-perms-preview',
        listSelector: '#view-group-perms-list',
        countSelector: '#view-group-perms-count',
    });

    const { isApprover, isCextdata01 } = getActiveApprovalContext(row.form, empNo);
    const isCompleted = String(row.form?.CST ?? '') === '2';
    viewContext.isCextdata01Approver = isApprover && isCextdata01 && !isCompleted;

    if (viewContext.isCextdata01Approver) {
        $('#view-group-readonly').addClass('hidden');
        $('#view-group-edit-wrap').removeClass('hidden');
        $('#cext01-provision-notice').removeClass('hidden');
        $('#view-sp-editor').removeClass('hidden');
        $('#view-sp-action-col').removeClass('hidden');

        await populateGroupSelect('#approve-group-id', viewContext.meta.groups || [], row.GROUP_ID);
        await populatePermissionSelect('#view-sp-perm-key', viewContext.meta.permissions || []);
        bindCext01EditorEvents();
    }

    renderViewSpecialPermissions();
    renderProvisionResult(row);

    await formApprovalBtn(row.form || null, {
        approve: true,
        reject: true,
        return: false,
        remark: true,
        print: true,
        empno: empNo,
        onApprove: handleFormAction,
        onReject: handleFormAction,
        onReturn: handleFormAction,
    });

    if (row.form?.flow?.length > 0) {
        $('#form-flow-wrap').removeClass('hidden');
        await formFlowApproval(row.form);
    }
}

export function initIsPurViewForm() {
    $(document).ready(async function () {
        await initForm();
    });
}
