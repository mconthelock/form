import '@flaticon/flaticon-uicons/css/all/all.css';
import { showConfirm, showMessage } from '@amec/webasset/utils';
import { formFlowApproval, formApprovalBtn } from '../../service';
import {
    searchForm2,
    updateForm2,
    confirmSpecForm2,
    getForm3ByForm1,
} from './data.js';
import {
    bindChecklistAutoSync,
    buildForm2UpdateFormData,
    escapeHtml,
    formatDateTime,
    getForm2Keys,
    loadPositionOptions,
    parsePermissionSpec,
    renderForm2Header,
    renderPermissionPositions,
    renderReferenceForm1,
    renderAttachments,
    setFeedback,
    syncReadinessChecklist,
    updateChecklistProgress,
    validateForm2Spec,
} from './shared.js';

let currentRow = null;
let positionOptions = [];
let existingFiles = [];
let deletedFileIds = [];

const SPEC_FIELD_CONFIGS = [
    {
        viewId: 'f2-scope-in-view',
        inputId: 'f2-scope-in',
        key: 'SCOPE_IN',
        rows: 5,
    },
    {
        viewId: 'f2-scope-out-view',
        inputId: 'f2-scope-out',
        key: 'SCOPE_OUT',
        rows: 5,
    },
    {
        viewId: 'f2-input-spec-view',
        inputId: 'f2-input-spec',
        key: 'INPUT_SPEC',
        rows: 3,
    },
    {
        viewId: 'f2-process-spec-view',
        inputId: 'f2-process-spec',
        key: 'PROCESS_SPEC',
        rows: 4,
    },
    {
        viewId: 'f2-output-spec-view',
        inputId: 'f2-output-spec',
        key: 'OUTPUT_SPEC',
        rows: 3,
    },
    {
        viewId: 'f2-permission-spec-view',
        inputId: 'f2-permission-spec',
        key: 'PERMISSION_NOTE',
        rows: 3,
        minHeightCls: 'min-h-16',
    },
    {
        viewId: 'f2-acceptance-view',
        inputId: 'f2-acceptance',
        key: 'ACCEPTANCE_CRITERIA',
        rows: 5,
    },
];

function getActiveApprovalStep(form, empNo) {
    if (String(form?.CST ?? '').trim() !== '1' || !empNo) return null;
    const flowList = Array.isArray(form?.flow) ? form.flow : [];
    return (
        flowList.find(
            (step) =>
                String(step?.CSTEPST ?? '').trim() === '3' &&
                (String(step?.VAPVNO ?? '').trim() === empNo ||
                    String(step?.VREPNO ?? '').trim() === empNo),
        ) || null
    );
}

function isFormOwner(row, empNo) {
    if (!empNo) return false;
    const owners = [row?.form?.VREQNO, row?.form?.VINPUTER]
        .map((v) => String(v ?? '').trim())
        .filter(Boolean);
    return owners.includes(empNo);
}

function getApprovalContext(row, empNo) {
    const status = String(row?.STATUS ?? '').trim();
    const activeStep = getActiveApprovalStep(row?.form, empNo);
    const canApprove = Boolean(activeStep) && status !== '2' && status !== '3';
    const isOwner = isFormOwner(row, empNo);
    const canOwnerEdit = canApprove && isOwner;
    const isDraftStatus = status === '0';
    const reqPic = String(row?.form1?.REQ_PIC || row?.form?.VREQNO || '').trim();
    const userSigned = Boolean(row?.USER_SIGN_EMPNO);
    const extData = String(activeStep?.CEXTDATA ?? '').trim();
    const side =
        extData === '01'
            ? 'USER'
            : extData === '02'
              ? 'IS'
              : !userSigned && (!reqPic || empNo === reqPic)
                ? 'USER'
                : 'IS';

    return {
        activeStep,
        canApprove,
        isOwner,
        canOwnerEdit,
        isDraftStatus,
        side,
    };
}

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

function ensurePositionActionButtons(editable) {
    const $existingWrap = $('#f2-pos-actions-wrap');
    if (!editable) {
        $existingWrap.remove();
        return;
    }
    if ($('#btn-f2-pos-select-all').length > 0) return;

    const $headerRow = $('#f2-permission-pos-count').closest(
        '.flex.flex-wrap.items-center.justify-between',
    );
    if ($headerRow.length === 0) return;

    $headerRow.append(
        `<div id="f2-pos-actions-wrap" class="flex items-center gap-2">
            <button type="button" id="btn-f2-pos-select-all" class="btn btn-sm btn-outline">Select All</button>
            <button type="button" id="btn-f2-pos-unselect-all" class="btn btn-sm btn-ghost">Unselect All</button>
        </div>`,
    );
}

function ensureFileInput(editable) {
    const $existing = $('#f2-file-input');
    if (!editable) {
        $existing.remove();
        return;
    }
    if ($existing.length > 0) {
        $existing.val('');
        return;
    }
    $('#f2-attachment-list').before(
        '<input type="file" id="f2-file-input" multiple class="file-input file-input-bordered w-full max-w-lg bg-white text-sm" />',
    );
}

function populateSpecSection(row, { editable = false } = {}) {
    const { positionCodes, note } = parsePermissionSpec(row.PERMISSION_SPEC);
    const values = {
        ...row,
        PERMISSION_NOTE: note,
    };

    for (const cfg of SPEC_FIELD_CONFIGS) {
        const val = values[cfg.key] ?? '';
        const $viewEl = $(`#${cfg.viewId}`);
        const $inputEl = $(`#${cfg.inputId}`);

        if (editable) {
            if ($inputEl.length > 0) {
                $inputEl.val(val);
            } else if ($viewEl.length > 0) {
                const $textarea = $('<textarea>', {
                    id: cfg.inputId,
                    rows: cfg.rows,
                    class: 'textarea textarea-bordered w-full bg-white text-base',
                }).val(val);
                $viewEl.replaceWith($textarea);
            }
        } else {
            if ($viewEl.length > 0) {
                $viewEl.text(val || '-');
            } else if ($inputEl.length > 0) {
                const $div = $('<div>', {
                    id: cfg.viewId,
                    class: `bg-gray-50 border border-gray-300 px-3 py-2 ${cfg.minHeightCls || 'min-h-20'} text-base text-gray-800 whitespace-pre-wrap`,
                }).text(val || '-');
                $inputEl.replaceWith($div);
            }
        }
    }

    ensurePositionActionButtons(editable);
    renderPermissionPositions(positionOptions, {
        selectedCodes: positionCodes,
        readonly: !editable,
    });

    ensureFileInput(editable);
    existingFiles = Array.isArray(row.files) ? [...row.files] : [];
    deletedFileIds = [];

    if (editable) {
        renderAttachments(existingFiles, {
            editable: true,
            onDelete: handleDeleteExistingFile,
        });
        bindChecklistAutoSync(syncChecklist);
        syncChecklist();
    } else {
        renderAttachments(existingFiles, { editable: false });
        $('.f2-readiness-chk').each(function () {
            const key = $(this).data('chk-key');
            $(this).prop('checked', String(row[key] ?? '0') === '1');
        });
        updateChecklistProgress();
    }
}

function renderSignOffPanel(row) {
    const status = String(row.STATUS ?? '0');
    const overallMap = {
        0: { label: 'Draft', cls: 'badge-warning' },
        1: { label: 'Waiting Dual Sign-Off', cls: 'badge-info' },
        2: { label: 'Spec Confirmed (Ready for Dev)', cls: 'badge-success' },
        3: { label: 'Returned / Cancelled', cls: 'badge-error' },
    };
    const overall = overallMap[status] || overallMap[1];
    $('#f2-overall-status-badge')
        .attr('class', `badge badge-sm ${overall.cls}`)
        .text(overall.label);

    const userSigned = Boolean(row.USER_SIGN_EMPNO);
    const isSigned = Boolean(row.IS_SIGN_EMPNO);

    $('#f2-user-sign-badge')
        .attr(
            'class',
            `badge badge-sm ${userSigned ? 'badge-success' : 'badge-warning'}`,
        )
        .text(userSigned ? 'Signed' : 'Pending');
    $('#f2-user-sign-info').text(
        userSigned
            ? `${row.USER_SIGN_EMPNO}${row.userSignerInfo?.SNAME ? ' - ' + row.userSignerInfo.SNAME : ''} (${formatDateTime(row.USER_SIGN_AT)})`
            : 'รอฝั่ง User กดยืนยัน Spec',
    );

    $('#f2-is-sign-badge')
        .attr(
            'class',
            `badge badge-sm ${isSigned ? 'badge-success' : 'badge-warning'}`,
        )
        .text(isSigned ? 'Signed' : 'Pending');
    $('#f2-is-sign-info').text(
        isSigned
            ? `${row.IS_SIGN_EMPNO}${row.isSignerInfo?.SNAME ? ' - ' + row.isSignerInfo.SNAME : ''} (${formatDateTime(row.IS_SIGN_AT)})`
            : 'รอฝั่ง IS กดยืนยันความพร้อมในการพัฒนา',
    );
}

async function renderLinkedForm3(row, empNo) {
    if (String(row.STATUS) !== '2') {
        $('#f2-linked-form3-wrap').addClass('hidden');
        return;
    }

    try {
        const list = await getForm3ByForm1({
            REF_NFRMNO: row.REF_NFRMNO,
            REF_VORGNO: row.REF_VORGNO,
            REF_CYEAR: row.REF_CYEAR,
            REF_CYEAR2: row.REF_CYEAR2,
            REF_NRUNNO: row.REF_NRUNNO,
        });
        if (!Array.isArray(list) || list.length === 0) return;

        const html = list
            .map((f3) => {
                const vaname = f3.form?.formmst?.VANAME || 'IS-FORM3';
                const runStr = String(f3.NRUNNO ?? '').padStart(6, '0');
                const formNo = `${vaname}-${f3.CYEAR2}-${runStr}`;
                const base =
                    f3.form?.formmst?.VFORMPAGE ||
                    `${window.location.origin}/form/isform/FORM-3/form/main`;
                const sep = base.includes('?') ? '&' : '?';
                const empParam = empNo ? `&empno=${encodeURIComponent(empNo)}` : '';
                const url = `${base}${sep}no=${encodeURIComponent(f3.NFRMNO)}&orgNo=${encodeURIComponent(f3.VORGNO)}&y=${encodeURIComponent(f3.CYEAR)}&y2=${encodeURIComponent(f3.CYEAR2)}&runNo=${encodeURIComponent(f3.NRUNNO)}${empParam}`;
                const devLabel = f3.developerInfo?.SNAME
                    ? `${f3.DEV_PIC} - ${f3.developerInfo.SNAME}`
                    : f3.DEV_PIC;

                return `<div class="flex flex-wrap items-center justify-between gap-2 bg-white border border-green-200 px-3 py-2">
                    <div>
                        <a href="${escapeHtml(url)}" target="_blank" rel="noopener"
                            class="link link-primary font-mono font-semibold">${escapeHtml(formNo)}</a>
                        <span class="text-gray-600 ml-2">(${escapeHtml(devLabel)})</span>
                    </div>
                    <span class="badge badge-sm badge-warning">Draft / Schedule</span>
                </div>`;
            })
            .join('');

        $('#f2-linked-form3-list').html(html);
        $('#f2-linked-form3-wrap').removeClass('hidden');
    } catch (err) {
        console.warn('Unable to load linked FORM-3 list:', err);
    }
}

async function refreshViewState(row, empNo) {
    currentRow = row;
    const { canOwnerEdit } = getApprovalContext(currentRow, empNo);
    populateSpecSection(currentRow, { editable: canOwnerEdit });
    renderSignOffPanel(currentRow);
    await renderLinkedForm3(currentRow, empNo);
    await setupApprovalButtons(currentRow, empNo);

    if (Array.isArray(currentRow.form?.flow) && currentRow.form.flow.length > 0) {
        $('#form-flow-wrap').removeClass('hidden');
        await formFlowApproval(currentRow.form);
    }
}

async function handleOwnerUpdate({ remark = '' } = {}) {
    setFeedback('#f2-signoff-feedback', '');
    try {
        const empNo = String($('#EMPNO').val() ?? '').trim();
        const fd = buildForm2UpdateFormData({
            empNo,
            isDraft: true,
            positionOptions,
            deletedFileIds,
            remark,
        });
        const updated = await updateForm2(fd);
        if (updated) {
            await refreshViewState(updated, empNo);
        }
        await showMessage('บันทึกข้อมูล Spec เรียบร้อยแล้ว', 'success');
    } catch (err) {
        console.error('Update FORM-2 error:', err);
        const apiMsg =
            err?.responseJSON?.message || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล';
        setFeedback('#f2-signoff-feedback', String(apiMsg), 'error');
        await showMessage(Array.isArray(apiMsg) ? apiMsg.join('\n') : apiMsg);
    }
}

async function handleSignOff({ action, side, remark = '' }) {
    const empNo = String($('#EMPNO').val() ?? '').trim();
    const ctx = getApprovalContext(currentRow, empNo);

    if (action === 'confirm' && ctx.canOwnerEdit) {
        const errMsg = validateForm2Spec({ existingFiles });
        if (errMsg) {
            setFeedback('#f2-signoff-feedback', errMsg, 'error');
            await showMessage(errMsg);
            return;
        }
    }

    const label =
        action === 'return'
            ? 'ส่งกลับ FORM-2 เป็น Draft เพื่อให้แก้ไข Spec?'
            : ctx.canOwnerEdit && ctx.isDraftStatus
              ? 'ยืนยันการบันทึกและส่ง Spec เพื่อขอ Dual Sign-Off?'
              : side === 'USER'
                ? 'ยืนยัน Spec (User Sign-Off)?'
                : 'ยืนยันความพร้อมพัฒนา (IS Technical Sign-Off)?';

    const ok = await showConfirm(label);
    if (!ok) return;

    setFeedback('#f2-signoff-feedback', '');

    try {
        if (action === 'confirm' && ctx.canOwnerEdit) {
            const fd = buildForm2UpdateFormData({
                empNo,
                isDraft: !ctx.isDraftStatus,
                positionOptions,
                deletedFileIds,
                remark,
            });
            const updated = await updateForm2(fd);
            if (ctx.isDraftStatus) {
                await showMessage(
                    'ส่ง Spec เข้าสู่ขั้นตอน Dual Sign-Off เรียบร้อยแล้ว',
                    'success',
                );
                if (updated) {
                    await refreshViewState(updated, empNo);
                } else {
                    window.location.reload();
                }
                return;
            }
        }

        const res = await confirmSpecForm2({
            ...getForm2Keys(),
            EMPNO: empNo,
            ACTION: action,
            ...(side ? { SIDE: side } : {}),
            REMARK: String(remark ?? '').trim(),
        });

        if (res?.returned) {
            await showMessage('ส่งกลับ FORM-2 เป็น Draft เรียบร้อยแล้ว', 'success');
            window.location.reload();
            return;
        }

        if (res?.specConfirmed) {
            const count = res?.form3Result?.createdCount ?? 0;
            await showMessage(
                `ยืนยัน Spec ครบทั้ง 2 ฝั่งแล้ว! ระบบอัปเดต FORM-1 และสร้าง FORM-3 (Draft) จำนวน ${count} รายการอัตโนมัติ`,
                'success',
            );
        } else {
            await showMessage(
                'บันทึกการยืนยัน Spec เรียบร้อยแล้ว รออีกฝั่งยืนยัน',
                'success',
            );
        }

        if (res?.form2) {
            await refreshViewState(res.form2, empNo);
        }
    } catch (err) {
        console.error('Sign-off error:', err);
        const apiMsg =
            err?.responseJSON?.message || 'เกิดข้อผิดพลาดในการดำเนินการ';
        setFeedback('#f2-signoff-feedback', String(apiMsg), 'error');
        await showMessage(Array.isArray(apiMsg) ? apiMsg.join('\n') : apiMsg);
    }
}

async function setupApprovalButtons(row, empNo) {
    const { canApprove, canOwnerEdit, isDraftStatus, side } =
        getApprovalContext(row, empNo);

    await formApprovalBtn(row.form || null, {
        draft: canOwnerEdit,
        submit: false,
        approve: canApprove,
        return: canApprove && !isDraftStatus,
        reject: false,
        delete: false,
        remark: canApprove,
        print: true,
        empno: empNo,
        onDraft: async ({ remark }) => {
            await handleOwnerUpdate({ remark });
        },
        onApprove: async ({ remark }) => {
            await handleSignOff({ action: 'confirm', side, remark });
        },
        onReturn: async ({ remark }) => {
            await handleSignOff({ action: 'return', remark });
        },
    });
}

async function initViewPage() {
    const keys = getForm2Keys();
    const empNo = String($('#EMPNO').val() ?? '').trim();
    const [list, loadedPositions] = await Promise.all([
        searchForm2(keys),
        loadPositionOptions(),
    ]);
    positionOptions = loadedPositions;
    const row = Array.isArray(list) ? list[0] : list;
    if (!row) return;

    await renderForm2Header(row);
    renderReferenceForm1(row, empNo);
    await refreshViewState(row, empNo);
}

$(document).ready(async function () {
    await initViewPage();
});
