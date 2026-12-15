import { formatDate } from '@amec/webasset/dayjs';
import { showDigits } from '@amec/webasset/utils';
import { escapeHtml } from '../shared.js';
import { BUCKET_BADGE_CLASS, buildFormViewUrl } from './data.js';

const DAY_MS = 24 * 60 * 60 * 1000;

function fmtDate(value) {
    if (!value) return '-';
    return formatDate(value, 'YYYY-MM-DD') || '-';
}

function fmtPeriod(start, end) {
    if (!start && !end) return '-';
    return `${fmtDate(start)} → ${fmtDate(end)}`;
}

function toTimestamp(value) {
    if (!value) return null;
    const iso = formatDate(value, 'YYYY-MM-DD');
    if (!iso) return null;
    const ts = Date.parse(`${iso}T00:00:00Z`);
    return Number.isFinite(ts) ? ts : null;
}

function clampPct(value) {
    return Math.max(0, Math.min(100, value));
}

function renderStatusBadge(row) {
    const label =
        row.STATUS_DESC || row.STATUS_ACTION || `Status #${row.STATUS ?? '-'}`;
    const cls = BUCKET_BADGE_CLASS[row.STATUS_BUCKET] || 'badge-outline';
    const overdueTag = row.IS_OVERDUE
        ? `<span class="badge badge-sm badge-error text-white font-mono">OVERDUE</span>`
        : '';
    return `<div class="flex flex-wrap items-center gap-1 mt-1">
        <span class="badge badge-sm ${cls} font-medium">${escapeHtml(label)}</span>${overdueTag}
    </div>`;
}

export function summarizeRowsForOverview(rows = [], baseStatuses = []) {
    const statusCountMap = new Map();
    const deptMap = new Map();

    rows.forEach((r) => {
        const stId = Number(r.STATUS ?? 0);
        statusCountMap.set(stId, (statusCountMap.get(stId) || 0) + 1);

        const org = r.ORG || {};
        const dKey = org.deptCode || 'UNKNOWN';
        if (!deptMap.has(dKey)) {
            deptMap.set(dKey, {
                divCode: org.divCode || '',
                divName: org.divName || '-',
                deptCode: org.deptCode || '-',
                deptName: org.deptName || 'Unassigned',
                total: 0,
                form1: 0,
                isDev: 0,
                pending: 0,
                inProgress: 0,
                completed: 0,
                cancelled: 0,
                overdue: 0,
                specUnconfirmed: 0,
                specOverdue: 0,
                planHours: 0,
                actualHours: 0,
                laborHoursSaved: 0,
                totalSavingKBaht: 0,
                investmentKBaht: 0,
                netBenefitKBaht: 0,
            });
        }
        const d = deptMap.get(dKey);
        const isForm1 = Number(r.CATEGORY) === 1;
        d.total += 1;
        if (isForm1) d.form1 += 1;
        else d.isDev += 1;
        if (r.STATUS_BUCKET && typeof d[r.STATUS_BUCKET] === 'number') {
            d[r.STATUS_BUCKET] += 1;
        }
        if (r.IS_OVERDUE) d.overdue += 1;
        if (r.SPEC_CONFIRM?.userUnconfirmed) d.specUnconfirmed += 1;
        if (r.SPEC_CONFIRM?.specOverdue) d.specOverdue += 1;
        d.planHours += Number(r.DEV_PLAN_HOURS) || 0;
        d.actualHours += Number(r.DEV_ACTUAL_HOURS) || 0;
        d.laborHoursSaved += Number(r.ROI?.laborHoursSaved) || 0;
        d.totalSavingKBaht += Number(r.ROI?.totalSavingKBaht) || 0;
        d.investmentKBaht += Number(r.ROI?.investmentKBaht) || 0;
        d.netBenefitKBaht += Number(r.ROI?.netBenefitKBaht) || 0;
    });

    const byStatus = (baseStatuses || []).map((st) => ({
        ...st,
        COUNT: statusCountMap.get(Number(st.STATUS_ID)) || 0,
    }));

    const byDepartment = Array.from(deptMap.values()).sort(
        (a, b) => b.total - a.total,
    );

    return { byStatus, byDepartment };
}

export function renderBenefitSection(rows = [], byDepartment = []) {
    const totals = rows.reduce(
        (acc, r) => {
            const roi = r.ROI || {};
            acc.laborHoursSaved += Number(roi.laborHoursSaved) || 0;
            acc.totalSavingKBaht += Number(roi.totalSavingKBaht) || 0;
            acc.investmentKBaht += Number(roi.investmentKBaht) || 0;
            acc.netBenefitKBaht += Number(roi.netBenefitKBaht) || 0;
            return acc;
        },
        {
            laborHoursSaved: 0,
            totalSavingKBaht: 0,
            investmentKBaht: 0,
            netBenefitKBaht: 0,
        },
    );

    $('#benefit-project-count').text(
        `${showDigits(rows.length, 0)} project${rows.length === 1 ? '' : 's'}`,
    );
    $('#benefit-labor-hours').text(
        `${showDigits(totals.laborHoursSaved, 2)} Hrs`,
    );
    $('#benefit-total-saving').text(
        `${showDigits(totals.totalSavingKBaht, 2)} KBath`,
    );
    $('#benefit-total-investment').text(
        `${showDigits(totals.investmentKBaht, 2)} KBath`,
    );

    const $netEl = $('#benefit-net-total')
        .text(`${showDigits(totals.netBenefitKBaht, 2)} KBath`)
        .removeClass('text-primary text-error')
        .addClass(totals.netBenefitKBaht >= 0 ? 'text-primary' : 'text-error');
    void $netEl;

    if (totals.investmentKBaht > 0) {
        const roiPct = (totals.netBenefitKBaht / totals.investmentKBaht) * 100;
        $('#benefit-roi-ratio').text(`ROI: ${showDigits(roiPct, 1)}%`);
    } else if (totals.totalSavingKBaht > 0) {
        $('#benefit-roi-ratio').text('ROI: Direct Saving (No Investment)');
    } else {
        $('#benefit-roi-ratio').text('ROI: -');
    }

    const $barsWrap = $('#benefit-dept-bars').empty();
    const benefitDepts = (byDepartment || [])
        .filter(
            (d) =>
                (Number(d.totalSavingKBaht) || 0) > 0 ||
                (Number(d.investmentKBaht) || 0) > 0 ||
                (Number(d.laborHoursSaved) || 0) > 0,
        )
        .sort(
            (a, b) =>
                (Number(b.netBenefitKBaht) || 0) -
                (Number(a.netBenefitKBaht) || 0),
        );

    if (!benefitDepts.length) {
        $barsWrap.html(
            '<span class="text-sm text-base-content/60">ไม่มีข้อมูลผลประโยชน์ตามเงื่อนไขที่เลือก</span>',
        );
        return;
    }

    const maxAbsNet = Math.max(
        1,
        ...benefitDepts.map((d) =>
            Math.max(
                Math.abs(Number(d.netBenefitKBaht) || 0),
                Number(d.totalSavingKBaht) || 0,
            ),
        ),
    );

    benefitDepts.forEach((d) => {
        const saving = Number(d.totalSavingKBaht) || 0;
        const invest = Number(d.investmentKBaht) || 0;
        const net = Number(d.netBenefitKBaht) || 0;
        const labor = Number(d.laborHoursSaved) || 0;
        const widthPct = clampPct((Math.abs(net) / maxAbsNet) * 100);
        const barColor = net >= 0 ? 'bg-success' : 'bg-error';
        const netColor = net >= 0 ? 'text-primary' : 'text-error';

        $barsWrap.append(`
            <div class="flex flex-col gap-1">
                <div class="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <div class="font-semibold text-base-content">
                        ${escapeHtml(d.deptName)}
                        <span class="text-xs font-normal text-base-content/60">(${escapeHtml(d.divName)})</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-3 font-mono text-xs">
                        <span class="text-info">Labor: ${showDigits(labor, 2)} Hrs</span>
                        <span class="text-success">Saving: ${showDigits(saving, 2)}</span>
                        <span class="text-warning">Invest: ${showDigits(invest, 2)}</span>
                        <span class="font-bold ${netColor}">Net: ${showDigits(net, 2)} KBath</span>
                    </div>
                </div>
                <div class="w-full h-2.5 bg-base-200 rounded overflow-hidden">
                    <div class="h-full ${barColor} rounded" style="width: ${Math.max(widthPct, 2).toFixed(1)}%"></div>
                </div>
            </div>
        `);
    });
}

function buildScaleTicks(minMs, maxMs, count = 4) {
    if (!Number.isFinite(minMs) || !Number.isFinite(maxMs) || maxMs <= minMs) {
        return [];
    }
    const ticks = [];
    const span = maxMs - minMs;
    for (let i = 0; i <= count; i += 1) {
        const ts = minMs + (span * i) / count;
        ticks.push({
            pct: (i / count) * 100,
            label: formatDate(new Date(ts).toISOString().slice(0, 10), 'DD MMM YY'),
        });
    }
    return ticks;
}

export function renderTimeScheduleSection(
    rows = [],
    { empNo = '', onOpenDetail } = {},
) {
    let totalPlanHours = 0;
    let totalActualHours = 0;
    let overdueCount = 0;
    let scheduledCount = 0;
    let unscheduledCount = 0;

    const todayMs = toTimestamp(new Date().toISOString().slice(0, 10));
    const allDates = [];

    const enriched = rows.map((row) => {
        totalPlanHours += Number(row.DEV_PLAN_HOURS) || 0;
        totalActualHours += Number(row.DEV_ACTUAL_HOURS) || 0;
        if (row.IS_OVERDUE) overdueCount += 1;

        const planStartMs = toTimestamp(row.DEV_START_PLAN);
        const planEndMs = toTimestamp(row.DEV_END_PLAN);
        const actualStartMs = toTimestamp(row.DEV_START_ACTUAL);
        const actualEndMs = toTimestamp(row.DEV_END_ACTUAL);

        const hasPlan = planStartMs !== null || planEndMs !== null;
        const hasActual = actualStartMs !== null || actualEndMs !== null;
        const hasSchedule = hasPlan || hasActual;

        if (hasSchedule) scheduledCount += 1;
        else unscheduledCount += 1;

        const pStart = planStartMs ?? planEndMs;
        const pEnd = planEndMs ?? planStartMs;
        const aStart = actualStartMs ?? actualEndMs;
        const aEnd =
            actualEndMs ??
            (actualStartMs !== null
                ? Math.max(actualStartMs, todayMs ?? actualStartMs)
                : null);

        [pStart, pEnd, aStart, aEnd].forEach((ts) => {
            if (ts !== null) allDates.push(ts);
        });

        return {
            row,
            hasSchedule,
            pStart,
            pEnd,
            aStart,
            aEnd,
            sortKey: pStart ?? aStart ?? Number.MAX_SAFE_INTEGER,
        };
    });

    const onTrackCount = Math.max(0, scheduledCount - overdueCount);
    $('#schedule-hours-summary').text(
        `${showDigits(totalPlanHours, 1)} / ${showDigits(totalActualHours, 1)} Hrs`,
    );
    if (totalPlanHours > 0) {
        const utilPct = (totalActualHours / totalPlanHours) * 100;
        $('#schedule-hours-ratio').text(
            `Utilization: ${showDigits(utilPct, 1)}%`,
        );
    } else {
        $('#schedule-hours-ratio').text('Utilization: -');
    }
    $('#schedule-ontrack-count').text(showDigits(onTrackCount, 0));
    $('#schedule-overdue-count').text(showDigits(overdueCount, 0));
    $('#schedule-unscheduled-note').text(
        `Unscheduled: ${showDigits(unscheduledCount, 0)}`,
    );

    let minMs = allDates.length ? Math.min(...allDates) : null;
    let maxMs = allDates.length ? Math.max(...allDates) : null;

    if (minMs !== null && maxMs !== null) {
        if (maxMs - minMs < DAY_MS * 7) {
            minMs -= DAY_MS * 3;
            maxMs += DAY_MS * 4;
        }
        $('#schedule-window-range').text(
            `${formatDate(new Date(minMs).toISOString().slice(0, 10), 'DD MMM YY')} – ${formatDate(new Date(maxMs).toISOString().slice(0, 10), 'DD MMM YY')}`,
        );
    } else {
        $('#schedule-window-range').text('-');
    }

    const $scaleHeader = $('#schedule-scale-header');
    const ticks =
        minMs !== null && maxMs !== null ? buildScaleTicks(minMs, maxMs, 4) : [];
    if (ticks.length) {
        $scaleHeader.html(`
            <div class="flex flex-col gap-1">
                <span>Timeline</span>
                <div class="flex items-center justify-between text-xs font-normal font-mono text-base-content/65">
                    ${ticks.map((t) => `<span>${escapeHtml(t.label)}</span>`).join('')}
                </div>
            </div>
        `);
    } else {
        $scaleHeader.text('Timeline');
    }

    const $tbody = $('#schedule-timeline-tbody').empty();
    if (!enriched.length) {
        $tbody.html(
            '<tr><td colspan="5" class="text-center py-6 text-base-content/60">ไม่มีข้อมูลแผนเวลาตามเงื่อนไขที่เลือก</td></tr>',
        );
        return;
    }

    const spanMs = minMs !== null && maxMs !== null ? Math.max(DAY_MS, maxMs - minMs) : DAY_MS;
    const todayInWindow =
        minMs !== null &&
        maxMs !== null &&
        todayMs !== null &&
        todayMs >= minMs &&
        todayMs <= maxMs;
    const todayPct = todayInWindow
        ? clampPct(((todayMs - minMs) / spanMs) * 100)
        : null;

    enriched.sort((a, b) => {
        if (a.sortKey !== b.sortKey) return a.sortKey - b.sortKey;
        return String(a.row.FORM_NO || '').localeCompare(
            String(b.row.FORM_NO || ''),
        );
    });

    const rowMap = new Map();

    enriched.forEach((item, idx) => {
        const { row, hasSchedule, pStart, pEnd, aStart, aEnd } = item;
        const rowKey = String(idx);
        rowMap.set(rowKey, row);

        const isForm1 = Number(row.CATEGORY) === 1;
        const sourceBadge = isForm1
            ? '<span class="badge badge-sm badge-secondary text-white font-mono">IS-FORM1</span>'
            : '<span class="badge badge-sm badge-primary text-white font-mono">IS-DEV</span>';
        const href = buildFormViewUrl(row, empNo);

        const deptName = row.ORG?.deptName || row.ORG?.deptCode || '-';
        const devs = Array.isArray(row.DEVELOPERS) ? row.DEVELOPERS : [];
        const devNames = devs.length
            ? devs.map((d) => d.name || d.empNo).join(', ')
            : 'Unassigned';

        const planPeriod = fmtPeriod(row.DEV_START_PLAN, row.DEV_END_PLAN);
        const actualPeriod = fmtPeriod(
            row.DEV_START_ACTUAL,
            row.DEV_END_ACTUAL,
        );

        let timelineHtml =
            '<div class="text-xs text-base-content/50 italic py-2">ยังไม่มีกำหนดการพัฒนา (Unscheduled)</div>';

        if (hasSchedule && minMs !== null && maxMs !== null) {
            let planBarHtml = '';
            if (pStart !== null && pEnd !== null) {
                const left = clampPct(((pStart - minMs) / spanMs) * 100);
                const rawWidth =
                    ((Math.max(pEnd, pStart) - pStart + DAY_MS) / spanMs) * 100;
                const width = Math.max(2, Math.min(100 - left, rawWidth));
                planBarHtml = `<div class="absolute top-1 h-3 rounded-sm bg-primary/75"
                    style="left: ${left.toFixed(2)}%; width: ${width.toFixed(2)}%"
                    title="Plan: ${escapeHtml(planPeriod)}"></div>`;
            }

            let actualBarHtml = '';
            if (aStart !== null && aEnd !== null) {
                const left = clampPct(((aStart - minMs) / spanMs) * 100);
                const rawWidth =
                    ((Math.max(aEnd, aStart) - aStart + DAY_MS) / spanMs) * 100;
                const width = Math.max(2, Math.min(100 - left, rawWidth));
                const actualCls = row.IS_OVERDUE ? 'bg-error' : 'bg-success';
                actualBarHtml = `<div class="absolute bottom-1 h-3 rounded-sm ${actualCls}"
                    style="left: ${left.toFixed(2)}%; width: ${width.toFixed(2)}%"
                    title="Actual: ${escapeHtml(actualPeriod)}"></div>`;
            }

            const todayLineHtml =
                todayPct !== null
                    ? `<div class="absolute top-0 bottom-0 w-0.5 bg-error/80 pointer-events-none"
                        style="left: ${todayPct.toFixed(2)}%" title="Today"></div>`
                    : '';

            timelineHtml = `
                <div class="relative h-9 bg-base-200/60 border border-base-300/70 rounded overflow-hidden">
                    <div class="absolute inset-y-0 left-1/4 border-l border-base-300/50 pointer-events-none"></div>
                    <div class="absolute inset-y-0 left-2/4 border-l border-base-300/50 pointer-events-none"></div>
                    <div class="absolute inset-y-0 left-3/4 border-l border-base-300/50 pointer-events-none"></div>
                    ${planBarHtml}
                    ${actualBarHtml}
                    ${todayLineHtml}
                </div>
            `;
        }

        $tbody.append(`
            <tr class="hover">
                <td class="align-top">
                    <div class="flex flex-wrap items-center gap-1.5">
                        <a href="${escapeHtml(href)}" target="_blank" rel="noopener"
                            class="link link-primary font-mono font-semibold hover:underline">${escapeHtml(row.FORM_NO || '-')}</a>
                        ${sourceBadge}
                    </div>
                    <div class="font-semibold text-base-content mt-0.5">${escapeHtml(row.SYSTEMNAME || '-')}</div>
                    <div class="text-xs text-base-content/70 line-clamp-1">${escapeHtml(row.TITLE || '')}</div>
                    ${renderStatusBadge(row)}
                </td>
                <td class="align-top">
                    <div class="font-semibold">${escapeHtml(deptName)}</div>
                    <div class="text-xs text-base-content/70 mt-0.5">${escapeHtml(devNames)}</div>
                </td>
                <td class="align-top font-mono text-xs text-nowrap">
                    <div><span class="text-primary font-semibold">P:</span> ${escapeHtml(planPeriod)}</div>
                    <div class="mt-0.5"><span class="text-success font-semibold">A:</span> ${escapeHtml(actualPeriod)}</div>
                    <div class="mt-0.5 text-base-content/70">Hrs: ${showDigits(row.DEV_PLAN_HOURS || 0, 1)} / ${showDigits(row.DEV_ACTUAL_HOURS || 0, 1)}</div>
                </td>
                <td class="align-middle">${timelineHtml}</td>
                <td class="align-top text-center">
                    <button type="button" class="btn btn-sm btn-outline btn-primary btn-schedule-detail"
                        data-row-key="${rowKey}">
                        <i class="fi fi-rr-eye text-sm"></i>
                        <span>Detail</span>
                    </button>
                </td>
            </tr>
        `);
    });

    $tbody
        .off('click', '.btn-schedule-detail')
        .on('click', '.btn-schedule-detail', function () {
            const key = String($(this).data('row-key'));
            const rowData = rowMap.get(key);
            if (rowData && typeof onOpenDetail === 'function') {
                onOpenDetail(rowData);
            }
        });
}
