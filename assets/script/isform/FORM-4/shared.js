import { formatDate } from '@amec/webasset/dayjs';
import { intVal, showDigits } from '@amec/webasset/utils';
import { DEFAULT_BENEFIT_MASTER } from '../IS-DEV/benefit.js';

export function escapeHtml(value) {
    return $('<div>')
        .text(value ?? '')
        .html();
}

export function getForm4Keys() {
    return {
        NFRMNO: intVal($('#form-no').val() || $('.form-info').attr('frmno')),
        VORGNO: String($('#org-no').val() || $('.form-info').attr('orgno') || '').trim(),
        CYEAR: String($('#cyear').val() || $('.form-info').attr('cyear') || '').trim(),
        CYEAR2: String($('#cyear2').val() || $('.form-info').attr('cyear2') || '').trim(),
        NRUNNO: intVal($('#run-no').val() || $('.form-info').attr('runno')),
        EMPNO: String($('#empno').val() || $('.form-info').attr('empno') || '').trim(),
    };
}

export function formatFormNo(form, fallbackVaname = 'IS-FORM4') {
    if (!form) return '-';
    const vaname = String(form?.formmst?.VANAME || fallbackVaname).trim();
    const cyear2 = String(form?.CYEAR2 ?? '').trim();
    const yy = cyear2.length >= 2 ? cyear2.slice(-2) : cyear2;
    const runNo = String(form?.NRUNNO ?? '').padStart(6, '0');
    return `${vaname}${yy}-${runNo}`;
}

export function renderReferenceProject(row) {
    const f1 = row?.form1;
    if (!f1) return;

    const form1No = formatFormNo(f1.form || f1, 'IS-DEV');
    $('#f4-ref-form1-no').text(form1No);
    $('#f4-ref-system').text(f1.SYSTEMNAME || '-');
    $('#f4-ref-title').text(f1.TITLE || '-');

    const completedAt = row.PROJECT_COMPLETED_AT || f1.DEV_END_ACTUAL;
    $('#f4-ref-completed-at').text(
        completedAt ? formatDate(completedAt, 'DD/MM/YYYY') : '-',
    );

    const reqUser = f1.requester;
    const reqEmp = String(f1.REQ_PIC || f1.form?.VREQNO || '').trim();
    $('#f4-ref-requester').text(
        reqUser?.SNAME ? `${reqUser.SNAME} (${reqEmp})` : reqEmp || '-',
    );

    const f1Page = String(
        f1.form?.VFORMPAGE || f1.form?.formmst?.VFORMPAGE || '',
    ).trim();
    if (f1Page) {
        const sep = f1Page.includes('?') ? '&' : '?';
        const url = `${f1Page}${sep}no=${f1.NFRMNO}&orgNo=${f1.VORGNO}&y=${f1.CYEAR}&y2=${f1.CYEAR2}&runNo=${f1.NRUNNO}`;
        $('#f4-ref-form1-link').attr('href', url).removeClass('hidden');
    }
}

export function renderFinancialSummary(row) {
    const fin = row?.financials || {};
    const totalDevHours = Number(row.TOTAL_DEV_HOURS ?? fin.totalDevHours ?? 0);
    const devLaborCost = Number(row.DEV_LABOR_COST ?? fin.devLaborCost ?? 0);
    const investmentCost = Number(row.INVESTMENT_COST ?? fin.investmentCost ?? 0);
    const totalProjectCost = Number(
        row.TOTAL_PROJECT_COST ?? fin.totalProjectCost ?? devLaborCost + investmentCost,
    );
    const estBenefitKB = Number(row.EST_BENEFIT_KBAHT ?? fin.estBenefitKBaht ?? 0);
    const estNetKB = Number(
        row.EST_NET_BENEFIT_KBAHT ?? fin.estNetBenefitKBaht ?? estBenefitKB - totalProjectCost / 1000,
    );

    $('#f4-kpi-dev-cost').text(`${showDigits(devLaborCost, 2)} Baht`);
    $('#f4-kpi-dev-hours').text(
        `${showDigits(totalDevHours, 2)} Hrs (${showDigits(devLaborCost / 1000, 2)} KBath)`,
    );

    $('#f4-kpi-investment').text(`${showDigits(investmentCost, 2)} Baht`);
    $('#f4-kpi-investment-kb').text(`${showDigits(investmentCost / 1000, 2)} KBath`);

    $('#f4-kpi-total-cost').text(`${showDigits(totalProjectCost, 2)} Baht`);
    $('#f4-kpi-total-cost-kb').text(`${showDigits(totalProjectCost / 1000, 2)} KBath`);

    $('#f4-kpi-est-benefit').text(`${showDigits(estBenefitKB, 2)} KBath`);
    $('#f4-kpi-est-benefit-baht').text(`${showDigits(estBenefitKB * 1000, 2)} Baht`);

    $('#f4-kpi-est-net').text(`${showDigits(estNetKB, 2)} KBath`);
    $('#f4-kpi-est-net-baht').text(`${showDigits(estNetKB * 1000, 2)} Baht`);
    applyNetCardStyle('#f4-kpi-est-net-card', estNetKB);

    renderDeveloperTable(fin.developerBreakdown || []);
    renderInvestmentTable(row?.form1?.investments || []);
}

export function applyNetCardStyle(selector, value) {
    const $card = $(selector);
    $card.removeClass(
        'border-emerald-300 bg-emerald-50 border-rose-300 bg-rose-50',
    );
    $card.find('span').removeClass(
        'text-emerald-800 text-emerald-900 text-emerald-700 text-rose-800 text-rose-900 text-rose-700',
    );
    if (Number(value) >= 0) {
        $card.addClass('border-emerald-300 bg-emerald-50');
        $card.find('span').eq(0).addClass('text-emerald-800');
        $card.find('span').eq(1).addClass('text-emerald-900');
        $card.find('span').eq(2).addClass('text-emerald-700');
    } else {
        $card.addClass('border-rose-300 bg-rose-50');
        $card.find('span').eq(0).addClass('text-rose-800');
        $card.find('span').eq(1).addClass('text-rose-900');
        $card.find('span').eq(2).addClass('text-rose-700');
    }
}

function renderDeveloperTable(devs) {
    const $tbody = $('#f4-table-developers tbody').empty();
    if (!Array.isArray(devs) || devs.length === 0) {
        $tbody.html(
            '<tr><td colspan="8" class="text-center text-gray-500 py-4">ไม่พบข้อมูล Developer</td></tr>',
        );
        return;
    }

    let sumPlan = 0;
    let sumActual = 0;
    let sumCost = 0;

    devs.forEach((d, idx) => {
        const plan = Number(d.DEV_PLANTIME) || 0;
        const actual = Number(d.DEV_ACTUALTIME) || 0;
        const rate = Number(d.LABOR_RATE) || 0;
        const cost = Number(d.LABOR_COST) || 0;
        sumPlan += plan;
        sumActual += actual;
        sumCost += cost;

        $tbody.append(`
            <tr>
                <td class="text-center">${idx + 1}</td>
                <td>${escapeHtml(d.DEV_NAME)} <span class="text-xs text-gray-500">(${escapeHtml(d.DEV_PIC)})</span></td>
                <td>${escapeHtml(d.DEV_TITLE || '-')}</td>
                <td>${escapeHtml(d.POSITION_NAME || d.POSITION_CODE || '-')}</td>
                <td class="text-right font-mono">${showDigits(plan, 2)}</td>
                <td class="text-right font-mono font-semibold">${showDigits(actual, 2)}</td>
                <td class="text-right font-mono">${showDigits(rate, 2)}</td>
                <td class="text-right font-mono font-semibold">${showDigits(cost, 2)}</td>
            </tr>
        `);
    });

    $('#f4-dev-total-plan').text(showDigits(sumPlan, 2));
    $('#f4-dev-total-actual').text(showDigits(sumActual, 2));
    $('#f4-dev-total-cost').text(showDigits(sumCost, 2));
}

function renderInvestmentTable(investments) {
    const $tbody = $('#f4-table-investments tbody').empty();
    if (!Array.isArray(investments) || investments.length === 0) {
        $tbody.html(
            '<tr><td colspan="5" class="text-center text-gray-500 py-4">ไม่มีรายการลงทุนเพิ่มเติม (0.00 Baht)</td></tr>',
        );
        $('#f4-inv-total-cost').text('0.00');
        return;
    }

    let sumTotal = 0;
    investments.forEach((inv, idx) => {
        const qty = Number(inv.QTY) || 0;
        const price = Number(inv.PRICE) || 0;
        const total = Number(inv.TOTAL_COST ?? qty * price) || 0;
        sumTotal += total;

        $tbody.append(`
            <tr>
                <td class="text-center">${idx + 1}</td>
                <td>${escapeHtml(inv.DEVICE_NAME || inv.DEVICE || '-')}</td>
                <td class="text-right font-mono">${showDigits(qty, 0)}</td>
                <td class="text-right font-mono">${showDigits(price, 2)}</td>
                <td class="text-right font-mono font-semibold">${showDigits(total, 2)}</td>
            </tr>
        `);
    });

    $('#f4-inv-total-cost').text(showDigits(sumTotal, 2));
}

export function renderActualBenefitTable(row, editable) {
    const savedMap = new Map();
    for (const item of row?.actualBenefits || []) {
        savedMap.set(Number(item.BENEFIT_TYPE), item);
    }
    const estMap = row?.financials?.estBenefitByType || {};

    const rowsHtml = [];
    let i = 0;
    while (i < DEFAULT_BENEFIT_MASTER.length) {
        const groupName = DEFAULT_BENEFIT_MASTER[i].GROUP_NAME;
        let span = 1;
        if (groupName) {
            while (
                i + span < DEFAULT_BENEFIT_MASTER.length &&
                DEFAULT_BENEFIT_MASTER[i + span].GROUP_NAME === groupName
            ) {
                span++;
            }
        }

        for (let offset = 0; offset < span; offset++) {
            const item = DEFAULT_BENEFIT_MASTER[i + offset];
            const saved = savedMap.get(item.BENEFIT_ID);
            const estVal = Number(
                saved?.EST_BENEFIT_KBAHT ?? estMap[item.BENEFIT_ID] ?? 0,
            );
            const actVal = Number(saved?.ACTUAL_BENEFIT_KBAHT ?? 0);
            const remark = saved?.REMARK ?? '';
            const variance = actVal - estVal;

            const labelCells = !groupName
                ? `<th colspan="2" class="text-left font-medium">${escapeHtml(item.ITEM_NAME)}</th>`
                : offset === 0
                  ? `<th rowspan="${span}" class="text-left font-semibold bg-gray-50">${escapeHtml(groupName)}</th><th class="text-left font-medium">${escapeHtml(item.ITEM_NAME)}</th>`
                  : `<th class="text-left font-medium">${escapeHtml(item.ITEM_NAME)}</th>`;

            const roAttr = editable ? '' : 'readonly';
            const inputCls = editable
                ? 'input input-bordered input-sm w-full text-right font-mono f4-actual-input'
                : 'input input-ghost input-sm w-full text-right font-mono f4-actual-input';
            const remarkCls = editable
                ? 'input input-bordered input-sm w-full f4-actual-remark'
                : 'input input-ghost input-sm w-full f4-actual-remark';

            rowsHtml.push(`
                <tr data-benefit-type="${item.BENEFIT_ID}" data-est="${estVal}">
                    ${labelCells}
                    <td class="text-right font-mono">${showDigits(estVal, 2)}</td>
                    <td>
                        <input type="number" step="0.01" class="${inputCls}" value="${actVal}" ${roAttr}>
                    </td>
                    <td class="text-right font-mono f4-row-variance ${variance >= 0 ? 'text-emerald-700' : 'text-rose-700'}">
                        ${showDigits(variance, 2)}
                    </td>
                    <td>
                        <input type="text" class="${remarkCls}" value="${escapeHtml(remark)}" placeholder="${editable ? 'หมายเหตุ...' : ''}" ${roAttr}>
                    </td>
                </tr>
            `);
        }

        i += span;
    }

    $('#f4-table-actual-benefit tbody').html(rowsHtml.join(''));
    recalculateActualSummary(row);
}

export function recalculateActualSummary(row) {
    let totalEst = 0;
    let totalActual = 0;

    $('#f4-table-actual-benefit tbody tr').each(function () {
        const $tr = $(this);
        const est = Number($tr.data('est')) || 0;
        const actual = parseFloat($tr.find('.f4-actual-input').val()) || 0;
        const diff = actual - est;

        totalEst += est;
        totalActual += actual;

        $tr.find('.f4-row-variance')
            .text(showDigits(diff, 2))
            .toggleClass('text-emerald-700', diff >= 0)
            .toggleClass('text-rose-700', diff < 0);
    });

    const totalCostBaht = Number(row?.TOTAL_PROJECT_COST ?? 0);
    const totalCostKB = totalCostBaht / 1000;
    const totalVariance = totalActual - totalEst;
    const actualNetKB = totalActual - totalCostKB;

    $('#f4-ben-total-est').text(showDigits(totalEst, 2));
    $('#f4-ben-total-actual').text(showDigits(totalActual, 2));
    $('#f4-ben-total-var')
        .text(showDigits(totalVariance, 2))
        .toggleClass('text-emerald-700', totalVariance >= 0)
        .toggleClass('text-rose-700', totalVariance < 0);

    $('#f4-sum-actual-kb').text(`${showDigits(totalActual, 2)} KBath`);
    $('#f4-sum-actual-baht').text(`${showDigits(totalActual * 1000, 2)} Baht`);

    $('#f4-sum-actual-net-kb').text(`${showDigits(actualNetKB, 2)} KBath`);
    $('#f4-sum-actual-net-baht').text(`${showDigits(actualNetKB * 1000, 2)} Baht`);
    applyNetCardStyle('#f4-sum-actual-net-card', actualNetKB);

    $('#f4-sum-variance-kb').text(`${showDigits(totalVariance, 2)} KBath`);
    const varPctText =
        totalEst !== 0
            ? `${showDigits((totalVariance / Math.abs(totalEst)) * 100, 1)}% เทียบ Estimated`
            : 'ไม่มีค่า Estimated อ้างอิง';
    $('#f4-sum-variance-pct').text(varPctText);

    if (totalCostKB > 0) {
        const roiPct = (actualNetKB / totalCostKB) * 100;
        $('#f4-sum-actual-roi').text(`${showDigits(roiPct, 1)}%`);
    } else if (totalActual > 0) {
        $('#f4-sum-actual-roi').text('Direct Saving');
    } else {
        $('#f4-sum-actual-roi').text('-');
    }

    return {
        totalEst,
        totalActual,
        actualNetKB,
    };
}

export function collectActualBenefitsPayload() {
    const items = [];
    $('#f4-table-actual-benefit tbody tr').each(function () {
        const $tr = $(this);
        const benefitType = intVal($tr.data('benefit-type'));
        if (!benefitType) return;
        items.push({
            BENEFIT_TYPE: benefitType,
            EST_BENEFIT_KBAHT: Number($tr.data('est')) || 0,
            ACTUAL_BENEFIT_KBAHT: parseFloat($tr.find('.f4-actual-input').val()) || 0,
            REMARK: String($tr.find('.f4-actual-remark').val() || '').trim() || undefined,
        });
    });
    return items;
}
