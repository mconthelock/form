import $ from 'jquery';
import { fetchContracts, getExportExcelUrl } from './data.js';
import { renderStatusBadge, formatCurrency, openPreviewModal, openDocumentsModal, bindPageTransitionLoader } from './shared.js';

let contracts = [];
let statusFilter = 'ALL';
let searchQuery = '';

function renderRecordTable() {
    const $tbody = $('#contract-record-tbody');
    const q = searchQuery.trim().toLowerCase();

    const filtered = contracts.filter((c) => {
        const matchStatus = statusFilter === 'ALL' || c.status === statusFilter || c.signed_status === statusFilter;
        const matchSearch = !q
            || (c.contract_name || '').toLowerCase().includes(q)
            || (c.contract_no || '').toLowerCase().includes(q);
        return matchStatus && matchSearch;
    });

    if (!filtered.length) {
        $tbody.html('<tr><td colspan="8" class="py-10 text-center text-slate-400 text-base">ไม่พบรายการสัญญา</td></tr>');
        return;
    }

    const html = filtered.map((c) => `
        <tr class="hover:bg-slate-50">
            <td class="py-3.5 pl-4">
                <div class="flex items-center gap-1.5">
                    <button type="button" class="btn btn-sm btn-outline btn-preview-contract" data-id="${c.id}">Preview</button>
                    ${c.status === 'RETURNED' && c.edit_url
                        ? `<a href="${c.edit_url}" class="btn btn-sm btn-error text-white">แก้ไข</a>`
                        : ''}
                </div>
            </td>
            <td class="py-3.5">
                <div class="font-semibold text-slate-800">${c.contract_name}</div>
                <div class="text-xs text-slate-500 font-mono">${c.contract_no || '-'} • ${c.contract_type || '-'}</div>
            </td>
            <td class="py-3.5">
                <div class="text-slate-700">${c.party_name || '-'}</div>
                <div class="text-xs text-slate-400">${c.company_role || '-'}</div>
            </td>
            <td class="py-3.5">${renderStatusBadge(c.status)}</td>
            <td class="py-3.5 text-slate-600">${c.owner_name || '-'}</td>
            <td class="py-3.5 font-mono text-sm text-slate-600">${c.end_date || 'ไม่มีวันสิ้นสุด'}</td>
            <td class="py-3.5 text-right font-mono">${formatCurrency(c.contract_value)}</td>
            <td class="py-3.5 pr-4 text-center">
                <button type="button" class="btn btn-sm btn-ghost text-sky-600 btn-open-docs" data-id="${c.id}">
                    <i class="icofont-file-pdf"></i> เอกสาร
                </button>
            </td>
        </tr>
    `).join('');

    $tbody.html(html);
}

$(async function () {
    bindPageTransitionLoader();
    const list = await fetchContracts();
    contracts = Array.isArray(list) ? list : [];
    renderRecordTable();

    $(document).on('click', '.cnt-status-filter', function () {
        statusFilter = $(this).data('status-filter');
        $('.cnt-status-filter').removeClass('btn-neutral').addClass('btn-ghost');
        $(this).removeClass('btn-ghost').addClass('btn-neutral');
        renderRecordTable();
    });

    $('#record-search-input').on('input', function () {
        searchQuery = $(this).val();
        renderRecordTable();
    });

    $('#btn-export-filtered').on('click', () => {
        window.location.href = getExportExcelUrl({ status: statusFilter, q: searchQuery });
    });

    $('#btn-export-all').on('click', () => {
        window.location.href = getExportExcelUrl({ scope: 'all' });
    });

    $(document).on('click', '.btn-preview-contract', function () {
        const id = $(this).data('id');
        const c = contracts.find((x) => String(x.id) === String(id));
        if (c) openPreviewModal(c);
    });

    $(document).on('click', '.btn-open-docs', function () {
        const id = $(this).data('id');
        const c = contracts.find((x) => String(x.id) === String(id));
        if (c) openDocumentsModal(c);
    });
});
