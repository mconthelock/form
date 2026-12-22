import dayjs from 'dayjs';
import { intVal } from '@amec/webasset/utils';
import { formHeader, formHeaderInfo, getPositions } from '../../service';

const PERMISSION_POS_PREFIX_RE =
    /^\[POSITIONS:\s*([^\]]*)\][^\r\n]*(?:\r?\n)?/;
let cachedPositions = null;

export const DEFAULT_FORM2_MST = {
    VANAME: 'IS-FORM2',
    VNAME: 'Specification Confirmation',
    VDESC: 'แบบฟอร์มสรุปและยืนยันรายละเอียดความต้องการ (Spec Confirmation อ้างอิง FORM-1)',
};

export function escapeHtml(value) {
    return $('<div>')
        .text(value ?? '')
        .html();
}

export function formatDateTime(value) {
    if (!value) return '-';
    const d = dayjs(value);
    return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : String(value);
}

export function getForm2Keys() {
    return {
        NFRMNO: Number($('#NFRMNO').val() || 0),
        VORGNO: String($('#VORGNO').val() ?? '').trim(),
        CYEAR: String($('#CYEAR').val() ?? '').trim(),
        CYEAR2: String($('#CYEAR2').val() ?? '').trim(),
        NRUNNO: Number($('#NRUNNO').val() || 0),
    };
}

export function setButtonLoading($btn, loading) {
    $btn.prop('disabled', loading);
    $btn.find('.loading').toggleClass('hidden', !loading);
}

export function setFeedback(selector, message, type = 'info') {
    const $el = $(selector);
    if (!message) {
        $el.addClass('hidden').text('');
        return;
    }
    const clsMap = {
        info: 'alert alert-info',
        success: 'alert alert-success',
        error: 'alert alert-error',
        warning: 'alert alert-warning',
    };
    $el.attr('class', `text-sm px-3 py-2 ${clsMap[type] || clsMap.info}`).text(
        message,
    );
}

export async function renderForm2Header(row) {
    const formObj = row?.form
        ? {
              ...row.form,
              formmst: row.form.formmst || DEFAULT_FORM2_MST,
          }
        : {
              ...getForm2Keys(),
              formmst: DEFAULT_FORM2_MST,
          };

    await formHeader(formObj);
    await formHeaderInfo(formObj);
}

export function renderReferenceForm1(row, empNo = '') {
    const form1 = row?.form1 || {};
    const vaname = form1?.form?.formmst?.VANAME || 'IS-FORM1';
    const refRun = String(row?.REF_NRUNNO ?? '').padStart(6, '0');
    const form1No = row?.REF_NRUNNO
        ? `${vaname}-${row.REF_CYEAR2 || ''}-${refRun}`
        : '-';

    $('#f2-ref-form1-no').text(form1No);
    $('#f2-ref-system').text(form1.SYSTEMNAME || '-');
    $('#f2-ref-title').text(form1.TITLE || '-');

    const devs = Array.isArray(form1.developers) ? form1.developers : [];
    if (devs.length === 0) {
        $('#f2-ref-developers').text('ยังไม่มีการกำหนดผู้รับผิดชอบ');
    } else {
        const html = devs
            .map((d) => {
                const code = String(d.DEV_PIC ?? '').trim();
                const name = d.info?.SNAME ? `${code} - ${d.info.SNAME}` : code;
                return `<span class="badge badge-sm badge-outline gap-1 px-2 py-2.5">${escapeHtml(name)}</span>`;
            })
            .join('');
        $('#f2-ref-developers').html(html);
    }

    if (row?.REF_NFRMNO && row?.REF_NRUNNO) {
        const base =
            form1?.form?.formmst?.VFORMPAGE ||
            `${window.location.origin}/form/isform/FORM-1/form/main`;
        const sep = base.includes('?') ? '&' : '?';
        const empParam = empNo ? `&empno=${encodeURIComponent(empNo)}` : '';
        const url = `${base}${sep}no=${encodeURIComponent(row.REF_NFRMNO)}&orgNo=${encodeURIComponent(row.REF_VORGNO)}&y=${encodeURIComponent(row.REF_CYEAR)}&y2=${encodeURIComponent(row.REF_CYEAR2)}&runNo=${encodeURIComponent(row.REF_NRUNNO)}${empParam}`;
        $('#f2-ref-form1-link').attr('href', url).removeClass('hidden');
    }
}

export function updateChecklistProgress() {
    const $checks = $('.f2-readiness-chk');
    $checks.each(function () {
        const checked = $(this).is(':checked');
        $(this)
            .siblings('.f2-readiness-icon')
            .attr(
                'class',
                checked
                    ? 'fi fi-rr-checkbox text-xl text-success f2-readiness-icon leading-none'
                    : 'fi fi-rr-square text-xl text-gray-400 f2-readiness-icon leading-none',
            );
    });

    const total = $checks.length;
    const checked = $checks.filter(':checked').length;
    const $badge = $('#f2-checklist-progress');
    $badge.text(`${checked} / ${total}`);
    $badge.attr(
        'class',
        `badge badge-sm font-mono ${checked === total && total > 0 ? 'badge-success' : 'badge-warning'}`,
    );
}

export function renderAttachments(files = [], { editable = false, onDelete } = {}) {
    const $list = $('#f2-attachment-list');
    if (!Array.isArray(files) || files.length === 0) {
        $list.html('<span class="text-gray-400">ยังไม่มีไฟล์แนบ</span>');
        return;
    }

    const html = files
        .map((f) => {
            const name = f.FILE_ONAME || f.FILE_NAME || `File #${f.FILE_ID}`;
            const delBtn = editable
                ? `<button type="button" class="btn btn-sm btn-ghost text-error btn-del-f2-file px-1" data-file-id="${escapeHtml(f.FILE_ID)}" title="ลบไฟล์">
                    <i class="fi fi-rr-cross-small"></i>
                   </button>`
                : '';
            return `<div class="flex items-center gap-2 bg-gray-100 border border-gray-300 px-3 py-1.5 text-sm">
                <i class="fi fi-rr-clip text-gray-600"></i>
                <span class="text-gray-800">${escapeHtml(name)}</span>
                ${delBtn}
            </div>`;
        })
        .join('');
    $list.html(html);

    if (editable && typeof onDelete === 'function') {
        $list
            .off('click.f2DelFile', '.btn-del-f2-file')
            .on('click.f2DelFile', '.btn-del-f2-file', function () {
                const id = Number($(this).data('file-id'));
                if (Number.isFinite(id)) onDelete(id);
            });
    }
}

export async function loadPositionOptions() {
    if (cachedPositions) return cachedPositions;
    try {
        const res = await getPositions();
        const rawList = Array.isArray(res)
            ? res
            : Array.isArray(res?.data)
              ? res.data
              : [];
        const seen = new Set();
        const normalized = [];

        for (const item of rawList) {
            const code = String(item?.SPOSCODE ?? '').trim();
            if (!code || seen.has(code)) continue;
            seen.add(code);
            const name = String(
                item?.SPOSITION || item?.SPOSNAME || code,
            ).trim();
            normalized.push({ code, name });
        }

        normalized.sort((a, b) => {
            const diff = intVal(a.code) - intVal(b.code);
            return diff !== 0 ? diff : a.code.localeCompare(b.code);
        });
        cachedPositions = normalized;
        return cachedPositions;
    } catch (err) {
        console.warn('Unable to load positions:', err);
        return [];
    }
}

export function parsePermissionSpec(raw) {
    const text = String(raw ?? '');
    const match = text.match(PERMISSION_POS_PREFIX_RE);
    if (!match) {
        return {
            positionCodes: [],
            note: text.trim(),
        };
    }

    const positionCodes = match[1]
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
    const note = text.slice(match[0].length).trim();
    return { positionCodes, note };
}

export function serializePermissionSpec(
    positions = [],
    selectedCodes = [],
    note = '',
) {
    const cleanCodes = Array.from(
        new Set(selectedCodes.map((c) => String(c ?? '').trim()).filter(Boolean)),
    );
    const cleanNote = String(note ?? '').trim();

    if (cleanCodes.length === 0) return cleanNote;

    const posMap = new Map(positions.map((p) => [String(p.code), p.name]));
    const names = cleanCodes.map((code) => posMap.get(code) || code);
    const header = `[POSITIONS: ${cleanCodes.join(',')}] ตำแหน่งที่เข้าใช้งานได้: ${names.join(', ')}`;
    return cleanNote ? `${header}\n${cleanNote}` : header;
}

export function getSelectedPositionCodes() {
    const codes = [];
    $('.f2-pos-chk:checked').each(function () {
        const val = String($(this).val() ?? '').trim();
        if (val) codes.push(val);
    });
    return codes;
}

export function updatePositionCount() {
    const total = $('.f2-pos-chk').length;
    const checked = $('.f2-pos-chk:checked').length;
    const $badge = $('#f2-permission-pos-count');
    $badge.text(`${checked} / ${total} ตำแหน่ง`);
    $badge.attr(
        'class',
        `badge badge-sm font-mono ${checked > 0 ? 'badge-primary' : 'badge-ghost'}`,
    );

    $('#btn-f2-pos-select-all').prop('disabled', total === 0 || checked === total);
    $('#btn-f2-pos-unselect-all').prop('disabled', checked === 0);
}

export function renderPermissionPositions(
    positions = [],
    { selectedCodes = [], readonly = false } = {},
) {
    const $container = $('#f2-permission-positions');
    if ($container.length === 0) return;

    const selectedSet = new Set(selectedCodes.map((c) => String(c).trim()));

    if (!Array.isArray(positions) || positions.length === 0) {
        if (selectedSet.size > 0) {
            const badges = Array.from(selectedSet)
                .map(
                    (code) =>
                        `<span class="badge badge-sm badge-outline px-2 py-2.5">${escapeHtml(code)}</span>`,
                )
                .join('');
            $container.html(
                `<div class="col-span-full flex flex-wrap gap-2">${badges}</div>`,
            );
        } else {
            $container.html(
                '<span class="col-span-full text-gray-400">ไม่พบข้อมูลตำแหน่ง</span>',
            );
        }
        updatePositionCount();
        return;
    }

    const html = positions
        .map((pos) => {
            const isChecked = selectedSet.has(pos.code);
            const checked = isChecked ? ' checked' : '';
            const disabled = readonly ? ' disabled' : '';
            const cursorCls = readonly ? 'cursor-default' : 'cursor-pointer hover:bg-white';
            const boxCls =
                readonly && isChecked
                    ? 'border-primary/50 bg-primary/5'
                    : 'border-gray-200 bg-white/70';
            const textCls =
                readonly && isChecked
                    ? 'font-semibold text-gray-900'
                    : readonly
                      ? 'text-gray-500'
                      : 'text-gray-800';
            return `<label class="flex items-center gap-2 border px-3 py-2 ${boxCls} ${cursorCls}" title="${escapeHtml(`${pos.code} - ${pos.name}`)}">
                <input type="checkbox" class="checkbox checkbox-sm checkbox-primary disabled:opacity-100 f2-pos-chk"
                    value="${escapeHtml(pos.code)}" data-pos-name="${escapeHtml(pos.name)}"${checked}${disabled} />
                <span class="text-sm ${textCls}">${escapeHtml(pos.name)}</span>
            </label>`;
        })
        .join('');

    $container.html(html);

    if (!readonly) {
        $container
            .off('change.f2Pos', '.f2-pos-chk')
            .on('change.f2Pos', '.f2-pos-chk', () => {
                updatePositionCount();
                $container.trigger('f2:positions-changed');
            });

        $('#btn-f2-pos-select-all')
            .off('click.f2Pos')
            .on('click.f2Pos', () => {
                $('.f2-pos-chk').prop('checked', true);
                updatePositionCount();
                $container.trigger('f2:positions-changed');
            });

        $('#btn-f2-pos-unselect-all')
            .off('click.f2Pos')
            .on('click.f2Pos', () => {
                $('.f2-pos-chk').prop('checked', false);
                updatePositionCount();
                $container.trigger('f2:positions-changed');
            });
    }

    updatePositionCount();
}

const PLACEHOLDER_TEXT_RE = /^(?:n\/?a|none|null|nil|ไม่มี|-+|\.+|_+|\/+)$/i;

export function hasMeaningfulText(value, minChars = 3) {
    const trimmed = String(value ?? '').trim();
    if (!trimmed || PLACEHOLDER_TEXT_RE.test(trimmed)) return false;
    const meaningful = trimmed.replace(/[^\p{L}\p{M}\p{N}]/gu, '');
    return meaningful.length >= minChars;
}

function hasFieldText(selector) {
    return hasMeaningfulText($(selector).val());
}

export function syncReadinessChecklist({ existingFiles = [] } = {}) {
    const fileInput = $('#f2-file-input')[0];
    const hasAttachments =
        existingFiles.length > 0 || (fileInput?.files?.length ?? 0) > 0;
    const hasPermission =
        getSelectedPositionCodes().length > 0 ||
        hasFieldText('#f2-permission-spec');

    const states = {
        CHK_SCOPE: hasFieldText('#f2-scope-in'),
        CHK_MOCKUP: hasFieldText('#f2-output-spec') || hasAttachments,
        CHK_LOGIC: hasFieldText('#f2-process-spec') && hasPermission,
        CHK_DATA_SOURCE: hasFieldText('#f2-input-spec'),
        CHK_ACCEPTANCE: hasFieldText('#f2-acceptance'),
    };

    $('.f2-readiness-chk').each(function () {
        const key = $(this).data('chk-key');
        if (key in states) {
            $(this).prop('checked', Boolean(states[key]));
        }
    });
    updateChecklistProgress();
}

export function bindChecklistAutoSync(onSync) {
    const textFields =
        '#f2-scope-in, #f2-scope-out, #f2-input-spec, #f2-process-spec, #f2-output-spec, #f2-permission-spec, #f2-acceptance';

    $(textFields).off('input.f2AutoChk').on('input.f2AutoChk', onSync);
    $('#f2-file-input').off('change.f2AutoChk').on('change.f2AutoChk', onSync);
    $('#f2-permission-positions')
        .off('f2:positions-changed.f2AutoChk')
        .on('f2:positions-changed.f2AutoChk', onSync);
}

export function validateForm2Spec({ existingFiles = [] } = {}) {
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

    syncReadinessChecklist({ existingFiles });
    const unchecked = $('.f2-readiness-chk:not(:checked)').length;
    if (unchecked > 0) {
        return 'กรุณากรอกข้อมูลให้ครบตาม Definition of Ready Checklist ทั้ง 5 ข้อ (รวมถึงสิทธิ์การใช้งาน) ก่อนส่งยืนยัน Spec';
    }
    return '';
}

export function buildForm2UpdateFormData({
    empNo,
    isDraft = false,
    positionOptions = [],
    deletedFileIds = [],
    remark = undefined,
} = {}) {
    const keys = getForm2Keys();
    const fd = new FormData();

    Object.entries(keys).forEach(([k, v]) => fd.append(k, String(v)));
    fd.append('EMPNO', String(empNo ?? '').trim());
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
    fd.append(
        'ACCEPTANCE_CRITERIA',
        String($('#f2-acceptance').val() ?? '').trim(),
    );

    const remarkValue =
        remark !== undefined ? remark : $('#f2-remark-input').val();
    if (remarkValue !== undefined) {
        fd.append('REMARK', String(remarkValue ?? '').trim());
    }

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

    return fd;
}
