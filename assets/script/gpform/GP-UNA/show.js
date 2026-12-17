import { showConfirm, showMessage } from '@amec/webasset/utils';
import { downloadOrOpenFile } from '@amec/webasset/api/file';
import {
    formHeader,
    formHeaderInfo,
    formFlowApproval,
    formApprovalBtn,
} from '../../service';
import {
    DEFAULT_FORM_MASTER,
    approveGpUnaForm,
    getFormKeysFromDom,
    refreshGpUnaData,
    searchGpUnaForm,
    submitGpUnaDraft,
} from './data';
import { escapeHtml, renderAttachments, renderReport } from './render';

let currentKeys = null;
let currentEmp = '';

async function handleDownloadFile(file) {
    await downloadOrOpenFile({
        baseDir: file.FILE_PATH,
        storedName: file.FILE_FNAME,
        originalName: file.FILE_ONAME,
        mode: 'download',
    });
}

async function handleRefreshData() {
    const confirmed = await showConfirm({
        title: 'ยืนยันการอัปเดตข้อมูลล่าสุด?',
        message:
            'ระบบจะดึงข้อมูลความเคลื่อนไหว Stock Uniform ล่าสุดจากระบบต้นทาง คำนวณรายงานใหม่ และสร้างไฟล์แนบ Excel ใหม่ทับไฟล์เดิม',
    });
    if (!confirmed) return;

    const $btn = $('#una-refresh-btn');
    $btn.prop('disabled', true);
    $('#una-refresh-spinner').removeClass('hidden');
    $('#una-refresh-icon').addClass('hidden');

    try {
        const res = await refreshGpUnaData({
            ...currentKeys,
            EMPNO: currentEmp,
        });

        const updated = res?.data || {};
        renderReport(updated.report, updated.UPDATE_DATE);
        renderAttachments(updated.files || [], handleDownloadFile);

        await showMessage(
            res?.message || 'อัปเดตข้อมูลรายงานและไฟล์แนบเรียบร้อยแล้ว',
            'success',
        );
    } catch (error) {
        console.error('Error refreshing GP-UNA data:', error);
        await showMessage(
            error?.message || 'ไม่สามารถอัปเดตข้อมูลล่าสุดได้',
            'error',
        );
    } finally {
        $btn.prop('disabled', false);
        $('#una-refresh-spinner').addClass('hidden');
        $('#una-refresh-icon').removeClass('hidden');
    }
}

async function handleSubmitDraft() {
    const confirmed = await showConfirm({
        title: 'ยืนยันการส่งอนุมัติ?',
        message:
            'เมื่อส่งอนุมัติแล้วจะไม่สามารถกด Update Data ได้อีก ต้องการดำเนินการต่อหรือไม่?',
    });
    if (!confirmed) return;

    const remark = String($('#form-header-remark-input').val() || '').trim();
    const res = await submitGpUnaDraft({
        ...currentKeys,
        EMPNO: currentEmp,
        REMARK: remark,
    });

    await showMessage(
        res?.message || 'ส่งอนุมัติแบบฟอร์มเรียบร้อยแล้ว',
        'success',
    );
    window.location.reload();
}

async function handleApproveAction({ action, remark }) {
    const res = await approveGpUnaForm({
        ...currentKeys,
        ACTION: action,
        EMPNO: currentEmp,
        REMARK: remark || '',
    });

    await showMessage(res?.message || 'ดำเนินการเรียบร้อยแล้ว', 'success');
    window.location.reload();
}

$(document).ready(async function () {
    try {
        currentKeys = getFormKeysFromDom();
        currentEmp = String($('#EMPNO').val() || '').trim();

        const rows = await searchGpUnaForm(currentKeys);
        const record = Array.isArray(rows) ? rows[0] : rows;

        if (!record) {
            throw new Error('ไม่พบข้อมูลแบบฟอร์ม GP-UNA');
        }

        const formObj = {
            ...currentKeys,
            ...(record.form || {}),
            formmst: record.form?.formmst || DEFAULT_FORM_MASTER,
        };

        const isDraft = String(formObj.CST ?? '').trim() === '0';
        const isRequester =
            Boolean(currentEmp) &&
            currentEmp === String(formObj.VREQNO ?? '').trim();
        const canEditDraft = isDraft && isRequester;

        await formHeader(formObj);
        await formHeaderInfo(formObj, {
            editableRemark: canEditDraft,
        });
        await formFlowApproval(formObj);

        if (canEditDraft) {
            $('#una-draft-actions').removeClass('hidden');
            $('#una-draft-banner').removeClass('hidden');

            await formApprovalBtn(formObj, {
                submit: true,
                print: true,
                empno: currentEmp,
                onSubmit: handleSubmitDraft,
            });

            $(document)
                .off('click.unaRefresh', '#una-refresh-btn')
                .on('click.unaRefresh', '#una-refresh-btn', function (e) {
                    e.preventDefault();
                    handleRefreshData();
                });
        } else {
            await formApprovalBtn(formObj, {
                approve: true,
                reject: true,
                return: true,
                remark: true,
                print: true,
                empno: currentEmp,
                onApprove: handleApproveAction,
                onReject: handleApproveAction,
                onReturn: handleApproveAction,
            });
        }

        renderReport(record.report, record.UPDATE_DATE);
        renderAttachments(record.files || [], handleDownloadFile);
    } catch (error) {
        console.error('Error initializing GP-UNA view:', error);
        $('#una-report-loading').html(
            `<span class="text-error font-medium">${escapeHtml(
                error?.message || 'ไม่สามารถโหลดข้อมูลแบบฟอร์มได้',
            )}</span>`,
        );
        await showMessage(
            error?.message || 'ไม่สามารถโหลดข้อมูลแบบฟอร์มได้',
            'error',
        );
    }
});
