import { showMessage } from '@amec/webasset/utils';
import {
    formHeader,
    formHeaderInfo,
    formFlowApproval,
    formApprovalBtn,
} from '../../service';
import { searchUniformForm, approveUniformForm } from './data';
import {
    DEFAULT_FORM_MASTER,
    UNIFORM_FALLBACK_IMG,
    detectRequestTypeFlags,
    escapeHtml,
    formatMoney,
    getFormKeysFromDom,
    getUniformImageUrl,
} from './shared';

$(document).ready(async function () {
    try {
        const keys = getFormKeysFromDom();
        const rows = await searchUniformForm(keys);
        const record = Array.isArray(rows) ? rows[0] : rows;

        if (!record) {
            throw new Error('ไม่พบข้อมูลแบบฟอร์มขอเบิกชุดพนักงาน');
        }

        const formObj = {
            ...keys,
            ...(record.form || {}),
            formmst: record.form?.formmst || DEFAULT_FORM_MASTER,
        };

        const flowList = Array.isArray(formObj?.flow) ? formObj.flow : [];
        const currentStep = flowList.find((c) => String(c.CSTEPST) === '3');
        const canApprove = String(currentStep?.CSTEPNO ?? '').trim() !== '19';

        await formHeader(formObj);
        await formHeaderInfo(formObj);
        await formFlowApproval(formObj);
        await formApprovalBtn(formObj, {
            approve: canApprove,
            reject: true,
            remark: true,
            empno: $('#EMPNO').val(),
            onApprove: handleFormAction,
            onReject: handleFormAction,
        });

        renderUniformSummary(record);
    } catch (error) {
        console.error('Error initializing GP-UNF view:', error);
        $('#unf-show-tbody').html(`
            <tr>
                <td colspan="7" class="text-center py-8 text-error font-medium">
                    ${escapeHtml(error?.message || 'ไม่สามารถโหลดข้อมูลแบบฟอร์มได้')}
                </td>
            </tr>
        `);
        showMessage(
            error?.message || 'ไม่สามารถโหลดข้อมูลแบบฟอร์มได้',
            'error',
        );
    }
});

function renderUniformSummary(record) {
    const typeDetail =
        record.requestType?.RT_DETAIL ||
        (record.REQUEST_TYPE ? `Type #${record.REQUEST_TYPE}` : '-');
    const flags = detectRequestTypeFlags(typeDetail);

    $('#unf-show-type-badge').text(typeDetail);

    let hasMeta = false;
    if (record.JOB) {
        $('#unf-show-job').text(record.JOB);
        $('#unf-show-job-box').removeClass('hidden');
        hasMeta = true;
    }
    if (record.ADDRESS) {
        $('#unf-show-address').text(record.ADDRESS);
        $('#unf-show-address-box').removeClass('hidden');
        hasMeta = true;
    }
    if (flags.isBuying || record.AGREE_SARARY === '1') {
        $('#unf-show-salary').text(
            record.AGREE_SARARY === '1'
                ? 'ยินยอมให้หักค่าชุดเครื่องแบบพนักงานจากเงินเดือน'
                : 'ไม่ระบุ',
        );
        $('#unf-show-salary-box').removeClass('hidden');
        hasMeta = true;
    }
    if (hasMeta) {
        $('#unf-show-meta').removeClass('hidden');
    }

    const details = Array.isArray(record.details) ? record.details : [];
    const hasOldUniform =
        flags.isChanging || details.some((d) => Boolean(d.olduniform));

    $('.unf-col-old').toggleClass('hidden', !hasOldUniform);
    $('.unf-col-price').toggleClass('hidden', !flags.isBuying);

    if (details.length === 0) {
        $('#unf-show-tbody').html(`
            <tr>
                <td colspan="7" class="text-center py-8 text-gray-400">ไม่พบรายการยูนิฟอร์ม</td>
            </tr>
        `);
        return;
    }

    let totalQty = 0;
    let subtotal = 0;

    const rowsHtml = details
        .map((d, idx) => {
            const uniform = d.uniform || {};
            const cat = uniform.category || {};
            const oldUniform = d.olduniform || null;
            const qty = Number(d.QTY || 0);
            const price = Number(uniform.PROD_PRICE || 0);
            const lineTotal = qty * price;
            totalQty += qty;
            subtotal += lineTotal;

            const imgUrl = getUniformImageUrl(cat.CATIMAGE);
            const name = cat.CATDESC || cat.CATNAME || `Uniform #${d.UNIFORM_TYPE}`;
            const subName = cat.CATNAME && cat.CATDESC ? cat.CATNAME : '';
            const unit = cat.CATUNIT || 'ชิ้น';

            return `
                <tr>
                    <td class="text-center font-mono text-gray-500">${idx + 1}</td>
                    <td>
                        <div class="flex items-center gap-3">
                            <div class="w-12 h-12 shrink-0 bg-gray-50 border border-gray-200 rounded p-1 flex items-center justify-center">
                                <img src="${escapeHtml(imgUrl)}"
                                    alt="${escapeHtml(name)}"
                                    class="max-h-full max-w-full object-contain"
                                    onerror="if(!this.dataset.err){this.dataset.err='1';this.src='${UNIFORM_FALLBACK_IMG}'}" />
                            </div>
                            <div>
                                <div class="font-bold text-gray-800">${escapeHtml(name)}</div>
                                ${subName ? `<div class="text-xs text-gray-500">${escapeHtml(subName)}</div>` : ''}
                            </div>
                        </div>
                    </td>
                    <td class="text-center">
                        <span class="badge badge-primary font-mono font-bold">${escapeHtml(uniform.PROD_SIZES || '-')}</span>
                    </td>
                    <td class="text-center unf-col-old ${hasOldUniform ? '' : 'hidden'}">
                        ${oldUniform ? `<span class="badge badge-warning badge-outline font-mono">${escapeHtml(oldUniform.PROD_SIZES || '-')}</span>` : '<span class="text-gray-400">-</span>'}
                    </td>
                    <td class="text-center font-mono font-bold">${qty} ${escapeHtml(unit)}</td>
                    <td class="text-right font-mono unf-col-price ${flags.isBuying ? '' : 'hidden'}">${formatMoney(price)}</td>
                    <td class="text-right font-mono font-bold text-blue-900 unf-col-price ${flags.isBuying ? '' : 'hidden'}">${formatMoney(lineTotal)}</td>
                </tr>`;
        })
        .join('');

    $('#unf-show-tbody').html(rowsHtml);

    const $tfoot = $('#unf-show-tfoot');
    const colSpanBeforeQty = hasOldUniform ? 4 : 3;

    if (flags.isBuying) {
        const vat = subtotal * 0.07;
        const grand = subtotal + vat;
        $tfoot
            .html(`
                <tr>
                    <td colspan="${colSpanBeforeQty}" class="text-right">รวมจำนวนทั้งหมด</td>
                    <td class="text-center font-mono">${totalQty} ชิ้น</td>
                    <td class="text-right">ยอดรวมค่าชุด</td>
                    <td class="text-right font-mono">${formatMoney(subtotal)}</td>
                </tr>
                <tr>
                    <td colspan="${colSpanBeforeQty + 2}" class="text-right text-gray-600 font-normal">ภาษีมูลค่าเพิ่ม (7%)</td>
                    <td class="text-right font-mono text-gray-700 font-normal">${formatMoney(vat)}</td>
                </tr>
                <tr class="bg-blue-50 text-base">
                    <td colspan="${colSpanBeforeQty + 2}" class="text-right text-blue-900">ยอดรวมสุทธิ (บาท)</td>
                    <td class="text-right font-mono text-blue-900">${formatMoney(grand)}</td>
                </tr>
            `)
            .removeClass('hidden');
    } else {
        $tfoot
            .html(`
                <tr>
                    <td colspan="${colSpanBeforeQty}" class="text-right">รวมจำนวนทั้งหมด</td>
                    <td class="text-center font-mono text-blue-900">${totalQty} ชิ้น</td>
                </tr>
            `)
            .removeClass('hidden');
    }
}

async function handleFormAction({ action, remark, form }) {
    try {
        const res = await approveUniformForm({
            NFRMNO: Number(form.NFRMNO),
            VORGNO: String(form.VORGNO),
            CYEAR: String(form.CYEAR),
            CYEAR2: String(form.CYEAR2),
            NRUNNO: Number(form.NRUNNO),
            ACTION: action,
            EMPNO: String($('#EMPNO').val()),
            REMARK: remark,
        });
        if (!res?.status) {
            throw new Error(res?.message || `${action} failed`);
        }
        showMessage(
            action === 'reject'
                ? 'ปฏิเสธคำขอเรียบร้อยแล้ว'
                : 'อนุมัติคำขอเรียบร้อยแล้ว',
            'success',
        );
        window.location.reload();
    } catch (error) {
        console.error(`Error ${action} GP-UNF form:`, error);
        showMessage(
            error?.message || `เกิดข้อผิดพลาดในการดำเนินการ (${action})`,
            'error',
        );
    }
}
