import '@flaticon/flaticon-uicons/css/all/all.css';
import { fetchMsgErr } from '@amec/webasset/api/fetch-utils';
import { showMessage } from '@amec/webasset/utils';
import {
    escapeHtml,
    formatDisplayDate,
    formatTextWithBr,
    getGateQueryPayload,
    isCurrentUserApprover,
    normalizeGateRecord,
    parseJsonArray,
    renderEmployeeList,
    renderGateAttachments,
    renderGateHeader,
    renderGateReference,
    renderRefChips,
    setupGateApproval,
    showGateLoadError,
} from '../gate-shared.js';
import {
    DEFAULT_UAT_MST,
    getFormIsUat,
    saveTestResultIsUat,
} from './data.js';

const ENV_LABELS = {
    UAT: 'UAT / Staging',
    DEV: 'Development',
    PROD_PILOT: 'Production (Pilot)',
};

let canEditTest = false;

function normalizeTestCases(row) {
    const raw =
        row?.checksheets ??
        row?.CHECKSHEETS ??
        row?.CHECKSHEET_ITEMS ??
        row?.testcases ??
        row?.TESTCASES ??
        row?.items ??
        [];
    const list = parseJsonArray(raw);
    return list.map((tc, idx) => ({
        id: tc.TC_ID ?? tc.ID ?? tc.SEQ ?? tc.id ?? '',
        no:
            String(tc.ITEM_NO || tc.TC_NO || tc.no || '').trim() ||
            `TC-${String(idx + 1).padStart(2, '0')}`,
        module: tc.MAIN_TOPIC || tc.MODULE || tc.module || '',
        scenario: tc.SCENARIO || tc.TEST_CASE || tc.scenario || '-',
        steps: tc.TEST_STEPS || tc.steps || '',
        expected: tc.EXPECTED_RESULT || tc.expected || '-',
        actual: tc.ACTUAL_RESULT ?? tc.actual ?? '',
        result: String(
            tc.TEST_RESULT || tc.RESULT || tc.result || 'PENDING',
        ).toUpperCase(),
        remark: tc.REMARK ?? tc.remark ?? '',
        evidenceUrl: tc.EVIDENCE_URL ?? tc.EVIDENCE ?? tc.evidenceUrl ?? '',
        evidenceName: tc.EVIDENCE_NAME ?? tc.evidenceName ?? 'ดูไฟล์หลักฐาน',
    }));
}

function renderEnvCell(row) {
    const rawEnv = String(row.TEST_ENV || row.TEST_URL || '').trim();
    const envLabel = ENV_LABELS[row.ENVIRONMENT] || row.ENVIRONMENT || '';

    if (rawEnv && /^https?:\/\//i.test(rawEnv)) {
        const prefix = envLabel
            ? `<span class="badge badge-sm badge-outline mr-2">${escapeHtml(envLabel)}</span>`
            : '';
        $('#uat-env-view').html(
            `${prefix}<a href="${escapeHtml(rawEnv)}" target="_blank" rel="noopener noreferrer" class="link link-primary break-all">${escapeHtml(rawEnv)}</a>`,
        );
    } else if (rawEnv || envLabel) {
        $('#uat-env-view').text(
            [envLabel, rawEnv].filter(Boolean).join(' — '),
        );
    } else {
        $('#uat-env-view').text('-');
    }
}

function getRowResult($row) {
    if (!canEditTest) {
        return String(
            $row.find('.tc-result-readonly').data('result') || 'PENDING',
        );
    }
    return String($row.find('.tc-result:checked').val() || 'PENDING');
}

function renderTestCasesTable(testcases, editable) {
    const $tbody = $('#table-uat-execution tbody').empty();
    if (!Array.isArray(testcases) || testcases.length === 0) {
        $tbody.html(
            '<tr><td colspan="7" class="text-center py-6 text-gray-400">ไม่มีรายการทดสอบใน Checksheet</td></tr>',
        );
        return;
    }

    const statusBadgeMap = {
        PASS: '<span class="badge badge-sm badge-success text-white">Pass</span>',
        FAIL: '<span class="badge badge-sm badge-error text-white">Fail</span>',
        PENDING: '<span class="badge badge-sm badge-warning">Pending</span>',
    };

    testcases.forEach((tc, idx) => {
        const actualCell = editable
            ? `<textarea class="textarea textarea-bordered textarea-sm w-full tc-actual" rows="2" placeholder="ระบุผลลัพธ์ที่ได้จริง">${escapeHtml(tc.actual)}</textarea>`
            : `<div class="text-sm">${formatTextWithBr(tc.actual)}</div>`;

        const radioName = `tc_result_${idx}`;
        const statusCell = editable
            ? `<div class="flex flex-col gap-1.5 items-start">
                    <label class="inline-flex items-center gap-2 cursor-pointer text-sm">
                        <input type="radio" name="${radioName}" value="PASS" class="radio radio-sm radio-success tc-result" ${tc.result === 'PASS' ? 'checked' : ''} />
                        <span class="text-success font-medium">Pass</span>
                    </label>
                    <label class="inline-flex items-center gap-2 cursor-pointer text-sm">
                        <input type="radio" name="${radioName}" value="FAIL" class="radio radio-sm radio-error tc-result" ${tc.result === 'FAIL' ? 'checked' : ''} />
                        <span class="text-error font-medium">Fail</span>
                    </label>
                    <label class="inline-flex items-center gap-2 cursor-pointer text-sm">
                        <input type="radio" name="${radioName}" value="PENDING" class="radio radio-sm radio-warning tc-result" ${tc.result !== 'PASS' && tc.result !== 'FAIL' ? 'checked' : ''} />
                        <span class="text-warning font-medium">Pending</span>
                    </label>
               </div>`
            : `<div class="tc-result-readonly" data-result="${escapeHtml(tc.result)}">${statusBadgeMap[tc.result] || statusBadgeMap.PENDING}</div>`;

        const existingEvidence = tc.evidenceUrl
            ? `<div class="mb-1"><a href="${escapeHtml(tc.evidenceUrl)}" target="_blank" rel="noopener noreferrer" class="link link-primary text-xs">${escapeHtml(tc.evidenceName)}</a></div>`
            : '';

        const evidenceCell = editable
            ? `${existingEvidence}<input type="file" class="file-input file-input-sm w-full tc-evidence" />`
            : existingEvidence || '<span class="text-sm text-gray-400">-</span>';

        const remarkCell = editable
            ? `<textarea class="textarea textarea-bordered textarea-sm w-full tc-remark" rows="2" placeholder="หมายเหตุ / ปัญหาที่พบ">${escapeHtml(tc.remark)}</textarea>`
            : `<div class="text-sm">${formatTextWithBr(tc.remark)}</div>`;

        const moduleTag = tc.module
            ? `<div class="mb-1"><span class="badge badge-sm badge-ghost font-mono">${escapeHtml(tc.module)}</span></div>`
            : '';

        $tbody.append(`
            <tr class="align-top" data-tc-id="${escapeHtml(tc.id)}" data-tc-no="${escapeHtml(tc.no)}">
                <td class="text-center font-mono font-semibold text-primary">${escapeHtml(tc.no)}</td>
                <td class="text-sm">
                    ${moduleTag}
                    <div class="font-semibold text-gray-800">${formatTextWithBr(tc.scenario)}</div>
                    ${tc.steps ? `<div class="text-xs text-gray-500 mt-1">${formatTextWithBr(tc.steps)}</div>` : ''}
                </td>
                <td class="text-sm text-gray-700">${formatTextWithBr(tc.expected)}</td>
                <td>${actualCell}</td>
                <td class="text-center">${statusCell}</td>
                <td>${evidenceCell}</td>
                <td>${remarkCell}</td>
            </tr>
        `);
    });
}

function updateStats() {
    const $rows = $('#table-uat-execution tbody tr[data-tc-no]');
    const total = $rows.length;
    let pass = 0;
    let fail = 0;
    let pending = 0;

    $rows.each(function () {
        const val = getRowResult($(this));
        if (val === 'PASS') pass++;
        else if (val === 'FAIL') fail++;
        else pending++;
    });

    const rate = total > 0 ? Math.round((pass / total) * 100) : 0;
    $('#stat-total').text(total);
    $('#stat-pass').text(pass);
    $('#stat-fail').text(fail);
    $('#stat-pending').text(pending);
    $('#stat-rate').text(`${rate}%`);
    $('#stat-progress').val(rate);
}

function buildTestResultFormData() {
    const payload = getGateQueryPayload();
    const fd = new FormData();
    Object.entries(payload).forEach(([k, v]) => fd.append(k, String(v ?? '')));

    $('#table-uat-execution tbody tr[data-tc-no]').each(function (i) {
        const tcId = $(this).attr('data-tc-id') || '';
        const tcNo = $(this).attr('data-tc-no') || '';
        if (tcId) fd.append(`testcases[${i}][TC_ID]`, tcId);
        fd.append(`testcases[${i}][TC_NO]`, tcNo);
        fd.append(
            `testcases[${i}][ACTUAL_RESULT]`,
            $(this).find('.tc-actual').val() ?? '',
        );
        fd.append(
            `testcases[${i}][RESULT]`,
            getRowResult($(this)),
        );
        fd.append(
            `testcases[${i}][REMARK]`,
            $(this).find('.tc-remark').val() ?? '',
        );

        const fileInput = $(this).find('.tc-evidence')[0];
        if (fileInput?.files?.length > 0) {
            fd.append(`evidence[${i}]`, fileInput.files[0]);
        }
    });

    return fd;
}

async function saveTestProgress({ silent = false } = {}) {
    const fd = buildTestResultFormData();
    const res = await saveTestResultIsUat(fd);
    if (res && res.status === false) {
        throw new Error(res.message || 'ไม่สามารถบันทึกผลการทดสอบได้');
    }
    if (!silent) {
        await showMessage('บันทึกผลการทดสอบเรียบร้อยแล้ว', 'success');
    }
}

async function initUatViewPage() {
    const payload = getGateQueryPayload();
    const empNo = payload.EMPNO;

    let rawData = null;
    try {
        rawData = await getFormIsUat(payload);
    } catch (err) {
        console.error('Failed to load IS-UAT:', err);
        await renderGateHeader(null, DEFAULT_UAT_MST);
        showGateLoadError(
            fetchMsgErr(err) || 'ไม่สามารถโหลดข้อมูลเอกสาร IS-UAT ได้',
        );
        $('#table-uat-execution tbody').html(
            '<tr><td colspan="7" class="text-center py-6 text-error">ไม่สามารถโหลดข้อมูล UAT ได้</td></tr>',
        );
        return;
    }

    const row = normalizeGateRecord(rawData);
    if (!row) {
        await renderGateHeader(null, DEFAULT_UAT_MST);
        showGateLoadError('ไม่พบข้อมูลเอกสาร IS-UAT ที่ระบุ');
        $('#table-uat-execution tbody').html(
            '<tr><td colspan="7" class="text-center py-6 text-gray-400">ไม่พบข้อมูลรายการทดสอบ</td></tr>',
        );
        return;
    }

    const formObj = await renderGateHeader(row, DEFAULT_UAT_MST);
    renderGateReference(row, empNo);

    // UAT Info
    $('#uat-title-view').text(row.UAT_TITLE || row.TITLE || '-');
    renderEnvCell(row);

    const startDate = formatDisplayDate(
        row.UAT_START_DATE || row.UAT_START,
        '',
    );
    const endDate = formatDisplayDate(row.UAT_END_DATE || row.UAT_END, '');
    $('#uat-period-view').text(
        startDate || endDate ? `${startDate || '-'} ~ ${endDate || '-'}` : '-',
    );

    renderRefChips(
        '#uat-spec-refs-view',
        row.SPEC_REFS || row.specRefs,
        'ไม่มีรายการ IS-SPEC อ้างอิง',
    );

    const rawTesters = row.TESTERS ?? row.testers ?? (row.TESTER ? [row.TESTER] : []);
    const testerCodes = await renderEmployeeList('#uat-testers-view', rawTesters);
    $('#uat-tester-count-badge')
        .text(`${testerCodes.length} Tester${testerCodes.length === 1 ? '' : 's'}`)
        .toggleClass('badge-success', testerCodes.length >= 1)
        .toggleClass('badge-warning', testerCodes.length === 0);

    if (row.OBJECTIVE || row.PREREQUISITE) {
        $('#uat-extra-details').removeClass('hidden');
        $('#uat-objective-view').text(row.OBJECTIVE || '-');
        $('#uat-prerequisite-view').text(row.PREREQUISITE || '-');
    }

    $('#uat-remark-view').text(row.REMARK || '-');
    renderGateAttachments('#uat-attachments-view', row.files || row.attachments || []);

    // Determine test editability
    const cst = String(formObj?.CST ?? row.CST ?? row.STATUS ?? '').trim();
    const isApprover = await isCurrentUserApprover(formObj, empNo);
    const isListedTester =
        empNo !== '' &&
        testerCodes.includes(empNo) &&
        cst !== '2' &&
        cst !== '3';

    canEditTest = isApprover || isListedTester;
    if (canEditTest) {
        $('#btn-save-test').removeClass('hidden');
    }

    const testcases = normalizeTestCases(row);
    renderTestCasesTable(testcases, canEditTest);
    updateStats();

    await setupGateApproval({
        formObj,
        empNo,
        formLabel: 'IS-UAT (User Acceptance Testing)',
        allowReturn: true,
        beforeAction: async ({ action }) => {
            const $rows = $('#table-uat-execution tbody tr[data-tc-no]');
            if (action === 'approve' && canEditTest && $rows.length > 0) {
                let hasPending = false;
                let hasFail = false;
                $rows.each(function () {
                    const val = getRowResult($(this));
                    if (val === 'PENDING') hasPending = true;
                    if (val === 'FAIL') hasFail = true;
                });

                if (hasPending) {
                    await showMessage(
                        'ยังมีรายการทดสอบที่สถานะ Pending กรุณาทดสอบให้ครบทุกรายการก่อนอนุมัติ',
                        'warning',
                    );
                    return false;
                }
                if (hasFail) {
                    await showMessage(
                        'มีรายการทดสอบที่ไม่ผ่าน (Fail) กรุณาใช้ปุ่ม Reject หรือ Return เพื่อส่งกลับแก้ไข',
                        'warning',
                    );
                    return false;
                }
            }

            if (canEditTest && $rows.length > 0) {
                try {
                    await saveTestProgress({ silent: true });
                } catch (err) {
                    await showMessage(
                        fetchMsgErr(err) ||
                            err?.message ||
                            'ไม่สามารถบันทึกผลการทดสอบก่อนอนุมัติได้',
                        'error',
                    );
                    return false;
                }
            }
            return true;
        },
    });
}

$(document).on('change', '.tc-result', function () {
    updateStats();
});

$(document).on('click', '#btn-save-test', async function () {
    const $btn = $(this);
    $btn.prop('disabled', true);
    $btn.find('.loading').removeClass('hidden');
    try {
        await saveTestProgress({ silent: false });
    } catch (err) {
        console.error('Save test result error:', err);
        await showMessage(
            fetchMsgErr(err) ||
                err?.message ||
                'เกิดข้อผิดพลาดในการบันทึกผลการทดสอบ',
            'error',
        );
    } finally {
        $btn.prop('disabled', false);
        $btn.find('.loading').addClass('hidden');
    }
});

$(document).ready(async function () {
    await initUatViewPage();
});
