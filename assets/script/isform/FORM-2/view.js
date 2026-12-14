import '@flaticon/flaticon-uicons/css/all/all.css';
import { showConfirm, showMessage } from '@amec/webasset/utils';
import { formFlowApproval } from '../../service';
import { searchForm2, confirmSpecForm2, getForm3ByForm1 } from './data.js';
import {
    escapeHtml,
    formatDateTime,
    getForm2Keys,
    loadPositionOptions,
    parsePermissionSpec,
    renderForm2Header,
    renderPermissionPositions,
    renderReferenceForm1,
    renderAttachments,
    setButtonLoading,
    setFeedback,
    updateChecklistProgress,
} from './shared.js';

let currentRow = null;

function populateViewFields(row, positionOptions = []) {
    $('#f2-scope-in-view').text(row.SCOPE_IN || '-');
    $('#f2-scope-out-view').text(row.SCOPE_OUT || '-');
    $('#f2-input-spec-view').text(row.INPUT_SPEC || '-');
    $('#f2-process-spec-view').text(row.PROCESS_SPEC || '-');
    $('#f2-output-spec-view').text(row.OUTPUT_SPEC || '-');
    const { positionCodes, note } = parsePermissionSpec(row.PERMISSION_SPEC);
    renderPermissionPositions(positionOptions, {
        selectedCodes: positionCodes,
        readonly: true,
    });
    $('#f2-permission-spec-view').text(note || '-');
    $('#f2-acceptance-view').text(row.ACCEPTANCE_CRITERIA || '-');

    $('.f2-readiness-chk').each(function () {
        const key = $(this).data('chk-key');
        $(this).prop('checked', String(row[key] ?? '0') === '1');
    });
    updateChecklistProgress();
    renderAttachments(row.files || [], { editable: false });
}

function renderSignOffPanel(row, empNo) {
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
        .attr('class', `badge badge-sm ${userSigned ? 'badge-success' : 'badge-warning'}`)
        .text(userSigned ? 'Signed' : 'Pending');
    $('#f2-user-sign-info').text(
        userSigned
            ? `${row.USER_SIGN_EMPNO}${row.userSignerInfo?.SNAME ? ' - ' + row.userSignerInfo.SNAME : ''} (${formatDateTime(row.USER_SIGN_AT)})`
            : 'รอฝั่ง User กดยืนยัน Spec',
    );

    $('#f2-is-sign-badge')
        .attr('class', `badge badge-sm ${isSigned ? 'badge-success' : 'badge-warning'}`)
        .text(isSigned ? 'Signed' : 'Pending');
    $('#f2-is-sign-info').text(
        isSigned
            ? `${row.IS_SIGN_EMPNO}${row.isSignerInfo?.SNAME ? ' - ' + row.isSignerInfo.SNAME : ''} (${formatDateTime(row.IS_SIGN_AT)})`
            : 'รอฝั่ง IS กดยืนยันความพร้อมในการพัฒนา',
    );

    if (status === '2') {
        $('#f2-signoff-actions').addClass('hidden');
        $('#f2-signoff-remark').prop('disabled', true).val(row.REMARK || '');
        return;
    }

    const reqPic = String(row.form1?.REQ_PIC || row.form?.VREQNO || '').trim();
    const devs = Array.isArray(row.form1?.developers)
        ? row.form1.developers.map((d) => String(d.DEV_PIC || '').trim())
        : [];
    const approver = String(row.APPROVER_EMPNO || '').trim();

    const canUserSign = !userSigned && (!reqPic || empNo === reqPic);
    const canIsSign =
        !isSigned &&
        (empNo === approver || devs.includes(empNo) || (!approver && devs.length === 0));

    $('#btn-f2-confirm-user').toggleClass('hidden', !canUserSign);
    $('#btn-f2-confirm-is').toggleClass('hidden', !canIsSign);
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

async function handleSignOff({ action, side }) {
    const label =
        action === 'return'
            ? 'ส่งกลับ FORM-2 เป็น Draft เพื่อให้แก้ไข Spec?'
            : side === 'USER'
              ? 'ยืนยัน Spec (User Sign-Off)?'
              : 'ยืนยันความพร้อมพัฒนา (IS Technical Sign-Off)?';

    const ok = await showConfirm(label);
    if (!ok) return;

    const btnSel =
        action === 'return'
            ? '#btn-f2-return'
            : side === 'USER'
              ? '#btn-f2-confirm-user'
              : '#btn-f2-confirm-is';
    const $btn = $(btnSel);
    setButtonLoading($btn, true);
    setFeedback('#f2-signoff-feedback', '');

    try {
        const empNo = String($('#EMPNO').val() ?? '').trim();
        const res = await confirmSpecForm2({
            ...getForm2Keys(),
            EMPNO: empNo,
            ACTION: action,
            ...(side ? { SIDE: side } : {}),
            REMARK: String($('#f2-signoff-remark').val() ?? '').trim(),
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
            await showMessage('บันทึกการยืนยัน Spec เรียบร้อยแล้ว รออีกฝั่งยืนยัน', 'success');
        }

        if (res?.form2) {
            currentRow = res.form2;
            renderSignOffPanel(currentRow, empNo);
            await renderLinkedForm3(currentRow, empNo);
        }
    } catch (err) {
        console.error('Sign-off error:', err);
        const apiMsg =
            err?.responseJSON?.message || 'เกิดข้อผิดพลาดในการดำเนินการ';
        setFeedback('#f2-signoff-feedback', String(apiMsg), 'error');
        await showMessage(Array.isArray(apiMsg) ? apiMsg.join('\n') : apiMsg);
    } finally {
        setButtonLoading($btn, false);
    }
}

async function initViewPage() {
    const keys = getForm2Keys();
    const empNo = String($('#EMPNO').val() ?? '').trim();
    const [list, positionOptions] = await Promise.all([
        searchForm2(keys),
        loadPositionOptions(),
    ]);
    const row = Array.isArray(list) ? list[0] : list;
    if (!row) return;

    currentRow = row;
    await renderForm2Header(row);
    renderReferenceForm1(row, empNo);
    populateViewFields(row, positionOptions);
    renderSignOffPanel(row, empNo);
    await renderLinkedForm3(row, empNo);

    if (Array.isArray(row.form?.flow) && row.form.flow.length > 0) {
        $('#form-flow-wrap').removeClass('hidden');
        await formFlowApproval(row.form);
    }

    $('#btn-f2-return')
        .off('click.f2Sign')
        .on('click.f2Sign', () => handleSignOff({ action: 'return' }));
    $('#btn-f2-confirm-user')
        .off('click.f2Sign')
        .on('click.f2Sign', () => handleSignOff({ action: 'confirm', side: 'USER' }));
    $('#btn-f2-confirm-is')
        .off('click.f2Sign')
        .on('click.f2Sign', () => handleSignOff({ action: 'confirm', side: 'IS' }));
}

$(document).ready(async function () {
    await initViewPage();
});
