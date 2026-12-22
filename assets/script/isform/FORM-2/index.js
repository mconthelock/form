import '@flaticon/flaticon-uicons/css/all/all.css';
import { showConfirm, showMessage } from '@amec/webasset/utils';
import { formFlowApproval } from '../../service';
import { searchForm2, updateForm2 } from './data.js';
import {
    bindChecklistAutoSync,
    buildForm2UpdateFormData,
    getForm2Keys,
    loadPositionOptions,
    parsePermissionSpec,
    renderForm2Header,
    renderPermissionPositions,
    renderReferenceForm1,
    renderAttachments,
    setButtonLoading,
    setFeedback,
    syncReadinessChecklist,
    validateForm2Spec,
} from './shared.js';

let existingFiles = [];
let deletedFileIds = [];
let positionOptions = [];

function syncChecklist() {
    syncReadinessChecklist({ existingFiles });
}

function handleDeleteExistingFile(fileId) {
    deletedFileIds.push(fileId);
    existingFiles = existingFiles.filter((f) => Number(f.FILE_ID) !== fileId);
    renderAttachments(existingFiles, {
        editable: true,
        onDelete: handleDeleteExistingFile,
    });
    syncChecklist();
}

function populateEditForm(row) {
    $('#f2-scope-in').val(row.SCOPE_IN ?? '');
    $('#f2-scope-out').val(row.SCOPE_OUT ?? '');
    $('#f2-input-spec').val(row.INPUT_SPEC ?? '');
    $('#f2-process-spec').val(row.PROCESS_SPEC ?? '');
    $('#f2-output-spec').val(row.OUTPUT_SPEC ?? '');
    const { positionCodes, note } = parsePermissionSpec(row.PERMISSION_SPEC);
    renderPermissionPositions(positionOptions, {
        selectedCodes: positionCodes,
        readonly: false,
    });
    $('#f2-permission-spec').val(note);
    $('#f2-acceptance').val(row.ACCEPTANCE_CRITERIA ?? '');
    $('#f2-remark-input').val(row.REMARK ?? '');

    existingFiles = Array.isArray(row.files) ? [...row.files] : [];
    deletedFileIds = [];
    renderAttachments(existingFiles, {
        editable: true,
        onDelete: handleDeleteExistingFile,
    });
    syncChecklist();
}

async function saveForm2({ isDraft }) {
    setFeedback('#f2-edit-feedback', '');
    if (!isDraft) {
        const errMsg = validateForm2Spec({ existingFiles });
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
        const empNo = String($('#EMPNO').val() ?? '').trim();
        const fd = buildForm2UpdateFormData({
            empNo,
            isDraft,
            positionOptions,
            deletedFileIds,
        });

        const updated = await updateForm2(fd);

        if (isDraft) {
            $('#f2-file-input').val('');
            if (updated) populateEditForm(updated);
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

    positionOptions = await loadPositionOptions();
    renderPermissionPositions(positionOptions, {
        selectedCodes: [],
        readonly: false,
    });
    bindChecklistAutoSync(syncChecklist);
    syncChecklist();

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

    if (Array.isArray(row.form?.flow) && row.form.flow.length > 0) {
        $('#form-flow-wrap').removeClass('hidden');
        await formFlowApproval(row.form);
    }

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
