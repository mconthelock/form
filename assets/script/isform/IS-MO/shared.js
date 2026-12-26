import { searchUser } from '@amec/webasset/api/amec';
import { downloadOrOpenFile } from '@amec/webasset/api/file';
import { formHeader, formHeaderInfo } from '../../service';

export const DEFAULT_FORM_MST = {
    VANAME: 'IS-MO',
    VNAME: 'IS Maintenance & Operation Request Form',
    VDESC: 'แบบฟอร์มแจ้งซ่อม Hardware / แจ้งปัญหา Software / ขอติดตั้ง Software เพิ่มเติม',
};

export const IS_SUPPORT_DEPT = '050601';

export const REQ_TYPE_LABELS = {
    1: 'แจ้งซ่อม Hardware (Hardware Repair)',
    2: 'แจ้งปัญหาการใช้งาน Software (Software Issue)',
    3: 'ขอติดตั้ง Software เพิ่มเติม (Software Installation)',
};

export const PRIORITY_CONFIG = {
    1: { label: 'ปกติ (Normal)', badgeClass: 'badge-info' },
    2: { label: 'ด่วน (High)', badgeClass: 'badge-warning' },
    3: { label: 'ด่วนมาก (Urgent)', badgeClass: 'badge-error' },
};

export const SUPPORT_STATUS_CONFIG = {
    1: { label: 'รอดำเนินการ (Pending)', badgeClass: 'badge-neutral' },
    2: { label: 'กำลังดำเนินการ (In Progress)', badgeClass: 'badge-info' },
    3: { label: 'ดำเนินการเสร็จสิ้น (Completed)', badgeClass: 'badge-success' },
    4: { label: 'รออะไหล่ / รอผู้ขาย (Waiting Parts/Vendor)', badgeClass: 'badge-warning' },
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
    const reqBy = row?.REQBY || row?.REQ_PIC || row?.form?.VREQNO || empNo;
    const inputter = row?.INPUTBY || row?.INPUT_BY || row?.form?.VINPUTER || empNo;

    await formHeaderInfo(
        {
            ...(row?.form || {}),
            VREQNO: reqBy,
            VINPUTER: inputter,
        },
        editableReq ? { editableReq: true } : undefined,
    );
}

export function toggleSoftwareSection(reqType, { clearOnHide = false } = {}) {
    const isSoftwareInstall = String(reqType ?? '') === '3';
    $('#software-install-section').toggleClass('hidden', !isSoftwareInstall);
    if (!isSoftwareInstall && clearOnHide) {
        $('#sw-name, #sw-version, #sw-reason').val('').removeClass('border-red-500');
    }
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
    const isCextdata02 = Boolean(currentStep) && currentCext === '02';

    return {
        flowList,
        currentStep,
        currentCext,
        isApprover,
        isCextdata01,
        isCextdata02,
    };
}

export async function loadSupportUsers(dept = IS_SUPPORT_DEPT) {
    try {
        const res = await searchUser({ SDEPCODE: dept, CSTATUS: '1' });
        const list = Array.isArray(res) ? res : res?.data || [];
        return list
            .filter((u) => String(u.SDEPCODE ?? '').trim() === dept)
            .sort((a, b) =>
                String(a.SEMPNO ?? '').localeCompare(String(b.SEMPNO ?? '')),
            );
    } catch (error) {
        console.error('Failed to load support users:', error);
        return [];
    }
}

export function setFeedback(selector, message = '', type = 'info') {
    const $feedback = $(selector);
    if (!message) {
        $feedback
            .addClass('hidden')
            .removeClass('text-error text-success text-gray-600')
            .text('');
        return;
    }
    const colorClass =
        type === 'error'
            ? 'text-error'
            : type === 'success'
              ? 'text-success'
              : 'text-gray-600';
    $feedback
        .removeClass('hidden text-error text-success text-gray-600')
        .addClass(colorClass)
        .text(message);
}

export function setButtonLoading($btn, loading) {
    $btn.prop('disabled', loading);
    $btn.find('.loading-spinner').toggleClass('hidden', !loading);
    $btn.find('i').toggleClass('hidden', loading);
}

export function renderAttachments(files = [], { editable = false, onDelete } = {}) {
    const $list = $('#attachment-list ul');
    $list.empty();

    if (!Array.isArray(files) || files.length === 0) {
        $list.append('<li class="text-sm text-gray-400">ไม่มีเอกสารแนบ</li>');
        return;
    }

    files.forEach((file) => {
        const fileName = escapeHtml(
            file.FILE_ONAME || file.FILE_FNAME || file.NAME || 'Attachment',
        );
        const fileId = file.FILE_ID ?? file.ID;
        const $li = $(
            '<li class="flex items-center justify-between gap-3 py-1 border-b border-gray-200 last:border-b-0"></li>',
        );
        const $link = $(
            `<button type="button" class="link link-primary text-left flex items-center gap-2 text-sm">
                <i class="fi fi-rr-clip text-base"></i>
                <span>${fileName}</span>
            </button>`,
        );
        $link.on('click', async () => {
            try {
                await downloadOrOpenFile({
                    baseDir: file.FILE_PATH,
                    storedName: file.FILE_FNAME,
                    originalName: file.FILE_ONAME || file.FILE_FNAME,
                    mode: 'open',
                });
            } catch (err) {
                console.error('Failed to open file:', err);
            }
        });
        $li.append($link);

        if (editable && fileId !== undefined) {
            const $delBtn = $(
                '<button type="button" class="btn btn-sm btn-ghost text-error" title="ลบไฟล์"><i class="fi fi-rr-trash"></i></button>',
            );
            $delBtn.on('click', () => {
                if (typeof onDelete === 'function') {
                    onDelete(fileId, $li);
                }
            });
            $li.append($delBtn);
        }

        $list.append($li);
    });
}
