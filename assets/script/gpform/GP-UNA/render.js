import { showDigits } from '@amec/webasset/utils';
import { formatDate } from '@amec/webasset/dayjs';

export function escapeHtml(value) {
    return $('<div>')
        .text(value ?? '')
        .html();
}

function formatQty(value) {
    const num = Number(value) || 0;
    if (num === 0) return '-';
    return showDigits(num, 0);
}

function formatAmt(value) {
    const num = Number(value) || 0;
    if (num === 0) return '-';
    return showDigits(num, 2);
}

function rowHighlightClass(row) {
    if (row.isTotal) return 'bg-lime-100 font-bold border-t-2 border-gray-300';
    if (row.isSubtotal) return 'bg-amber-50 font-semibold';
    return 'hover:bg-slate-50';
}

function renderGroupValueTable(selector, rows, groups, options = {}) {
    const { showPeople = false, isAmount = false } = options;
    const fmt = isAmount ? formatAmt : formatQty;

    const groupHeaders = groups
        .map((g) => `<th class="text-right whitespace-nowrap">${escapeHtml(g)}</th>`)
        .join('');

    const thead = `
        <thead class="bg-slate-100 text-slate-700 text-sm">
            <tr>
                <th class="w-16 text-center">ข้อ</th>
                <th class="min-w-[260px]">ประเภทพนักงาน</th>
                ${showPeople ? '<th class="w-28 text-center">คน</th>' : ''}
                ${groupHeaders}
                <th class="text-right whitespace-nowrap font-bold">รวม</th>
            </tr>
        </thead>
    `;

    const tbodyRows = (rows || [])
        .map((row) => {
            const labelPadding = row.isSubItem ? 'pl-6 text-slate-600' : '';
            const peopleCell = showPeople
                ? `<td class="text-center font-mono">${
                      row.note
                          ? `<span class="text-slate-500">${escapeHtml(row.note)}</span>`
                          : row.peopleCount !== null && row.peopleCount !== undefined && row.peopleCount > 0
                            ? formatQty(row.peopleCount)
                            : ''
                  }</td>`
                : '';

            const groupCells = groups
                .map((g) => {
                    const val = row.values?.[g] ?? 0;
                    return `<td class="text-right font-mono">${fmt(val)}</td>`;
                })
                .join('');

            return `
                <tr class="${rowHighlightClass(row)}">
                    <td class="text-center font-mono">${escapeHtml(row.code || '')}</td>
                    <td class="${labelPadding}">${escapeHtml(row.label || '')}</td>
                    ${peopleCell}
                    ${groupCells}
                    <td class="text-right font-mono font-semibold">${fmt(row.total)}</td>
                </tr>
            `;
        })
        .join('');

    $(selector).html(`${thead}<tbody>${tbodyRows}</tbody>`);
}

function renderSection4Table(selector, rows) {
    const thead = `
        <thead class="bg-slate-100 text-slate-700 text-sm">
            <tr>
                <th class="w-16 text-center">ข้อ</th>
                <th class="min-w-[280px]">รายการขาย</th>
                <th class="text-right whitespace-nowrap w-40">ก่อน VAT</th>
                <th class="text-right whitespace-nowrap w-36">VAT 7%</th>
                <th class="text-right whitespace-nowrap w-40 font-bold">รวม</th>
            </tr>
        </thead>
    `;

    const tbodyRows = (rows || [])
        .map(
            (row) => `
            <tr class="${rowHighlightClass(row)}">
                <td class="text-center font-mono">${escapeHtml(row.code || '')}</td>
                <td>${escapeHtml(row.label || '')}</td>
                <td class="text-right font-mono">${formatAmt(row.beforeVat)}</td>
                <td class="text-right font-mono">${formatAmt(row.vat)}</td>
                <td class="text-right font-mono font-semibold">${formatAmt(row.total)}</td>
            </tr>
        `,
        )
        .join('');

    $(selector).html(`${thead}<tbody>${tbodyRows}</tbody>`);
}

function renderSection5Table(selector, rows) {
    const thead = `
        <thead class="bg-slate-100 text-slate-700 text-sm">
            <tr>
                <th class="w-16 text-center">ข้อ</th>
                <th class="min-w-[200px]">กลุ่มชุดพนักงาน</th>
                <th class="text-right whitespace-nowrap">ยอดยกมา</th>
                <th class="text-right whitespace-nowrap">รับใหม่</th>
                <th class="text-right whitespace-nowrap">เปลี่ยนชุด (ส่วนต่างราคา)</th>
                <th class="text-right whitespace-nowrap">เบิก</th>
                <th class="text-right whitespace-nowrap font-bold">ยอดยกไป</th>
            </tr>
        </thead>
    `;

    const tbodyRows = (rows || [])
        .map((row) => {
            const cls = row.isTotal
                ? 'bg-orange-100 font-bold border-t-2 border-orange-300'
                : 'hover:bg-slate-50';
            return `
                <tr class="${cls}">
                    <td class="text-center font-mono">${escapeHtml(row.code || '')}</td>
                    <td>${escapeHtml(row.group || '')}</td>
                    <td class="text-right font-mono">${formatAmt(row.openingAmt)}</td>
                    <td class="text-right font-mono">${formatAmt(row.receiveAmt)}</td>
                    <td class="text-right font-mono">${formatAmt(row.changeDiffAmt)}</td>
                    <td class="text-right font-mono">${formatAmt(row.issueAmt)}</td>
                    <td class="text-right font-mono font-semibold">${formatAmt(row.closingAmt)}</td>
                </tr>
            `;
        })
        .join('');

    $(selector).html(`${thead}<tbody>${tbodyRows}</tbody>`);
}

export function renderReport(report, updatedAt) {
    if (!report) {
        $('#una-report-loading').html(
            '<span class="text-error font-medium">ไม่พบข้อมูลรายงานในแบบฟอร์มนี้</span>',
        );
        return;
    }

    const groups = Array.isArray(report.groups) ? report.groups : [];
    const period = report.period || {};

    $('#una-report-title').text(
        period.title ||
            `Stock Uniform Report (${period.year || ''}-${String(period.month || '').padStart(2, '0')})`,
    );
    $('#una-period-range').text(
        period.periodStart && period.periodEnd
            ? `${period.periodStart} ถึง ${period.periodEnd}`
            : '-',
    );
    const updatedSource = updatedAt || report.generatedAt;
    $('#una-updated-at').text(
        updatedSource ? formatDate(updatedSource, 'YYYY-MM-DD HH:mm:ss') : '-',
    );

    renderGroupValueTable('#una-table-section1', report.section1, groups, {
        showPeople: true,
        isAmount: false,
    });
    renderGroupValueTable('#una-table-section2', report.section2, groups, {
        showPeople: true,
        isAmount: true,
    });
    renderGroupValueTable('#una-table-section3', report.section3, groups, {
        showPeople: false,
        isAmount: true,
    });
    renderSection4Table('#una-table-section4', report.section4);
    renderSection5Table('#una-table-section5', report.section5);

    $('#una-report-loading').addClass('hidden');
    $('#una-sections-wrapper').removeClass('hidden');
}

export function renderAttachments(files = [], onDownload) {
    const list = Array.isArray(files) ? files : [];
    $('#una-attachment-count').text(`${list.length} ไฟล์`);

    if (list.length === 0) {
        $('#una-attachments-list').html(
            '<div class="text-slate-400 text-sm">ยังไม่มีไฟล์แนบ</div>',
        );
        return;
    }

    const html = list
        .map(
            (f, idx) => `
            <div class="flex flex-wrap items-center justify-between gap-3 p-3 rounded border border-slate-200 bg-slate-50">
                <div class="flex items-center gap-3 min-w-0">
                    <i class="fi fi-rr-file-excel text-2xl text-emerald-600 shrink-0"></i>
                    <div class="min-w-0">
                        <div class="font-medium text-slate-800 truncate">${escapeHtml(f.FILE_ONAME || f.FILE_FNAME)}</div>
                        <div class="text-xs text-slate-500">
                            ${f.FILE_DATECREATE ? `สร้างเมื่อ ${formatDate(f.FILE_DATECREATE, 'YYYY-MM-DD HH:mm')}` : ''}
                            ${f.FILE_USERCREATE ? ` • โดย ${escapeHtml(f.FILE_USERCREATE)}` : ''}
                        </div>
                    </div>
                </div>
                <button type="button" class="btn btn-sm btn-outline btn-success una-download-file gap-2" data-idx="${idx}">
                    <i class="fi fi-rr-download text-sm"></i>
                    <span>ดาวน์โหลด Excel</span>
                </button>
            </div>
        `,
        )
        .join('');

    $('#una-attachments-list').html(html);

    $(document)
        .off('click.unaDownload', '.una-download-file')
        .on('click.unaDownload', '.una-download-file', async function (e) {
            e.preventDefault();
            const idx = Number($(this).data('idx'));
            const file = list[idx];
            if (!file || typeof onDownload !== 'function') return;
            await onDownload(file);
        });
}
