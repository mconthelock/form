import '@flaticon/flaticon-uicons/css/all/all.css';
import { showConfirm, showMessage } from '@amec/webasset/utils';
import { searchForm2, updateForm2 } from './data.js';
import {
    getForm2Keys,
    getSelectedPositionCodes,
    loadPositionOptions,
    parsePermissionSpec,
    renderForm2Header,
    renderPermissionPositions,
    renderReferenceForm1,
    renderAttachments,
    serializePermissionSpec,
    setButtonLoading,
    setFeedback,
    updateChecklistProgress,
} from './shared.js';

let existingFiles = [];
let deletedFileIds = [];
let positionOptions = [];

const PLACEHOLDER_TEXT_RE = /^(?:n\/?a|none|null|nil|ไม่มี|-+|\.+|_+|\/+)$/i;

function hasMeaningfulText(value, minChars = 3) {
    const trimmed = String(value ?? '').trim();
    if (!trimmed || PLACEHOLDER_TEXT_RE.test(trimmed)) return false;
    const meaningful = trimmed.replace(/[^\p{L}\p{M}\p{N}]/gu, '');
    return meaningful.length >= minChars;
}

function hasText(selector) {
    return hasMeaningfulText($(selector).val());
}

function syncReadinessChecklist() {
    const fileInput = $('#f2-file-input')[0];
    const hasAttachments =
        existingFiles.length > 0 || (fileInput?.files?.length ?? 0) > 0;
    const hasPermission =
        getSelectedPositionCodes().length > 0 || hasText('#f2-permission-spec');

    const states = {
        CHK_SCOPE: hasText('#f2-scope-in'),
        CHK_MOCKUP: hasText('#f2-output-spec') || hasAttachments,
        CHK_LOGIC: hasText('#f2-process-spec') && hasPermission,
        CHK_DATA_SOURCE: hasText('#f2-input-spec'),
        CHK_ACCEPTANCE: hasText('#f2-acceptance'),
    };

    $('.f2-readiness-chk').each(function () {
        const key = $(this).data('chk-key');
        if (key in states) {
            $(this).prop('checked', Boolean(states[key]));
        }
    });
    updateChecklistProgress();
}

function handleDeleteExistingFile(fileId) {
    deletedFileIds.push(fileId);
    existingFiles = existingFiles.filter((f) => Number(f.FILE_ID) !== fileId);
    renderAttachments(existingFiles, {
        editable: true,
        onDelete: handleDeleteExistingFile,
    });
    syncReadinessChecklist();
}

function bindChecklistAutoSync() {
    const textFields =
        '#f2-scope-in, #f2-scope-out, #f2-input-spec, #f2-process-spec, #f2-output-spec, #f2-permission-spec, #f2-acceptance';

    $(textFields)
        .off('input.f2AutoChk')
        .on('input.f2AutoChk', syncReadinessChecklist);

    $('#f2-file-input')
        .off('change.f2AutoChk')
        .on('change.f2AutoChk', syncReadinessChecklist);

    $('#f2-permission-positions')
        .off('f2:positions-changed.f2AutoChk')
        .on('f2:positions-changed.f2AutoChk', syncReadinessChecklist);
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
    syncReadinessChecklist();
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
        if (!hasMeaningfulText($(sel).val())) {
            $(sel).trigger('focus');
            return `กรุณาระบุ ${label} ให้ชัดเจนและครบถ้วนก่อนส่งยืนยัน Spec`;
        }
    }

    syncReadinessChecklist();
    const unchecked = $('.f2-readiness-chk:not(:checked)').length;
    if (unchecked > 0) {
        return 'กรุณากรอกข้อมูลให้ครบตาม Definition of Ready Checklist ทั้ง 5 ข้อ (รวมถึงสิทธิ์การใช้งาน) ก่อนส่งยืนยัน Spec';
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
        fd.append(
            'PERMISSION_SPEC',
            serializePermissionSpec(
                positionOptions,
                getSelectedPositionCodes(),
                $('#f2-permission-spec').val(),
            ),
        );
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
    bindChecklistAutoSync();
    syncReadinessChecklist();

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
