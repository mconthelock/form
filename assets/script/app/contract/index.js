import $ from 'jquery';
import { fetchDashboardSummary, fetchContracts, fetchDrafts, deleteDraft } from './data.js';
import { renderStatusBadge, openPreviewModal, bindPageTransitionLoader } from './shared.js';

let contracts = [];
let drafts = [];

function renderSummary(summary) {
    $('#kpi-total').text(summary.total ?? 0);
    $('#kpi-pending').text(summary.pending ?? 0);
    $('#kpi-returned').text(summary.returned ?? 0);
    $('#kpi-approved').text(summary.approved ?? 0);
    $('#kpi-expiring').text(summary.expiring ?? 0);
    $('#kpi-draft').text(summary.draft ?? drafts.length);
}

function renderRecentContracts() {
    const $tbody = $('#recent-contracts-tbody');
    if (!contracts.length) {
        $tbody.html('<tr><td colspan="5" class="py-10 text-center text-slate-400 text-base">ยังไม่มีรายการสัญญา</td></tr>');
        return;
    }

    const html = contracts.slice(0, 10).map((c) => `
        <tr class="hover:bg-slate-50">
            <td class="py-3.5 pl-5">
                <div class="font-semibold text-slate-800">${c.contract_name}</div>
                <div class="text-xs text-slate-400 font-mono">${c.contract_no || 'Pending Legal'}</div>
            </td>
            <td class="py-3.5 text-slate-600">${c.owner_org_name || '-'}</td>
            <td class="py-3.5">${renderStatusBadge(c.status)}</td>
            <td class="py-3.5 text-slate-500 font-mono text-sm">${c.updated_at || '-'}</td>
            <td class="py-3.5 pr-5 text-right">
                ${c.status === 'RETURNED' && c.edit_url
                    ? `<a href="${c.edit_url}" class="btn btn-sm btn-error text-white">แก้ไข (GP-CNT)</a>`
                    : `<button type="button" class="btn btn-sm btn-ghost btn-preview-contract" data-id="${c.id}">ดูรายละเอียด</button>`}
            </td>
        </tr>
    `).join('');

    $tbody.html(html);
}

function renderDraftModal() {
    const registerUrl = $('#contract-home-app').data('register-url') || '';
    $('#draft-modal-count').text(drafts.length);
    const $container = $('#draft-list-container');

    if (!drafts.length) {
        $container.html('<div class="text-center py-8 text-base text-slate-400">ไม่มีรายการฉบับร่างที่บันทึกไว้</div>');
        return;
    }

    const html = drafts.map((d) => `
        <div class="border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white hover:bg-slate-50">
            <div>
                <div class="font-semibold text-slate-800 text-base">${d.contract_name || '(ยังไม่ได้ระบุชื่อสัญญา)'}</div>
                <div class="text-sm text-slate-500 mt-0.5">
                    <span>${d.owner_org_name || '-'}</span> • <span>แก้ไขล่าสุด: ${d.updated_at || '-'}</span>
                </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
                <a href="${registerUrl}?draft_id=${encodeURIComponent(d.id)}" class="btn btn-sm btn-primary">
                    <i class="icofont-edit"></i> EDIT
                </a>
                <button type="button" class="btn btn-sm btn-outline btn-error btn-delete-draft" data-id="${d.id}">
                    <i class="icofont-trash"></i> ลบ
                </button>
            </div>
        </div>
    `).join('');

    $container.html(html);
}

$(async function () {
    bindPageTransitionLoader();
    const [summary, recentList, draftList] = await Promise.all([
        fetchDashboardSummary(),
        fetchContracts({ limit: 10 }),
        fetchDrafts(),
    ]);

    contracts = Array.isArray(recentList) ? recentList : [];
    drafts = Array.isArray(draftList) ? draftList : [];

    renderSummary(summary);
    renderRecentContracts();

    $('#btn-open-draft-modal').on('click', () => {
        renderDraftModal();
        document.getElementById('modal-draft')?.showModal();
    });

    $(document).on('click', '.btn-delete-draft', async function () {
        const id = $(this).data('id');
        if (!window.confirm('ยืนยันการลบฉบับร่างนี้ใช่หรือไม่?')) return;
        try {
            await deleteDraft(id);
        } catch {
            // fallback local removal when API is not ready
        }
        drafts = drafts.filter((d) => String(d.id) !== String(id));
        renderDraftModal();
        $('#kpi-draft').text(drafts.length);
    });

    $(document).on('click', '.btn-preview-contract', function () {
        const id = $(this).data('id');
        const c = contracts.find((x) => String(x.id) === String(id));
        if (c) openPreviewModal(c);
    });
});
