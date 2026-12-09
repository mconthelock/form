import $ from 'jquery';
import { showLoader } from '@amec/webasset/preloader';

export function bindPageTransitionLoader() {
    $(document).on('click', 'a.cnt-route-link', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.which === 2) return;
        const href = $(this).attr('href');
        if (!href || href === '#' || href.startsWith('javascript:')) return;
        showLoader({ show: true });
    });
}

export const DEFAULT_CONTRACT_TYPES = [
    'สัญญาซื้อขาย', 'สัญญาเช่า', 'สัญญาเช่าซื้อ', 'สัญญาจัดหาและติดตั้ง',
    'สัญญาบำรุงรักษา', 'สัญญาทดสอบระบบ', 'สัญญารับประกันสินค้า/บริการ',
    'สัญญารักษาความลับ (NDA/CA)', 'บันทึกข้อตกลง', 'สัญญาขนส่งสินค้า',
    'สัญญาคลังสินค้า', 'สัญญานำเข้า-ส่งออกสินค้า', 'สัญญาบริการสาธารณูปโภค',
    'สัญญาบริการ', 'สัญญารับรองมาตรฐาน', 'สัญญากำจัดของเสีย',
    'สัญญาฝึกอบรม', 'สัญญาจ้าง', 'สัญญารถรับส่งพนักงาน',
    'สัญญารักษาความปลอดภัย', 'สัญญากู้ยืมเงิน', 'สัญญาจ้างทำของ', 'สัญญาร่วมทุน',
];

export const DEFAULT_COMPANY_ROLES = [
    'ผู้ขาย', 'ผู้ซื้อ', 'ผู้เช่า', 'ผู้ให้เช่า', 'ผู้รับจ้าง', 'ผู้ว่าจ้าง',
    'ผู้รับบริการ', 'ผู้ให้บริการ', 'ผู้เปิดเผยข้อมูล', 'ผู้รับข้อมูล',
    'คู่สัญญา', 'ผู้ก่อกำเนิดของเสีย', 'ผู้กู้', 'ผู้ให้กู้',
];

export const STATUS_BADGES = {
    APPROVED: '<span class="badge badge-sm bg-emerald-100 text-emerald-700 border-emerald-200 font-medium">Approved</span>',
    ACTIVE: '<span class="badge badge-sm bg-emerald-100 text-emerald-700 border-emerald-200 font-medium">Active</span>',
    PENDING_LEGAL: '<span class="badge badge-sm bg-amber-100 text-amber-700 border-amber-200 font-medium">Pending Legal Approve</span>',
    RETURNED: '<span class="badge badge-sm bg-rose-100 text-rose-700 border-rose-200 font-medium">Returned</span>',
    EXPIRING_SOON: '<span class="badge badge-sm bg-orange-100 text-orange-700 border-orange-200 font-medium">Expiring Soon</span>',
    EXPIRED: '<span class="badge badge-sm bg-slate-200 text-slate-600 border-slate-300 font-medium">Expired</span>',
    REJECTED: '<span class="badge badge-sm bg-red-100 text-red-700 border-red-200 font-medium">Reject</span>',
};

export function renderStatusBadge(status) {
    return STATUS_BADGES[status] || `<span class="badge badge-sm">${status || '-'}</span>`;
}

export function formatCurrency(val) {
    return Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function calculateContractTermText(startVal, endVal) {
    if (!startVal || !endVal) return '';
    const start = new Date(startVal);
    const end = new Date(endVal);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return '';
    if (end < start) return 'วันสิ้นสุดต้องมากกว่าวันเริ่มต้น';

    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
        months -= 1;
        const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0);
        days += prevMonth.getDate();
    }
    if (months < 0) {
        years -= 1;
        months += 12;
    }

    const parts = [];
    if (years > 0) parts.push(`${years} ปี`);
    if (months > 0) parts.push(`${months} เดือน`);
    if (days > 0 || parts.length === 0) parts.push(`${days} วัน`);
    return parts.join(' ');
}

export function openDocumentsModal(contract) {
    $('#doc-modal-subtitle').text(`${contract.contract_no || 'Pending'} — ${contract.contract_name || ''}`);
    const docs = [
        { key: 'CHECKLIST', label: '1. Preliminary Contract Checklist' },
        { key: 'REVIEW_FORM', label: '2. Contract Review Form' },
        { key: 'CONTRACT', label: '3. สัญญา (Contract)' },
        { key: 'SUPPORTING', label: '4. เอกสารแนบท้ายสัญญา (Supporting Documents)' },
    ];

    const html = docs.map((doc) => {
        const file = (contract.files || []).find((f) => f.category === doc.key);
        return `
            <div class="flex items-center justify-between border border-slate-200 rounded-lg px-3.5 py-2.5">
                <div class="text-sm text-slate-700 font-medium">${doc.label}</div>
                ${file ? `
                    <div class="flex items-center gap-1.5">
                        <a href="${file.preview_url || '#'}" target="_blank" class="btn btn-xs btn-ghost text-sky-600"><i class="icofont-eye-alt"></i> Preview</a>
                        <a href="${file.download_url || '#'}" class="btn btn-xs btn-outline btn-primary"><i class="icofont-download"></i> Download</a>
                    </div>
                ` : '<span class="text-xs text-slate-400">ไม่มีไฟล์แนบ</span>'}
            </div>
        `;
    }).join('');

    $('#doc-modal-list').html(html);
    document.getElementById('modal-documents')?.showModal();
}

export function openPreviewModal(contract) {
    $('#preview-modal-no').text(contract.contract_no || 'ยังไม่มีเลขที่สัญญา (รออนุมัติ)');
    $('#preview-modal-body').html(`
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><span class="text-xs text-slate-400 block">ชื่อสัญญา</span><span class="font-semibold text-slate-800">${contract.contract_name || '-'}</span></div>
            <div><span class="text-xs text-slate-400 block">ประเภทสัญญา</span><span class="text-slate-700">${contract.contract_type || '-'}</span></div>
            <div><span class="text-xs text-slate-400 block">คู่สัญญา</span><span class="text-slate-700">${contract.party_name || '-'}</span></div>
            <div><span class="text-xs text-slate-400 block">สถานะบริษัท</span><span class="text-slate-700">${contract.company_role || '-'}</span></div>
            <div><span class="text-xs text-slate-400 block">ผู้รับผิดชอบสัญญา</span><span class="text-slate-700">${contract.owner_name || '-'} (${contract.owner_org_name || '-'})</span></div>
            <div><span class="text-xs text-slate-400 block">วันสิ้นสุดสัญญา</span><span class="text-slate-700">${contract.end_date || 'ไม่มีวันสิ้นสุด'}</span></div>
            <div><span class="text-xs text-slate-400 block">มูลค่าสัญญา (บาท)</span><span class="font-mono text-slate-800">${formatCurrency(contract.contract_value)}</span></div>
            <div><span class="text-xs text-slate-400 block">สถานะ</span><div>${renderStatusBadge(contract.status)}</div></div>
        </div>
    `);
    document.getElementById('modal-preview')?.showModal();
}
