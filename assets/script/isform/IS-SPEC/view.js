import '@flaticon/flaticon-uicons/css/all/all.css';
import { fetchMsgErr } from '@amec/webasset/api/fetch-utils';
import {
    escapeHtml,
    getGateFormKeys,
    getGateQueryPayload,
    renderEmployeeBadge,
    renderGateAttachments,
    renderGateHeader,
    renderGateReference,
    setupGateApproval,
    showGateLoadError,
} from '../gate-shared.js';
import {
    DEFAULT_SPEC_MST,
    SPEC_DEV_TYPE_LABELS,
    resolveDivisionLabel,
    searchFormIsSpec,
} from './data.js';

function renderSingleFile(selector, fileObj, fallbackLabel = 'ไม่มีไฟล์แนบ') {
    if (!fileObj) {
        $(selector).html(
            `<span class="text-sm text-gray-400">${escapeHtml(fallbackLabel)}</span>`,
        );
        return;
    }
    const list = Array.isArray(fileObj) ? fileObj : [fileObj];
    renderGateAttachments(selector, list);
}

function partitionSpecFiles(row) {
    const allFiles = Array.isArray(row?.files)
        ? row.files
        : Array.isArray(row?.attachments)
          ? row.attachments
          : [];

    const mainFiles = [];
    const ddFiles = [];
    const extraFiles = [];

    if (row?.SPEC_FILE_URL || row?.SPEC_FILE) {
        mainFiles.push(
            typeof row.SPEC_FILE === 'object' && row.SPEC_FILE !== null
                ? row.SPEC_FILE
                : {
                      FILE_NAME:
                          row.SPEC_FILE_NAME ||
                          row.SPEC_FILE ||
                          'Specification File',
                      FILE_URL: row.SPEC_FILE_URL || '#',
                      FILE_TYPE: 'SPEC',
                  },
        );
    }

    if (row?.DATA_DICT_FILE_URL || row?.DATA_DICT_FILE) {
        ddFiles.push(
            typeof row.DATA_DICT_FILE === 'object' &&
                row.DATA_DICT_FILE !== null
                ? row.DATA_DICT_FILE
                : {
                      FILE_NAME:
                          row.DATA_DICT_FILE_NAME ||
                          row.DATA_DICT_FILE ||
                          'Data Dictionary',
                      FILE_URL: row.DATA_DICT_FILE_URL || '#',
                      FILE_TYPE: 'DATA DICT',
                  },
        );
    }

    for (const f of allFiles) {
        const type = String(
            f?.FILE_TYPE || f?.CATEGORY || f?.FIELD_NAME || '',
        ).toUpperCase();
        if (type === 'SPEC_FILE' || type === 'SPEC') {
            mainFiles.push(f);
        } else if (
            type === 'DATA_DICT_FILE' ||
            type === 'DATA_DICT' ||
            type === 'DD'
        ) {
            ddFiles.push(f);
        } else {
            extraFiles.push(f);
        }
    }

    return { mainFiles, ddFiles, extraFiles };
}

async function populateSpecFields(row) {
    $('#spec-title-view').text(row.SPEC_TITLE || row.TITLE || '-');

    const devTypeKey = String(row.DEV_TYPE ?? '').trim();
    const devTypeLabel =
        row.DEV_TYPE_NAME || SPEC_DEV_TYPE_LABELS[devTypeKey] || devTypeKey || '-';
    $('#spec-dev-type-view').html(
        devTypeLabel !== '-'
            ? `<span class="badge badge-sm badge-primary badge-outline">${escapeHtml(devTypeLabel)}</span>`
            : '-',
    );

    const divText = row.DIV_NAME
        ? `${row.DIV_CODE || ''} — ${row.DIV_NAME}`
        : await resolveDivisionLabel(row.DIV_CODE);
    $('#spec-div-view').text(divText);

    const programText =
        row.PROGRAM_NAME ||
        (row.PROGRAM_ID ? `Program #${row.PROGRAM_ID}` : '-');
    $('#spec-program-view').text(programText);

    const moduleText =
        row.MODULE_NAME ||
        (row.MODULE_ID ? `Module #${row.MODULE_ID}` : '-');
    $('#spec-module-view').text(moduleText);

    $('#spec-rev-view').text(row.MODULE_REV || '-');
    $('#spec-rev-message-view').text(row.REV_MESSAGE || '-');
    $('#spec-remark-view').text(row.REMARK || '-');

    const { mainFiles, ddFiles, extraFiles } = partitionSpecFiles(row);
    const hasCategorized = mainFiles.length > 0 || ddFiles.length > 0;
    if (hasCategorized) {
        $('#spec-categorized-files-wrap').removeClass('hidden');
        $('#spec-extra-files-label').text('Additional Files');
        renderSingleFile('#spec-file-main-view', mainFiles.length ? mainFiles : null);
        renderSingleFile('#spec-file-dd-view', ddFiles.length ? ddFiles : null);
        renderGateAttachments('#spec-extra-files-view', extraFiles);
    } else {
        $('#spec-categorized-files-wrap').addClass('hidden');
        $('#spec-extra-files-label').text('Specification & Reference Files');
        renderGateAttachments('#spec-extra-files-view', extraFiles);
    }
}

async function initSpecViewPage() {
    const query = getGateQueryPayload();
    const formKeys = getGateFormKeys();
    const empNo = query.EMPNO;

    let row = null;
    try {
        row = await searchFormIsSpec(formKeys);
    } catch (err) {
        console.error('Failed to load IS-SPEC:', err);
        await renderGateHeader(null, DEFAULT_SPEC_MST);
        showGateLoadError(
            fetchMsgErr(err) || 'ไม่สามารถโหลดข้อมูลเอกสาร IS-SPEC ได้',
        );
        return;
    }

    if (!row) {
        await renderGateHeader(null, DEFAULT_SPEC_MST);
        showGateLoadError('ไม่พบข้อมูลเอกสาร IS-SPEC ที่ระบุ');
        return;
    }

    const formObj = await renderGateHeader(row, DEFAULT_SPEC_MST);
    $('#spec-draft-alert').toggleClass('hidden', String(formObj?.CST ?? '') !== '0');
    renderGateReference(row, empNo);
    await Promise.all([
        renderEmployeeBadge('#spec-reviewer-view', row.REVIEWER, row.reviewerInfo || null),
        populateSpecFields(row),
    ]);

    await setupGateApproval({
        formObj,
        empNo,
        formLabel: 'IS-SPEC (Specification Approval)',
        allowReturn: true,
    });
}

$(document).ready(async function () {
    await initSpecViewPage();
});
