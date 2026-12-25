import { fetchUtils, fetchMsgErr } from '@amec/webasset/api/fetch-utils';
import { downloadOrOpenFile } from '@amec/webasset/api/file';
import { displayEmpInfo } from '@amec/webasset/indexDB';
import { formatDate } from '@amec/webasset/dayjs';
import { showConfirm, showMessage } from '@amec/webasset/utils';
import { doaction, getMode } from '@amec/webasset/api/webform';
import { redirectWebflow } from '@amec/webasset/form';
import {
    formHeader,
    formHeaderInfo,
    formFlowApproval,
    formApprovalBtn,
} from '../service';

const API_BASE = process.env.APP_API || '';

export function escapeHtml(value) {
    return $('<div>')
        .text(value ?? '')
        .html();
}

export function formatTextWithBr(value) {
    const str = String(value ?? '').trim();
    return str ? escapeHtml(str).replace(/\n/g, '<br>') : '-';
}

export function formatDisplayDate(value, fallback = '-') {
    if (!value) return fallback;
    const formatted = formatDate(value, 'YYYY-MM-DD');
    return formatted || String(value);
}

export function getGateFormKeys() {
    return {
        NFRMNO: Number($('#NFRMNO').val() || 0),
        VORGNO: String($('#VORGNO').val() ?? '').trim(),
        CYEAR: String($('#CYEAR').val() ?? '').trim(),
        CYEAR2: String($('#CYEAR2').val() ?? '').trim(),
        NRUNNO: Number($('#NRUNNO').val() || 0),
    };
}

export function getGateQueryPayload() {
    return {
        ...getGateFormKeys(),
        EMPNO: String($('#EMPNO').val() ?? '').trim(),
    };
}

export function normalizeGateRecord(res) {
    if (!res) return null;
    if (Array.isArray(res)) return res[0] || null;
    if (Array.isArray(res?.data)) return res.data[0] || null;
    if (res?.data && typeof res.data === 'object') return res.data;
    return typeof res === 'object' ? res : null;
}

export function parseJsonArray(val) {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string') {
        const trimmed = val.trim();
        if (!trimmed) return [];
        try {
            const parsed = JSON.parse(trimmed);
            if (Array.isArray(parsed)) return parsed;
        } catch {
            // Fall back to comma-separated list
            return trimmed
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
        }
    }
    return [];
}

export async function searchGateForm(endpointPath, payload) {
    const res = await fetchUtils({
        url: `${API_BASE}${endpointPath}`,
        method: 'POST',
        data: payload,
    });
    return normalizeGateRecord(res);
}

export async function renderGateHeader(row, defaultMaster) {
    const keys = getGateFormKeys();
    const formObj = row?.form
        ? {
              ...keys,
              ...row.form,
              formmst: row.form.formmst || defaultMaster,
          }
        : {
              ...keys,
              CST: row?.CST ?? row?.STATUS ?? '1',
              VREQNO: row?.REQBY ?? row?.VREQNO ?? '',
              VINPUTER: row?.INPUTBY ?? row?.INPUT_BY ?? row?.VINPUTER ?? '',
              VREMARK: row?.REMARK ?? '',
              formmst: defaultMaster,
          };

    await formHeader(formObj);
    await formHeaderInfo(formObj);
    return formObj;
}

export async function renderEmployeeBadge(selector, empno, fallbackUser = null) {
    const code = String(empno ?? '').trim();
    if (!code) {
        $(selector).text('-');
        return null;
    }
    const renderUser = (user) => {
        const org = [user.SDIV, user.SDEPT, user.SSEC]
            .filter(Boolean)
            .join(' / ');
        $(selector).html(
            `<div class="font-semibold text-gray-800">${escapeHtml(user.SNAME || code)} <span class="font-mono text-gray-500">(${escapeHtml(user.SEMPNO || code)})</span></div>` +
                (org
                    ? `<div class="text-xs text-gray-500 mt-0.5">${escapeHtml(org)}</div>`
                    : ''),
        );
        return user;
    };
    try {
        const user = await displayEmpInfo(code);
        if (user) return renderUser(user);
    } catch {
        // Fallback to API-provided user info or raw empno
    }
    if (fallbackUser && (fallbackUser.SNAME || fallbackUser.SEMPNO)) {
        return renderUser(fallbackUser);
    }
    $(selector).text(code);
    return null;
}

export async function renderEmployeeList(selector, empnos = []) {
    const entries = parseJsonArray(empnos)
        .map((v) => {
            if (typeof v === 'object' && v !== null) {
                const code = String(
                    v.TESTER_EMPNO ||
                        v.SEMPNO ||
                        v.EMPNO ||
                        v.empno ||
                        v.testerInfo?.SEMPNO ||
                        '',
                ).trim();
                return { code, fallbackUser: v.testerInfo || null };
            }
            return { code: String(v || '').trim(), fallbackUser: null };
        })
        .filter((e) => Boolean(e.code));

    if (entries.length === 0) {
        $(selector).html('<span class="text-gray-400">-</span>');
        return [];
    }

    const renderChip = (user, code) => {
        const org = [user.SDIV, user.SDEPT].filter(Boolean).join(' / ');
        return `<div class="inline-flex items-center gap-2 bg-white border border-gray-300 px-3 py-1.5 rounded">
            <span class="font-semibold text-sm text-gray-800">${escapeHtml(user.SNAME || code)}</span>
            <span class="badge badge-sm badge-ghost font-mono">${escapeHtml(user.SEMPNO || code)}</span>
            ${org ? `<span class="text-xs text-gray-500">${escapeHtml(org)}</span>` : ''}
        </div>`;
    };

    const items = await Promise.all(
        entries.map(async ({ code, fallbackUser }) => {
            try {
                const user = await displayEmpInfo(code);
                if (user) return renderChip(user, code);
            } catch {
                // Fallback to API-provided user info or code only
            }
            if (fallbackUser && (fallbackUser.SNAME || fallbackUser.SEMPNO)) {
                return renderChip(fallbackUser, code);
            }
            return `<span class="badge badge-sm badge-outline font-mono">${escapeHtml(code)}</span>`;
        }),
    );

    $(selector).html(`<div class="flex flex-wrap gap-2">${items.join('')}</div>`);
    return entries.map((e) => e.code);
}

export function renderGateReference(row, empNo = '') {
    const form1 = row?.form1 || {};
    const devAssign = row?.developerAssign || {};

    const refNfrmno = row?.REF_NFRMNO ?? form1?.NFRMNO ?? '';
    const refVorgno = row?.REF_VORGNO ?? form1?.VORGNO ?? '';
    const refCyear = row?.REF_CYEAR ?? form1?.CYEAR ?? '';
    const refCyear2 = row?.REF_CYEAR2 ?? form1?.CYEAR2 ?? '';
    const refNrunno = row?.REF_NRUNNO ?? form1?.NRUNNO ?? '';

    const vaname = form1?.form?.formmst?.VANAME || 'IS-DEV';
    const form1No =
        row?.REF_FORMNO ||
        (refNrunno
            ? `${vaname}-${refCyear2 || ''}-${String(refNrunno).padStart(6, '0')}`
            : '-');

    $('#gate-ref-form1-no').text(form1No);
    $('#gate-ref-system').text(
        row?.SYSTEMNAME || form1?.SYSTEMNAME || '-',
    );
    $('#gate-ref-title').text(form1?.TITLE || row?.PROJECT_TITLE || '-');

    const devPic = String(row?.DEV_PIC || row?.DEVELOPER || '').trim();
    const devSeq = row?.DEV_SEQ ?? devAssign?.DEV_SEQ ?? '';
    if ($('#gate-ref-dev').length) {
        renderEmployeeBadge('#gate-ref-dev', devPic, row?.devInfo || null);
    }
    if ($('#gate-ref-dev-seq').length) {
        $('#gate-ref-dev-seq').text(devSeq !== '' ? `#${devSeq}` : '-');
    }

    const empParam = empNo ? `&empno=${encodeURIComponent(empNo)}` : '';

    if (refNfrmno && refNrunno) {
        const base =
            form1?.form?.formmst?.VFORMPAGE ||
            `${window.location.origin}/form/isform/FORM-1/form/main`;
        const sep = base.includes('?') ? '&' : '?';
        const url = `${base}${sep}no=${encodeURIComponent(refNfrmno)}&orgNo=${encodeURIComponent(refVorgno)}&y=${encodeURIComponent(refCyear)}&y2=${encodeURIComponent(refCyear2)}&runNo=${encodeURIComponent(refNrunno)}${empParam}`;
        $('#gate-ref-form1-link').attr('href', url).removeClass('hidden');
    }

    const f3Nfrmno = row?.F3_NFRMNO ?? row?.form3?.NFRMNO ?? '';
    const f3Vorgno = row?.F3_VORGNO ?? row?.form3?.VORGNO ?? '';
    const f3Cyear = row?.F3_CYEAR ?? row?.form3?.CYEAR ?? '';
    const f3Cyear2 = row?.F3_CYEAR2 ?? row?.form3?.CYEAR2 ?? '';
    const f3Nrunno = row?.F3_NRUNNO ?? row?.form3?.NRUNNO ?? '';

    if (f3Nfrmno && f3Nrunno) {
        const f3Base =
            row?.form3?.form?.formmst?.VFORMPAGE ||
            `${window.location.origin}/form/isform/FORM-3/form/main`;
        const sep = f3Base.includes('?') ? '&' : '?';
        const f3Url = `${f3Base}${sep}no=${encodeURIComponent(f3Nfrmno)}&orgNo=${encodeURIComponent(f3Vorgno)}&y=${encodeURIComponent(f3Cyear)}&y2=${encodeURIComponent(f3Cyear2)}&runNo=${encodeURIComponent(f3Nrunno)}${empParam}`;
        const f3No = `IS-FORM3-${f3Cyear2 || ''}-${String(f3Nrunno).padStart(6, '0')}`;
        $('#gate-ref-form3-label').text(f3No);
        $('#gate-ref-form3-link').attr('href', f3Url).removeClass('hidden');
    }
}

export function renderGateAttachments(selector, files = []) {
    const list = Array.isArray(files) ? files : [];
    const $container = $(selector);
    if (list.length === 0) {
        $container.html(
            '<div class="text-sm text-gray-400">ไม่มีเอกสารแนบ</div>',
        );
        return;
    }

    const html = list
        .map((f) => {
            const name =
                f?.FILE_ONAME ||
                f?.FILE_NAME ||
                f?.FILENAME ||
                f?.ORIGINAL_NAME ||
                f?.FILE_FNAME ||
                f?.name ||
                'Attachment';
            const rawTag = String(
                f?.CATEGORY || f?.FIELD_NAME || f?.FILE_TYPE || '',
            ).trim();
            const tag = rawTag && !/^\d+$/.test(rawTag) ? rawTag : '';
            const baseDir = String(f?.FILE_PATH || '').trim();
            const storedName = String(f?.FILE_FNAME || '').trim();
            const url = String(f?.FILE_URL || f?.URL || f?.url || '').trim();
            const size = f?.FILE_SIZE
                ? ` (${(Number(f.FILE_SIZE) / 1024).toFixed(1)} KB)`
                : '';

            const useApiDownload = Boolean(baseDir && storedName);
            const dataAttrs = useApiDownload
                ? `data-base-dir="${escapeHtml(baseDir)}" data-stored-name="${escapeHtml(storedName)}" data-original-name="${escapeHtml(name)}"`
                : '';

            const nameEl = useApiDownload
                ? `<a href="#" ${dataAttrs} class="link link-primary font-medium truncate gate-download-file">${escapeHtml(name)}</a>`
                : url && url !== '#'
                  ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="link link-primary font-medium truncate">${escapeHtml(name)}</a>`
                  : `<span class="font-medium text-gray-800 truncate">${escapeHtml(name)}</span>`;

            const actionEl = useApiDownload
                ? `<button type="button" ${dataAttrs} class="btn btn-sm btn-ghost text-primary print:hidden gate-download-file">
                        <i class="fi fi-rr-download"></i> Download
                   </button>`
                : url && url !== '#'
                  ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-ghost text-primary print:hidden">
                        <i class="fi fi-rr-download"></i> Open
                     </a>`
                  : '';

            return `<li class="flex flex-wrap items-center justify-between gap-2 bg-white border border-gray-300 px-3 py-2">
                <div class="flex items-center gap-2 min-w-0">
                    <i class="fi fi-rr-clip text-gray-500 shrink-0"></i>
                    ${tag ? `<span class="badge badge-sm badge-neutral font-mono">${escapeHtml(tag)}</span>` : ''}
                    ${nameEl}
                    <span class="text-xs text-gray-400">${escapeHtml(size)}</span>
                </div>
                ${actionEl}
            </li>`;
        })
        .join('');

    $container.html(`<ul class="flex flex-col gap-2">${html}</ul>`);

    $(document)
        .off('click.gateDownloadFile', '.gate-download-file')
        .on('click.gateDownloadFile', '.gate-download-file', async function (e) {
            e.preventDefault();
            const baseDir = $(this).attr('data-base-dir');
            const storedName = $(this).attr('data-stored-name');
            const originalName = $(this).attr('data-original-name') || storedName;
            if (!baseDir || !storedName) return;

            try {
                await downloadOrOpenFile({
                    baseDir,
                    storedName,
                    originalName,
                    mode: 'download',
                });
            } catch (err) {
                console.error('Error downloading gate attachment:', err);
                await showMessage(
                    fetchMsgErr(err) || 'ไม่สามารถดาวน์โหลดไฟล์แนบได้',
                    'error',
                );
            }
        });
}

export function renderRefChips(selector, refs = [], emptyText = 'ไม่มีรายการอ้างอิง') {
    const list = parseJsonArray(refs);
    if (list.length === 0) {
        $(selector).html(
            `<span class="text-sm text-gray-400">${escapeHtml(emptyText)}</span>`,
        );
        return;
    }

    const html = list
        .map((item) => {
            const label =
                typeof item === 'object' && item !== null
                    ? item.FORMNO || item.formNo || item.label || JSON.stringify(item)
                    : String(item);
            return `<span class="badge badge-sm badge-outline badge-primary font-mono">${escapeHtml(label)}</span>`;
        })
        .join('');
    $(selector).html(`<div class="flex flex-wrap gap-2">${html}</div>`);
}

export async function isCurrentUserApprover(formObj, empNo) {
    const emp = String(empNo ?? '').trim();
    if (!emp) return false;

    const flowList = Array.isArray(formObj?.flow) ? formObj.flow : [];
    const isActiveApprover = flowList.some(
        (c) =>
            String(c.CSTEPST) === '3' &&
            (String(c.VAPVNO || '').trim() === emp ||
                String(c.VREPNO || '').trim() === emp),
    );
    if (String(formObj?.CST) === '1' && isActiveApprover) {
        return true;
    }

    // Fallback check via Webflow getMode API when flow array is not embedded
    if (flowList.length === 0) {
        try {
            const keys = getGateFormKeys();
            const mode = await getMode(
                keys.NFRMNO,
                keys.VORGNO,
                keys.CYEAR,
                keys.CYEAR2,
                keys.NRUNNO,
                emp,
            );
            return mode == 2 || mode?.mode == 2 || String(mode) === '2';
        } catch {
            return false;
        }
    }

    return false;
}

export async function setupGateApproval({
    formObj,
    empNo,
    formLabel,
    beforeAction = null,
    allowReturn = true,
}) {
    const handleAction = async ({ action, remark }) => {
        if ((action === 'reject' || action === 'return') && !remark) {
            $('#form-remark').addClass('border-error').focus();
            await showMessage(
                'กรุณาระบุเหตุผลหรือรายละเอียดการแก้ไขในช่อง Remark ก่อนดำเนินการ',
                'warning',
            );
            return;
        }
        $('#form-remark').removeClass('border-error');

        if (typeof beforeAction === 'function') {
            const ok = await beforeAction({ action, remark });
            if (ok === false) return;
        }

        const confirmTextMap = {
            approve: `ยืนยันการอนุมัติเอกสาร ${formLabel}?`,
            reject: `ยืนยันการไม่อนุมัติ (Reject) เอกสาร ${formLabel}?`,
            return: `ยืนยันการส่งกลับแก้ไข (Return) เอกสาร ${formLabel}?`,
        };
        const confirmed = await showConfirm(
            confirmTextMap[action] || `ยืนยันการดำเนินการ (${action})?`,
        );
        if (!confirmed) return;

        try {
            const res = await doaction({
                ...getGateQueryPayload(),
                ACTION: action,
                REMARK: remark,
            });
            if (res && res.status) {
                await showMessage('ดำเนินการเรียบร้อยแล้ว', 'success');
                redirectWebflow();
            } else {
                await showMessage(
                    res?.message || 'ไม่สามารถดำเนินการอนุมัติได้',
                    'error',
                );
            }
        } catch (err) {
            console.error('Gate approval action error:', err);
            await showMessage(
                fetchMsgErr(err) ||
                    'เกิดข้อผิดพลาดในการดำเนินการ กรุณาลองใหม่อีกครั้ง',
                'error',
            );
        }
    };

    await formApprovalBtn(formObj || null, {
        approve: true,
        reject: true,
        return: allowReturn,
        remark: true,
        print: true,
        empno: empNo,
        onApprove: handleAction,
        onReject: handleAction,
        onReturn: handleAction,
    });

    if (Array.isArray(formObj?.flow) && formObj.flow.length > 0) {
        $('#form-flow-wrap').removeClass('hidden');
        await formFlowApproval(formObj);
    }
}

export function showGateLoadError(message) {
    $('#gate-load-error')
        .removeClass('hidden')
        .find('.gate-load-error-msg')
        .text(message || 'ไม่พบข้อมูลเอกสาร หรือไม่สามารถเชื่อมต่อระบบได้');
}
