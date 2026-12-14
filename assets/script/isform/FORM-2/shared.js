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
            const checked = selectedSet.has(pos.code) ? ' checked' : '';
            const disabled = readonly ? ' disabled' : '';
            const cursorCls = readonly ? 'cursor-default' : 'cursor-pointer hover:bg-white';
            return `<label class="flex items-center gap-2 border border-gray-200 bg-white/70 px-3 py-2 ${cursorCls}" title="${escapeHtml(`${pos.code} - ${pos.name}`)}">
                <input type="checkbox" class="checkbox checkbox-sm checkbox-primary f2-pos-chk"
                    value="${escapeHtml(pos.code)}" data-pos-name="${escapeHtml(pos.name)}"${checked}${disabled} />
                <span class="text-sm text-gray-800">${escapeHtml(pos.name)}</span>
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
