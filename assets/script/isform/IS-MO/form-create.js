import '@flaticon/flaticon-uicons/css/all/all.css';
import '@amec/webasset/css/select2.min.css';
import dayjs from 'dayjs';
import select2 from 'select2';
import { displayEmpInfo } from '@amec/webasset/indexDB';
import { setSelect2 } from '@amec/webasset/select2';
import { setDatePicker, setDatefpk } from '@amec/webasset/flatpickr';
import { showMessage, intVal } from '@amec/webasset/utils';
import {
    formHeader,
    formHeaderInfo,
    formApprovalBtn,
    formFlowApproval,
} from '../../service';
import {
    getComputersIsMo,
    getFormIsMo,
    createFormIsMo,
    updateFormIsMo,
} from './data.js';
import {
    DEFAULT_FORM_MST,
    escapeHtml,
    getFormQueryPayload,
    renderFormHeaderAndInfo,
    renderAttachments,
    toggleSoftwareSection,
} from './shared.js';

select2();

const deletedFileIds = new Set();
let computerUidMap = new Map();

function renderEditableAttachments(files = []) {
    deletedFileIds.clear();
    renderAttachments(files, {
        editable: true,
        onDelete: (fileId, $li) => {
            deletedFileIds.add(fileId);
            $li.remove();
            if ($('#attachment-list ul li').length === 0) {
                $('#attachment-list ul').append(
                    '<li class="text-sm text-gray-400">ไม่มีเอกสารแนบ</li>',
                );
            }
        },
    });
    $('#attachment-list').toggleClass('hidden', !files || files.length === 0);
}

function resetFileInputs() {
    $('.file-input-wrap').html(
        '<input type="file" class="file-input w-full attachments border-gray-300 text-sm" name="attachments[]" />',
    );
}

async function initComputerSelect(selectedName = '', selectedUid = '') {
    const computers = await getComputersIsMo();
    computerUidMap = new Map();

    const $select = $('#computer-name');
    $select.empty().append('<option value="">-- เลือกชื่อเครื่อง (Computer Name) --</option>');

    const seen = new Set();
    computers.forEach((item) => {
        const pcName = String(item.PC_NAME ?? '').trim();
        const uid = String(item.UID_ID ?? '').trim();
        if (!pcName || seen.has(pcName)) return;
        seen.add(pcName);
        if (uid) computerUidMap.set(pcName, uid);

        const label = uid ? `${pcName} (UID: ${uid})` : pcName;
        $select.append(
            `<option value="${escapeHtml(pcName)}" data-uid="${escapeHtml(uid)}">${escapeHtml(label)}</option>`,
        );
    });

    if (selectedName && !seen.has(selectedName)) {
        if (selectedUid) computerUidMap.set(selectedName, selectedUid);
        $select.append(
            `<option value="${escapeHtml(selectedName)}" data-uid="${escapeHtml(selectedUid)}">${escapeHtml(selectedName)}</option>`,
        );
    }

    await setSelect2({
        element: '#computer-name',
        placeholder: '-- เลือกหรือพิมพ์ค้นหาชื่อเครื่อง --',
        tags: true,
    });

    if (selectedName) {
        $select.val(selectedName).trigger('change');
        $('#computer-uid').val(selectedUid || computerUidMap.get(selectedName) || '');
    }
}

function bindEvents() {
    $(document).on('change', '.req-type', function () {
        toggleSoftwareSection($(this).val(), { clearOnHide: true });
    });

    $(document).on('input', '#req-detail', function () {
        $('#detail-count').text(String($(this).val() || '').length);
    });

    $(document).on('change', '#computer-name', function () {
        const val = String($(this).val() || '').trim();
        const uid = computerUidMap.get(val) || '';
        $('#computer-uid').val(uid);
        if (uid) {
            $('#computer-uid-hint').text(`UID: ${uid}`);
        } else {
            $('#computer-uid-hint').text(
                'ดึงรายการจากฐานข้อมูลเครื่องคอมพิวเตอร์ (SWRULE) สามารถพิมพ์ค้นหาได้',
            );
        }
        $(this).removeClass('border-red-500');
        $(this).next('.select2-container').find('.select2-selection').removeClass('border-red-500');
    });

    $(document).on('click', '#add-file', function () {
        const $wrap = $('.file-input-wrap');
        $wrap.append(
            `<div class="flex items-center gap-2 w-full">
                <input type="file" class="file-input w-full attachments border-gray-300 text-sm" name="attachments[]" />
                <button type="button" class="btn btn-sm btn-ghost text-error remove-file-input" title="ลบช่องแนบไฟล์">
                    <i class="fi fi-rr-cross-small text-base"></i>
                </button>
            </div>`,
        );
    });

    $(document).on('click', '.remove-file-input', function () {
        $(this).closest('div').remove();
    });
}

async function loadDraftData() {
    const rows = await getFormIsMo(getFormQueryPayload());
    const row = Array.isArray(rows) ? rows[0] : rows;
    if (!row) return;

    await renderFormHeaderAndInfo(row, {
        defaultFormMst: DEFAULT_FORM_MST,
        editableReq: true,
        fallbackHeader: true,
    });

    const reqType = String(row.REQ_TYPE ?? '1');
    $(`.req-type[value="${reqType}"]`).prop('checked', true);
    toggleSoftwareSection(reqType);

    const priority = String(row.PRIORITY ?? '1');
    $(`.req-priority[value="${priority}"]`).prop('checked', true);

    $('#req-title').val(row.TITLE ?? '');
    $('#req-detail').val(row.DETAIL ?? '');
    $('#detail-count').text(String(row.DETAIL ?? '').length);
    $('#install-location').val(row.LOCATION ?? '');
    $('#contact-tel').val(row.CONTACT_TEL ?? '');

    if (row.EXPECTED_DATE) {
        const formatted = dayjs(row.EXPECTED_DATE).format('YYYY-MM-DD');
        setDatefpk('#expected-date', formatted);
    }

    if (row.COMPUTER_NAME) {
        await initComputerSelect(row.COMPUTER_NAME, row.COMPUTER_UID || '');
    }

    $('#sw-name').val(row.SW_NAME ?? '');
    $('#sw-version').val(row.SW_VERSION ?? '');
    $('#sw-reason').val(row.SW_REASON ?? '');

    renderEditableAttachments(row.files || []);

    if (row.form?.flow?.length > 0) {
        $('#form-flow-wrap').removeClass('hidden');
        await formFlowApproval(row.form);
    }
}

async function verifyForm({ isDraft = false } = {}) {
    let valid = true;

    const requiredSelectors = isDraft
        ? ['#req-title']
        : ['#req-title', '#req-detail', '#computer-name', '#install-location'];

    if (!isDraft && String($('.req-type:checked').val()) === '3') {
        requiredSelectors.push('#sw-name', '#sw-reason');
    }

    $('#form-is-mo').find('.border-red-500').removeClass('border-red-500');

    requiredSelectors.forEach((selector) => {
        const $el = $(selector);
        const val = String($el.val() ?? '').trim();
        if (!val) {
            $el.addClass('border-red-500');
            if ($el.is('select')) {
                $el.next('.select2-container')
                    .find('.select2-selection')
                    .addClass('border-red-500');
            }
            valid = false;
        }
    });

    if (!valid) {
        await showMessage(
            isDraft
                ? 'กรุณาระบุหัวข้อเรื่องอย่างน้อย 1 ช่องก่อนบันทึกแบบร่าง'
                : 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน (หัวข้อ, รายละเอียด, ชื่อเครื่อง และสถานที่ติดตั้ง)',
            'warning',
        );
        return false;
    }

    return true;
}

async function buildFormData(draft = false) {
    const requestor = $('#form-header-req-no').val() || $('#EMPNO').val();
    const remark = ($('#form-header-remark-input').val() || '').trim();

    const fd = new FormData();
    fd.append('NFRMNO', $('#NFRMNO').val());
    fd.append('VORGNO', $('#VORGNO').val());
    fd.append('CYEAR', $('#CYEAR').val());
    fd.append('INPUTBY', $('#EMPNO').val());
    fd.append('REQBY', requestor);
    fd.append('REQ_TYPE', $('.req-type:checked').val() || '1');
    fd.append('PRIORITY', $('.req-priority:checked').val() || '1');
    fd.append('STATUS', draft ? '0' : '1');
    if (remark) fd.append('VREMARK', remark);
    if (draft) fd.append('DRAFT', '1');

    if ($('#MODE').val() == '2' || intVal($('#NRUNNO').val()) > 0) {
        fd.append('CYEAR2', $('#CYEAR2').val());
        fd.append('NRUNNO', $('#NRUNNO').val());
    }

    $('#form-is-mo')
        .find('input[data-map], textarea[data-map], select[data-map]')
        .each(function () {
            const map = $(this).data('map');
            if (!map || map === 'STATUS') return;
            const val = $(this).val();
            if (val !== undefined && val !== null && String(val).trim() !== '') {
                fd.append(map, String(val).trim());
            }
        });

    try {
        const user = await displayEmpInfo(requestor);
        if (user) {
            const org =
                user.SSECCODE && user.SSECCODE !== '00'
                    ? user.SSECCODE
                    : user.SDEPCODE && user.SDEPCODE !== '00'
                      ? user.SDEPCODE
                      : user.SDIVCODE || '';
            if (org) fd.append('REQ_ORG', org);
        }
    } catch {
        // Ignore if emp cache unavailable
    }

    fd.append('REQ_PIC', requestor);
    fd.append('REQ_DATE', dayjs().format('YYYY-MM-DD'));

    $('.attachments').each(function () {
        if (this.files && this.files.length > 0) {
            for (const file of this.files) {
                fd.append('files[]', file);
            }
        }
    });

    for (const fileId of deletedFileIds) {
        fd.append('DELETE_FILES[]', fileId);
    }

    return fd;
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
        const fd = await buildFormData(true);
        const isEdit = $('#MODE').val() == '2' || intVal($('#NRUNNO').val()) > 0;
        const saved = isEdit ? await updateFormIsMo(fd) : await createFormIsMo(fd);
        deletedFileIds.clear();
        resetFileInputs();
        await showMessage('บันทึกแบบร่างเรียบร้อยแล้ว', 'success');
        redirectAfterSave(saved, { mode: '2' });
    } catch (error) {
        await showMessage(error?.message || 'ไม่สามารถบันทึกแบบร่างได้', 'error');
    }
}

async function handleSubmitForm() {
    if (!(await verifyForm({ isDraft: false }))) return;
    try {
        const fd = await buildFormData(false);
        const isEdit = $('#MODE').val() == '2' || intVal($('#NRUNNO').val()) > 0;
        const saved = isEdit ? await updateFormIsMo(fd) : await createFormIsMo(fd);
        deletedFileIds.clear();
        resetFileInputs();
        await showMessage('ส่งแบบฟอร์มแจ้งซ่อม/คำขอเรียบร้อยแล้ว', 'success');
        redirectAfterSave(saved);
    } catch (error) {
        await showMessage(error?.message || 'ไม่สามารถส่งแบบฟอร์มได้', 'error');
    }
}

export function initIsMoCreateForm() {
    $(document).ready(async function () {
        const mode = $('#MODE').val();
        const nrunno = intVal($('#NRUNNO').val());

        await formHeader({
            CST: '0',
            formmst: DEFAULT_FORM_MST,
        });
        await formHeaderInfo(
            {
                VREQNO: $('#EMPNO').val(),
                VINPUTER: $('#EMPNO').val(),
            },
            { editableReq: true },
        );

        await setDatePicker({
            element: '#expected-date',
            altInput: true,
            allowInput: true,
            altFormat: 'Y-m-d',
            dateFormat: 'Y-m-d',
            minDate: dayjs().format('YYYY-MM-DD'),
        });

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
            await initComputerSelect();
        }
    });
}
