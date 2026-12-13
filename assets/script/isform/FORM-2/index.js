import '@flaticon/flaticon-uicons/css/all/all.css';
import { showConfirm, showMessage } from '@amec/webasset/utils';
import { searchForm2, updateForm2 } from './data.js';
import {
    getForm2Keys,
    renderForm2Header,
    renderReferenceForm1,
    renderAttachments,
    setButtonLoading,
    setFeedback,
    updateChecklistProgress,
} from './shared.js';

let existingFiles = [];
let deletedFileIds = [];

function populateEditForm(row) {
    $('#f2-scope-in').val(row.SCOPE_IN ?? '');
    $('#f2-scope-out').val(row.SCOPE_OUT ?? '');
    $('#f2-input-spec').val(row.INPUT_SPEC ?? '');
    $('#f2-process-spec').val(row.PROCESS_SPEC ?? '');
    $('#f2-output-spec').val(row.OUTPUT_SPEC ?? '');
    $('#f2-permission-spec').val(row.PERMISSION_SPEC ?? '');
    $('#f2-acceptance').val(row.ACCEPTANCE_CRITERIA ?? '');
    $('#f2-remark-input').val(row.REMARK ?? '');

    $('.f2-readiness-chk').each(function () {
        const key = $(this).data('chk-key');
        $(this).prop('checked', String(row[key] ?? '0') === '1');
    });
    updateChecklistProgress();

    existingFiles = Array.isArray(row.files) ? [...row.files] : [];
    deletedFileIds = [];
    renderAttachments(existingFiles, {
        editable: true,
        onDelete: (fileId) => {
            deletedFileIds.push(fileId);
            existingFiles = existingFiles.filter((f) => Number(f.FILE_ID) !== fileId);
            renderAttachments(existingFiles, { editable: true, onDelete: () => {} });
        },
    });
}

function validateBeforeSubmit() {
    const required = [
        ['#f2-scope-in', 'ขอบเขตงาน (In-Scope)'],
        ['#f2-input-spec', '1. Input & Data Source'],
        ['#f2-process-spec', '2. Process / Business Rules'],
        ['#f2-output-spec', '3. Output / Screen / Report'],
        ['#f2-acceptance', '5. Acceptance Criteria'],
    ];

    for (const [sel, label] of required) {
        if (!String($(sel).val() ?? '').trim()) {
            $(sel).trigger('focus');
            return `กรุณาระบุ ${label} ให้ครบถ้วนก่อนส่งยืนยัน Spec`;
        }
    }

    const unchecked = $('.f2-readiness-chk:not(:checked)').length;
    if (unchecked > 0) {
        return 'กรุณาตรวจสอบ Readiness Checklist ให้ครบทั้ง 5 ข้อก่อนส่งยืนยัน Spec';
    }
    return '';
}

async function saveForm2({ isDraft }) {
    setFeedback('#f2-edit-feedback', '');
    if (!isDraft) {
        const errMsg = validateBeforeSubmit();
        if (errMsg) {
            setFeedback('#f2-edit-feedback', errMsg, 'error');
            await showMessage(errMsg);
            return;
        }
        const ok = await showConfirm(
            'ยืนยันการส่ง Spec เพื่อขอ Dual Sign-Off?',
            'เมื่อส่งแล้วทั้งฝั่ง User และฝั่ง IS จะเข้ามากดยืนยัน Spec ก่อนสร้าง FORM-3 อัตโนมัติ',
        );
        if (!ok) return;
    }

    const $btn = isDraft ? $('#btn-f2-save-draft') : $('#btn-f2-submit');
    setButtonLoading($btn, true);

    try {
        const keys = getForm2Keys();
        const empNo = String($('#EMPNO').val() ?? '').trim();
        const fd = new FormData();

        Object.entries(keys).forEach(([k, v]) => fd.append(k, String(v)));
        fd.append('EMPNO', empNo);
        if (isDraft) fd.append('DRAFT', '0');

        fd.append('SCOPE_IN', String($('#f2-scope-in').val() ?? '').trim());
        fd.append('SCOPE_OUT', String($('#f2-scope-out').val() ?? '').trim());
        fd.append('INPUT_SPEC', String($('#f2-input-spec').val() ?? '').trim());
        fd.append('PROCESS_SPEC', String($('#f2-process-spec').val() ?? '').trim());
        fd.append('OUTPUT_SPEC', String($('#f2-output-spec').val() ?? '').trim());
        fd.append('PERMISSION_SPEC', String($('#f2-permission-spec').val() ?? '').trim());
        fd.append('ACCEPTANCE_CRITERIA', String($('#f2-acceptance').val() ?? '').trim());
        fd.append('REMARK', String($('#f2-remark-input').val() ?? '').trim());

        $('.f2-readiness-chk').each(function () {
            const key = $(this).data('chk-key');
            fd.append(key, $(this).is(':checked') ? '1' : '0');
        });

        if (deletedFileIds.length > 0) {
            fd.append('DELETE_FILES', JSON.stringify(deletedFileIds));
        }

        const fileInput = $('#f2-file-input')[0];
        if (fileInput?.files?.length) {
            Array.from(fileInput.files).forEach((file) => fd.append('files', file));
        }

        const updated = await updateForm2(fd);

        if (isDraft) {
            if (updated) populateEditForm(updated);
            $('#f2-file-input').val('');
            await showMessage('บันทึก Draft Spec เรียบร้อยแล้ว', 'success');
        } else {
            await showMessage('ส่ง Spec เข้าสู่ขั้นตอน Dual Sign-Off เรียบร้อยแล้ว', 'success');
            window.location.reload();
        }
    } catch (err) {
        console.error('Error saving IS-FORM2:', err);
        const apiMsg =
            err?.responseJSON?.message ||
            'เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง';
        await showMessage(Array.isArray(apiMsg) ? apiMsg.join('\n') : apiMsg);
    } finally {
        setButtonLoading($btn, false);
    }
}

async function initEditPage() {
    const keys = getForm2Keys();
    const empNo = String($('#EMPNO').val() ?? '').trim();

    $('.f2-readiness-chk')
        .off('change.f2Chk')
        .on('change.f2Chk', updateChecklistProgress);

    if (!keys.NRUNNO) {
        await renderForm2Header(null);
        return;
    }

    const list = await searchForm2(keys);
    const row = Array.isArray(list) ? list[0] : list;
    if (!row) {
        await renderForm2Header(null);
        return;
    }

    await renderForm2Header(row);
    renderReferenceForm1(row, empNo);
    populateEditForm(row);

    $('#btn-f2-save-draft')
        .off('click.f2')
        .on('click.f2', () => saveForm2({ isDraft: true }));

    $('#btn-f2-submit')
        .off('click.f2')
        .on('click.f2', () => saveForm2({ isDraft: false }));
}

$(document).ready(async function () {
    await initEditPage();
});
