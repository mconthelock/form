import '@flaticon/flaticon-uicons/css/all/all.css';
import { fetchMsgErr } from '@amec/webasset/api/fetch-utils';
import { formatNumber } from '@amec/webasset/utils';
import {
    escapeHtml,
    formatDisplayDate,
    getGateQueryPayload,
    renderEmployeeBadge,
    renderGateAttachments,
    renderGateHeader,
    renderGateReference,
    renderRefChips,
    setupGateApproval,
    showGateLoadError,
} from '../gate-shared.js';
import {
    DEFAULT_RLS_MST,
    RELEASE_TYPE_LABELS,
    searchFormIsRls,
} from './data.js';

function populateReleaseFields(row) {
    $('#rls-title-view').text(row.RELEASE_TITLE || row.TITLE || '-');

    const typeKey = String(row.RELEASE_TYPE ?? '').trim();
    const typeLabel =
        row.RELEASE_TYPE_NAME ||
        RELEASE_TYPE_LABELS[typeKey] ||
        typeKey ||
        '-';
    $('#rls-type-view').html(
        typeLabel !== '-'
            ? `<span class="badge badge-sm badge-primary badge-outline">${escapeHtml(typeLabel)}</span>`
            : '-',
    );

    $('#rls-date-view').text(formatDisplayDate(row.RELEASE_DATE));
    $('#rls-start-date-view').text(formatDisplayDate(row.ACTUAL_START_DATE));
    $('#rls-finish-date-view').text(formatDisplayDate(row.ACTUAL_FINISH_DATE));

    const devHours = row.DEV_HOURS;
    $('#rls-dev-hours-view').text(
        devHours !== undefined && devHours !== null && String(devHours) !== ''
            ? `${formatNumber(Number(devHours))} Hrs`
            : '-',
    );

    $('#rls-notes-view').text(row.RELEASE_NOTES || '-');
    $('#rls-remark-view').text(row.REMARK || '-');
    $('#rls-before-view').text(row.BEFORE_RELEASE || '-');
    $('#rls-after-view').text(row.AFTER_RELEASE || '-');

    renderRefChips(
        '#rls-spec-refs-view',
        row.SPEC_REFS || row.specRefs,
        'ไม่มีรายการ IS-SPEC อ้างอิง',
    );
    renderRefChips(
        '#rls-uat-refs-view',
        row.UAT_REFS || row.uatRefs,
        'ไม่มีรายการ IS-UAT อ้างอิง',
    );

    const files = row.files || row.attachments || [];
    renderGateAttachments('#rls-attachments-view', files);
}

async function initReleaseViewPage() {
    const payload = getGateQueryPayload();
    const empNo = payload.EMPNO;

    let row = null;
    try {
        row = await searchFormIsRls(payload);
    } catch (err) {
        console.error('Failed to load IS-RLS:', err);
        await renderGateHeader(null, DEFAULT_RLS_MST);
        showGateLoadError(
            fetchMsgErr(err) || 'ไม่สามารถโหลดข้อมูลเอกสาร IS-RLS ได้',
        );
        return;
    }

    if (!row) {
        await renderGateHeader(null, DEFAULT_RLS_MST);
        showGateLoadError('ไม่พบข้อมูลเอกสาร IS-RLS ที่ระบุ');
        return;
    }

    const formObj = await renderGateHeader(row, DEFAULT_RLS_MST);
    renderGateReference(row, empNo);

    await Promise.all([
        renderEmployeeBadge('#rls-developer-view', row.DEVELOPER || row.DEV_PIC),
        renderEmployeeBadge('#rls-releaser-view', row.RELEASER),
    ]);

    populateReleaseFields(row);

    await setupGateApproval({
        formObj,
        empNo,
        formLabel: 'IS-RLS (Release Report)',
        allowReturn: true,
    });
}

$(document).ready(async function () {
    await initReleaseViewPage();
});
