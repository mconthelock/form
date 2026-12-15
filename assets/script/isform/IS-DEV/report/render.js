import { createTable } from '@amec/webasset/dataTable';
import { formatDate } from '@amec/webasset/dayjs';
import { showDigits } from '@amec/webasset/utils';
import { tableOption } from '../../../utils';
import { escapeHtml } from '../shared.js';
import {
    CST_LABELS,
    BUCKET_BADGE_CLASS,
    SPEC_STATE_BADGE_CLASS,
    buildFormViewUrl,
    buildForm2ViewUrl,
} from './data.js';

let reportTable = null;

function fmtDate(value) {
    if (!value) return '-';
    const out = formatDate(value, 'YYYY-MM-DD');
    return out || '-';
}

function fmtPeriod(start, end) {
    if (!start && !end) return '-';
    return `${fmtDate(start)} → ${fmtDate(end)}`;
}

function renderStatusBadge(row) {
    const label =
        row.STATUS_DESC || row.STATUS_ACTION || `Status #${row.STATUS ?? '-'}`;
    const cls = BUCKET_BADGE_CLASS[row.STATUS_BUCKET] || 'badge-outline';
    const overdueTag = row.IS_OVERDUE
        ? `<span class="badge badge-sm badge-error text-white font-mono ml-1">OVERDUE</span>`
        : '';
    return `<span class="badge badge-sm ${cls} font-medium">${escapeHtml(label)}</span>${overdueTag}`;
}

function renderCstBadge(cst) {
    const info = CST_LABELS[String(cst)] || {
        label: cst || '-',
        badgeClass: 'badge-outline',
    };
    return `<span class="badge badge-sm ${info.badgeClass}">${escapeHtml(info.label)}</span>`;
}

function renderSpecConfirmBadge(spec, empNo = '') {
    if (!spec) return '<span class="badge badge-sm badge-ghost">No Form 2</span>';
    const cls = SPEC_STATE_BADGE_CLASS[spec.state] || 'badge-outline';
    const overdueTag = spec.specOverdue
        ? `<span class="badge badge-sm badge-error text-white font-mono ml-1">SPEC OVERDUE</span>`
        : '';
    const form2Link =
        spec.hasForm2 && spec.form2Key
            ? `<div class="mt-1"><a href="${escapeHtml(buildForm2ViewUrl(spec.form2Key, empNo))}" target="_blank" rel="noopener" class="link link-secondary font-mono text-xs hover:underline">${escapeHtml(spec.form2No || 'Form 2')}</a></div>`
            : '';
    return `<div class="flex flex-wrap items-center gap-1"><span class="badge badge-sm ${cls} font-medium">${escapeHtml(spec.stateLabel || spec.state)}</span>${overdueTag}</div>${form2Link}`;
}

export function renderScopeHeader(scope) {
    if (!scope) return;
    const $badge = $('#scope-badge');
    const $desc = $('#scope-description');

    if (scope.level === 'ALL') {
        $badge
            .removeClass('badge-outline badge-info badge-warning')
            .addClass('badge-success text-white')
            .text('SCOPE: ALL ORGANIZATIONS (IS DEVELOPER)');
        $desc.text(
            `เข้าถึงข้อมูลทั้งหมดทุก Division / Department (${scope.empNo} ${scope.empName} — Dept ${scope.deptCode})`,
        );
    } else if (scope.level === 'DIVISION') {
        $badge
            .removeClass('badge-outline badge-success badge-warning')
            .addClass('badge-info text-white')
            .text(`SCOPE: DIVISION — ${scope.divName || scope.divCode}`);
        $desc.text(
            `สิทธิ์ผู้บริหาร (Position ${scope.posCode}): แสดงข้อมูลทุก Department ภายใต้สายงาน ${scope.divName || scope.divCode}`,
        );
    } else {
        $badge
            .removeClass('badge-outline badge-success badge-info')
            .addClass('badge-warning')
            .text(`SCOPE: DEPARTMENT — ${scope.deptName || scope.deptCode}`);
        $desc.text(
            `แสดงข้อมูลเฉพาะแผนก ${scope.deptName || scope.deptCode} (${scope.deptCode})`,
        );
    }
}

export function applyScopeFilterVisibility(scope) {
    if (!scope) return;
    const $divWrap = $('#filter-division-wrap');
    const $deptWrap = $('#filter-department-wrap');
    const $divSelect = $('#filter-division');
    const $deptSelect = $('#filter-department');

    if (scope.level === 'ALL') {
        $divWrap.removeClass('hidden');
        $deptWrap.removeClass('hidden');
        $divSelect.prop('disabled', false);
        $deptSelect.prop('disabled', false);
    } else if (scope.level === 'DIVISION') {
        $divWrap.removeClass('hidden');
        $deptWrap.removeClass('hidden');
        $divSelect.prop('disabled', true);
        $deptSelect.prop('disabled', false);
    } else {
        $divWrap.addClass('hidden');
        $deptWrap.addClass('hidden');
        $divSelect.prop('disabled', true);
        $deptSelect.prop('disabled', true);
    }
}

export function renderKpiCards(kpi = {}, activeBucket = 'all') {
    $('#kpi-total').text(showDigits(kpi.total || 0, 0));
    $('#kpi-source-split').text(
        `FORM-1: ${showDigits(kpi.form1 || 0, 0)}  |  IS-DEV: ${showDigits(kpi.isDev || 0, 0)}`,
    );
    $('#kpi-pending').text(showDigits(kpi.pending || 0, 0));
    $('#kpi-in-progress').text(showDigits(kpi.inProgress || 0, 0));
    $('#kpi-completed').text(showDigits(kpi.completed || 0, 0));
    $('#kpi-overdue').text(showDigits(kpi.overdue || 0, 0));
    $('#kpi-spec-unconfirmed').text(showDigits(kpi.specUnconfirmed || 0, 0));
    $('#kpi-spec-overdue-split').text(
        `Form 2 ยังไม่ Confirm  |  Overdue: ${showDigits(kpi.specOverdue || 0, 0)}`,
    );

    $('.kpi-card').removeClass('ring-2 ring-primary bg-primary/5');
    $(`.kpi-card[data-kpi-filter="${activeBucket}"]`).addClass(
        'ring-2 ring-primary bg-primary/5',
    );
}

export async function renderReportTable(rows, { empNo, onOpenDetail } = {}) {
    $('#tab-count-list').text(rows.length);

    if (reportTable) {
        reportTable.clear();
        reportTable.rows.add(rows);
        reportTable.draw();
        return reportTable;
    }

    const opt = {
        ...tableOption,
        data: rows,
        pageLength: 15,
        order: [],
        dom: '<"overflow-x-auto"t><"dt-footer-bar px-2 pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm wf-mute"<"table-info"i><"table-page"p>>',
        language: {
            ...tableOption.language,
            emptyTable: 'ไม่พบข้อมูลคำขอพัฒนาโปรแกรมตามเงื่อนไขที่เลือก',
            zeroRecords: 'ไม่พบข้อมูลที่ตรงกับการค้นหา',
        },
        columns: [
            {
                data: 'FORM_NO',
                title: 'Form No.',
                className: 'text-nowrap align-top font-mono font-semibold',
                render: (data, type, row) => {
                    if (type !== 'display') return data || '';
                    const href = buildFormViewUrl(row, empNo);
                    return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener"
                        class="link link-primary hover:underline">${escapeHtml(data)}</a>`;
                },
            },
            {
                data: 'CATEGORY',
                title: 'Source',
                className: 'text-nowrap align-top',
                render: (data, type) => {
                    const isForm1 = Number(data) === 1;
                    const label = isForm1 ? 'IS-FORM1' : 'IS-DEV';
                    if (type !== 'display') return label;
                    const cls = isForm1
                        ? 'badge-secondary text-white'
                        : 'badge-primary text-white';
                    return `<span class="badge badge-sm font-mono ${cls}">${label}</span>`;
                },
            },
            {
                data: 'SYSTEMNAME',
                title: 'System & Subject',
                className: 'min-w-[240px] align-top',
                render: (_data, type, row) => {
                    if (type !== 'display') {
                        return `${row.SYSTEMNAME || ''} ${row.TITLE || ''}`;
                    }
                    return `<div class="font-semibold text-base-content">${escapeHtml(row.SYSTEMNAME || '-')}</div>
                        <div class="text-xs text-base-content/70 line-clamp-2 mt-0.5">${escapeHtml(row.TITLE || '')}</div>`;
                },
            },
            {
                data: 'JOBTYPE_DESC',
                title: 'Job Type',
                className: 'text-nowrap align-top',
                render: (data) => escapeHtml(data || '-'),
            },
            {
                data: 'ORG',
                title: 'Department / Requester',
                className: 'min-w-[180px] align-top',
                render: (org, type, row) => {
                    const dept = org?.deptName || org?.deptCode || '-';
                    const req = row.REQ_NAME || row.REQ_PIC || '-';
                    if (type !== 'display') return `${dept} ${req}`;
                    return `<div class="font-semibold">${escapeHtml(dept)}</div>
                        <div class="text-xs text-base-content/70">${escapeHtml(req)}</div>`;
                },
            },
            {
                data: 'DEVELOPERS',
                title: 'Developer(s)',
                className: 'min-w-[160px] align-top',
                render: (devs, type) => {
                    const list = Array.isArray(devs) ? devs : [];
                    if (list.length === 0) {
                        return type === 'display'
                            ? '<span class="text-base-content/50">Unassigned</span>'
                            : '';
                    }
                    if (type !== 'display') {
                        return list.map((d) => d.name || d.empNo).join(', ');
                    }
                    return list
                        .map(
                            (d) =>
                                `<div class="text-xs font-medium">${escapeHtml(d.name || d.empNo)}</div>`,
                        )
                        .join('');
                },
            },
            {
                data: 'DEV_END_PLAN',
                title: 'Dev Schedule (Plan / Actual)',
                className: 'text-nowrap align-top font-mono text-xs',
                render: (_data, type, row) => {
                    const plan = fmtPeriod(row.DEV_START_PLAN, row.DEV_END_PLAN);
                    const actual = fmtPeriod(row.DEV_START_ACTUAL, row.DEV_END_ACTUAL);
                    if (type !== 'display') return `${plan} | ${actual}`;
                    return `<div><span class="text-base-content/60">P:</span> ${escapeHtml(plan)}</div>
                        <div><span class="text-base-content/60">A:</span> ${escapeHtml(actual)}</div>`;
                },
            },
            {
                data: 'STATUS_DESC',
                title: 'IS-DEV Status',
                className: 'text-nowrap align-top',
                render: (_data, type, row) =>
                    type === 'display'
                        ? renderStatusBadge(row)
                        : row.STATUS_DESC || row.STATUS_ACTION || '',
            },
            {
                data: 'SPEC_CONFIRM',
                title: 'Spec Confirm (Form 2)',
                className: 'min-w-[175px] align-top',
                render: (spec, type) =>
                    type === 'display'
                        ? renderSpecConfirmBadge(spec, empNo)
                        : `${spec?.stateLabel || 'No Form 2'} ${spec?.form2No || ''}`,
            },
            {
                data: 'CST',
                title: 'Form Flow',
                className: 'text-nowrap align-top',
                render: (data, type) =>
                    type === 'display'
                        ? renderCstBadge(data)
                        : CST_LABELS[String(data)]?.label || data || '',
            },
            {
                data: null,
                title: 'Action',
                orderable: false,
                searchable: false,
                className: 'text-center text-nowrap align-top',
                render: (_data, type, row) => {
                    if (type !== 'display') return '';
                    return `<button type="button" class="btn btn-sm btn-outline btn-primary btn-view-detail"
                        data-form-no="${escapeHtml(row.FORM_NO)}">
                        <i class="fi fi-rr-eye text-sm"></i>
                        <span>Detail</span>
                    </button>`;
                },
            },
        ],
    };

    reportTable = await createTable(opt, { id: '#isdev-report-table' });

    $('#isdev-report-table tbody')
        .off('click', '.btn-view-detail')
        .on('click', '.btn-view-detail', function () {
            const tr = $(this).closest('tr');
            const rowData = reportTable.row(tr).data();
            if (rowData && typeof onOpenDetail === 'function') {
                onOpenDetail(rowData);
            }
        });

    return reportTable;
}

export function adjustReportTableColumns() {
    if (reportTable && typeof reportTable.columns?.adjust === 'function') {
        reportTable.columns.adjust();
    }
}

export function renderSummaryTab(byStatus = [], byDepartment = []) {
    $('#tab-count-summary').text(byDepartment.length);

    // Status badges
    const $statusWrap = $('#summary-status-badges').empty();
    const nonZeroStatuses = byStatus.filter((s) => s.COUNT > 0);
    if (nonZeroStatuses.length === 0) {
        $statusWrap.html(
            '<span class="text-sm text-base-content/60">ไม่มีข้อมูลสถานะตามเงื่อนไขที่เลือก</span>',
        );
    } else {
        nonZeroStatuses.forEach((st) => {
            const cls = BUCKET_BADGE_CLASS[st.BUCKET] || 'badge-outline';
            const label = st.STATUS_DESC || st.STATUS_ACTION || `Status #${st.STATUS_ID}`;
            $statusWrap.append(
                `<div class="badge badge-lg ${cls} gap-2 px-3 py-3 text-sm font-medium">
                    <span>${escapeHtml(label)}</span>
                    <span class="font-mono font-bold">(${showDigits(st.COUNT, 0)})</span>
                </div>`,
            );
        });
    }

    // Department & ROI table
    const $tbody = $('#summary-dept-tbody').empty();
    const $tfoot = $('#summary-dept-tfoot').empty();

    if (!byDepartment.length) {
        $tbody.html(
            '<tr><td colspan="15" class="text-center py-6 text-base-content/60">ไม่พบข้อมูลสรุปตามแผนก</td></tr>',
        );
        return;
    }

    const totals = {
        total: 0,
        form1: 0,
        isDev: 0,
        pending: 0,
        inProgress: 0,
        completed: 0,
        overdue: 0,
        specUnconfirmed: 0,
        planHours: 0,
        actualHours: 0,
        laborHoursSaved: 0,
        totalSavingKBaht: 0,
        investmentKBaht: 0,
        netBenefitKBaht: 0,
    };

    byDepartment.forEach((d) => {
        Object.keys(totals).forEach((k) => {
            totals[k] += Number(d[k]) || 0;
        });

        $tbody.append(`
            <tr class="hover">
                <td class="text-nowrap">${escapeHtml(d.divName)}</td>
                <td class="font-semibold text-nowrap">${escapeHtml(d.deptName)}</td>
                <td class="text-right font-mono font-bold">${showDigits(d.total, 0)}</td>
                <td class="text-right font-mono">${showDigits(d.form1, 0)}</td>
                <td class="text-right font-mono">${showDigits(d.isDev, 0)}</td>
                <td class="text-right font-mono text-warning">${showDigits(d.pending, 0)}</td>
                <td class="text-right font-mono text-info">${showDigits(d.inProgress, 0)}</td>
                <td class="text-right font-mono text-success">${showDigits(d.completed, 0)}</td>
                <td class="text-right font-mono ${d.overdue > 0 ? 'text-error font-bold' : ''}">${showDigits(d.overdue, 0)}</td>
                <td class="text-right font-mono ${d.specUnconfirmed > 0 ? 'text-secondary font-bold' : ''}">${showDigits(d.specUnconfirmed || 0, 0)}</td>
                <td class="text-right font-mono text-nowrap">${showDigits(d.planHours, 1)} / ${showDigits(d.actualHours, 1)}</td>
                <td class="text-right font-mono">${showDigits(d.laborHoursSaved, 2)}</td>
                <td class="text-right font-mono text-success">${showDigits(d.totalSavingKBaht, 2)}</td>
                <td class="text-right font-mono text-warning">${showDigits(d.investmentKBaht, 2)}</td>
                <td class="text-right font-mono font-bold ${d.netBenefitKBaht >= 0 ? 'text-primary' : 'text-error'}">${showDigits(d.netBenefitKBaht, 2)}</td>
            </tr>
        `);
    });

    $tfoot.html(`
        <tr>
            <td colspan="2" class="text-right uppercase">Grand Total</td>
            <td class="text-right font-mono">${showDigits(totals.total, 0)}</td>
            <td class="text-right font-mono">${showDigits(totals.form1, 0)}</td>
            <td class="text-right font-mono">${showDigits(totals.isDev, 0)}</td>
            <td class="text-right font-mono">${showDigits(totals.pending, 0)}</td>
            <td class="text-right font-mono">${showDigits(totals.inProgress, 0)}</td>
            <td class="text-right font-mono">${showDigits(totals.completed, 0)}</td>
            <td class="text-right font-mono">${showDigits(totals.overdue, 0)}</td>
            <td class="text-right font-mono">${showDigits(totals.specUnconfirmed, 0)}</td>
            <td class="text-right font-mono text-nowrap">${showDigits(totals.planHours, 1)} / ${showDigits(totals.actualHours, 1)}</td>
            <td class="text-right font-mono">${showDigits(totals.laborHoursSaved, 2)}</td>
            <td class="text-right font-mono">${showDigits(totals.totalSavingKBaht, 2)}</td>
            <td class="text-right font-mono">${showDigits(totals.investmentKBaht, 2)}</td>
            <td class="text-right font-mono">${showDigits(totals.netBenefitKBaht, 2)}</td>
        </tr>
    `);
}

export function openDetailModal(row, empNo = '') {
    const isForm1 = Number(row.CATEGORY) === 1;
    $('#modal-form-source')
        .removeClass('badge-primary badge-secondary')
        .addClass(isForm1 ? 'badge-secondary text-white' : 'badge-primary text-white')
        .text(isForm1 ? 'IS-FORM1' : 'IS-DEV');
    $('#modal-form-no').text(row.FORM_NO || '-');
    $('#modal-status-badge').html(renderStatusBadge(row));
    $('#modal-system-title').text(
        [row.SYSTEMNAME, row.TITLE].filter(Boolean).join(' — ') || '-',
    );

    const orgText = [row.ORG?.divName, row.ORG?.deptName, row.ORG?.secName]
        .filter(Boolean)
        .join(' / ');
    $('#modal-org').text(orgText || '-');
    $('#modal-requester').text(
        [row.REQ_PIC, row.REQ_NAME].filter(Boolean).join(' - ') || '-',
    );
    $('#modal-type-obj').text(
        [row.JOBTYPE_DESC, row.OBJECTIVE_DESC].filter(Boolean).join(' | ') || '-',
    );
    $('#modal-dates').text(
        `Plan Year: ${row.PLANYEAR || '-'} | Req Date: ${fmtDate(row.REQ_DATE)}`,
    );
    $('#modal-purpose').text(row.PURPOSE || '-');

    $('#modal-spec-dates').text(
        `Plan: ${fmtDate(row.SPEC_CONFIRM_PLAN)} | Actual: ${fmtDate(row.SPEC_CONFIRM_ACTUAL)}`,
    );
    $('#modal-dev-plan').text(fmtPeriod(row.DEV_START_PLAN, row.DEV_END_PLAN));
    $('#modal-dev-actual').text(fmtPeriod(row.DEV_START_ACTUAL, row.DEV_END_ACTUAL));

    // Form 2 Spec Confirmation details
    const spec = row.SPEC_CONFIRM || {};
    const $form2Link = $('#modal-open-form2-link');
    if (spec.hasForm2 && spec.form2Key) {
        $form2Link
            .attr('href', buildForm2ViewUrl(spec.form2Key, empNo))
            .removeClass('hidden');
        $('#modal-form2-no').text(spec.form2No || 'Open Form 2');
    } else {
        $form2Link.addClass('hidden').attr('href', '#');
    }
    $('#modal-spec-state').html(renderSpecConfirmBadge({ ...spec, hasForm2: false }, empNo));
    if (spec.hasForm2 && Array.isArray(spec.missingChecklist) && spec.missingChecklist.length > 0 && !spec.userConfirmed) {
        $('#modal-spec-missing').text(
            `Readiness ขาด ${spec.missingChecklist.length}/${spec.checklistTotal}: ${spec.missingChecklist.join(', ')}`,
        );
    } else if (!spec.hasForm2 && !spec.userConfirmed) {
        $('#modal-spec-missing').text('ยังไม่มี Form 2 สำหรับยืนยัน Spec');
    } else {
        $('#modal-spec-missing').text('');
    }
    $('#modal-spec-user-sign').text(
        spec.userConfirmed
            ? `${[spec.userSignEmpNo, spec.userSignName].filter(Boolean).join(' - ') || 'Signed'} (${fmtDate(spec.userSignAt || spec.confirmedDate)})`
            : 'ยังไม่เซ็นยืนยัน',
    );
    $('#modal-spec-is-sign').text(
        spec.isConfirmed
            ? `${[spec.isSignEmpNo, spec.isSignName].filter(Boolean).join(' - ') || 'Signed'} (${fmtDate(spec.isSignAt || spec.confirmedDate)})`
            : 'ยังไม่เซ็นยืนยัน',
    );
    if (spec.remark) {
        $('#modal-spec-remark-wrap').removeClass('hidden');
        $('#modal-spec-remark').text(spec.remark);
    } else {
        $('#modal-spec-remark-wrap').addClass('hidden');
        $('#modal-spec-remark').text('-');
    }

    const $devTbody = $('#modal-dev-tbody').empty();
    const devs = Array.isArray(row.DEVELOPERS) ? row.DEVELOPERS : [];
    if (!devs.length) {
        $devTbody.html(
            '<tr><td colspan="6" class="text-center py-4 text-base-content/60">ยังไม่ได้มอบหมายผู้พัฒนา</td></tr>',
        );
    } else {
        devs.forEach((d) => {
            $devTbody.append(`
                <tr>
                    <td class="font-medium text-nowrap">${escapeHtml([d.empNo, d.name].filter(Boolean).join(' - '))}</td>
                    <td>${escapeHtml(d.title || '-')}</td>
                    <td class="text-right font-mono">${showDigits(d.planHours || 0, 2)}</td>
                    <td class="text-right font-mono">${showDigits(d.actualHours || 0, 2)}</td>
                    <td class="font-mono text-xs text-nowrap">${escapeHtml(fmtPeriod(d.planStart, d.planEnd))}</td>
                    <td class="font-mono text-xs text-nowrap">${escapeHtml(fmtPeriod(d.actualStart, d.actualEnd))}</td>
                </tr>
            `);
        });
    }

    const roi = row.ROI || {};
    $('#modal-roi-hours').text(`${showDigits(roi.laborHoursSaved || 0, 2)} Hrs`);
    $('#modal-roi-saving').text(`${showDigits(roi.totalSavingKBaht || 0, 2)} KBath`);
    $('#modal-roi-invest').text(`${showDigits(roi.investmentKBaht || 0, 2)} KBath`);
    $('#modal-roi-net').text(`${showDigits(roi.netBenefitKBaht || 0, 2)} KBath`);

    $('#modal-open-form-link').attr('href', buildFormViewUrl(row, empNo));

    const modal = document.getElementById('isdev-detail-modal');
    if (modal && typeof modal.showModal === 'function') {
        modal.showModal();
    }
}
