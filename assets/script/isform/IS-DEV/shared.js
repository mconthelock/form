import { searchUser } from '@amec/webasset/api/amec';
import { downloadOrOpenFile } from '@amec/webasset/api/file';
import { getRepresent } from '@amec/webasset/api/rep';
import { formHeader, formHeaderInfo } from '../../service';
import { totalBenefit, totalLabor, totalInvestment } from './data.js';

export const DEFAULT_FORM_MST = {
    VANAME: 'IS-DEV',
    VNAME: 'Computer Program Requisition Form',
    VDESC: 'แบบฟอร์มขอพัฒนา / ปรับปรุงโปรแกรมคอมพิวเตอร์',
};

export const REQUEST_TYPE_LABELS = {
    1: 'New Program/Additional Request',
    2: 'Modify Program',
    3: 'Fixed Error Program',
    4: 'Data Change',
    5: 'Search Data',
};

export const TARGET_APPROVER_DEPT = '050601';
export const TARGET_APPROVER_POS = '30';
export const ACTIVE_APPROVER_CEXTDATA = '03';
export const TARGET_STEP_CEXTDATA = '01';
export const DEVELOPER_STEP_CEXTDATA = '02';
export const PROJECT_JOBTYPES = ['1', '2'];

export function isProjectJobType(jobType) {
    const jt = String(jobType ?? '').trim();
    return PROJECT_JOBTYPES.includes(jt);
}

export function isNonProjectJobType(jobType) {
    const jt = String(jobType ?? '').trim();
    return jt !== '' && !PROJECT_JOBTYPES.includes(jt);
}

export function findSystemStep(flowList, currentStep) {
    if (!Array.isArray(flowList) || !currentStep) return null;
    const currentStepNo = String(currentStep.CSTEPNO ?? '').trim();
    const nextStepNo = String(currentStep.CSTEPNEXTNO ?? '').trim();

    if (nextStepNo && nextStepNo !== '00' && nextStepNo !== currentStepNo) {
        const nextStep = flowList.find(
            (s) => String(s.CSTEPNO ?? '').trim() === nextStepNo,
        );
        if (nextStep) return nextStep;
    }

    return (
        flowList.find((s) => {
            const stepNo = String(s.CSTEPNO ?? '').trim();
            if (!stepNo || stepNo === currentStepNo) return false;
            return (
                String(s.VAPVNO ?? '').trim().toUpperCase() === 'SYSTEM' ||
                String(s.steps?.VNAME ?? '').trim().toUpperCase() === 'SYSTEM'
            );
        }) || null
    );
}

export async function resolveRepresent(empNo) {
    try {
        const { NFRMNO, VORGNO, CYEAR } = getFormKeys({ numeric: true });
        const rep = await getRepresent({ NFRMNO, VORGNO, CYEAR, VEMPNO: empNo });
        const repCode =
            typeof rep === 'string'
                ? rep.trim()
                : String(rep?.VREPNO ?? rep?.EMPNO ?? '').trim();
        return repCode || empNo;
    } catch {
        return empNo;
    }
}

export function escapeHtml(value) {
    return $('<div>')
        .text(value ?? '')
        .html();
}

export function getFormKeys({ numeric = false } = {}) {
    const nfrmno = $('#NFRMNO').val();
    const nrunno = $('#NRUNNO').val();
    return {
        NFRMNO: numeric ? Number(nfrmno) : nfrmno,
        VORGNO: String($('#VORGNO').val() || '').trim(),
        CYEAR: String($('#CYEAR').val() || '').trim(),
        CYEAR2: String($('#CYEAR2').val() || '').trim(),
        NRUNNO: numeric ? Number(nrunno) : nrunno,
    };
}

export function getFormQueryPayload() {
    return {
        ...getFormKeys(),
        EMPNO: $('#EMPNO').val(),
    };
}

export async function renderFormHeaderAndInfo(
    row,
    { defaultFormMst, editableReq = false, fallbackHeader = false } = {},
) {
    if (row.form?.formmst) {
        await formHeader(row.form);
    } else if (fallbackHeader) {
        await formHeader({
            CST: row.form?.CST ?? row.STATUS ?? '1',
            formmst: defaultFormMst || DEFAULT_FORM_MST,
        });
    }

    const empNo = $('#EMPNO').val();
    const reqBy = row.REQBY || row.REQ_PIC || row.form?.VREQNO || empNo;
    const inputter = row.INPUTBY || row.INPUT_BY || row.form?.VINPUTER || empNo;

    await formHeaderInfo(
        {
            ...(row.form || {}),
            VREQNO: reqBy,
            VINPUTER: inputter,
        },
        editableReq ? { editableReq: true } : undefined,
    );
}

export function toggleRoiSection(jobType, { clearOnHide = false } = {}) {
    const isHidden =
        jobType !== undefined && jobType !== null && String(jobType) >= '3';
    $('.form-roi').toggleClass('hidden', isHidden);
    if (isHidden && clearOnHide) {
        $('.form-roi input').val('');
        $('.form-roi select').val('');
    }
}

export async function recalculateTotals() {
    await totalLabor();
    await totalInvestment();
    await totalBenefit();
}

export function setFeedback(selector, message = '', type = 'info') {
    const $feedback = $(selector);
    if (!message) {
        $feedback
            .addClass('hidden')
            .removeClass('text-error text-success text-gray-600')
            .text('');
        return;
    }
    const colorClass =
        type === 'error'
            ? 'text-error'
            : type === 'success'
              ? 'text-success'
              : 'text-gray-600';
    $feedback
        .removeClass('hidden text-error text-success text-gray-600')
        .addClass(colorClass)
        .text(message);
}

export function setButtonLoading($btn, loading) {
    $btn.prop('disabled', loading);
    $btn.find('.loading-spinner').toggleClass('hidden', !loading);
    $btn.find('i').toggleClass('hidden', loading);
}

export async function loadDepartmentUsers({ dept, pos } = {}) {
    const query = { SDEPCODE: dept, CSTATUS: '1' };
    if (pos) query.SPOSCODE = pos;

    const res = await searchUser(query);
    const list = Array.isArray(res) ? res : res?.data || [];
    return list
        .filter(
            (u) =>
                String(u.SDEPCODE ?? '').trim() === dept &&
                (!pos || String(u.SPOSCODE ?? '').trim() === pos) &&
                (u.CSTATUS == null || String(u.CSTATUS).trim() === '1'),
        )
        .sort((a, b) =>
            String(a.SEMPNO ?? '').localeCompare(String(b.SEMPNO ?? '')),
        );
}

export function renderUserOptions($select, users, placeholder) {
    const optionsHtml = [`<option value="">${escapeHtml(placeholder)}</option>`];
    for (const u of users) {
        const code = String(u.SEMPNO ?? '').trim();
        const label = `${code} - ${u.SNAME ?? ''}${u.SSEC ? ` (${u.SSEC})` : ''}`;
        optionsHtml.push(
            `<option value="${escapeHtml(code)}">${escapeHtml(label)}</option>`,
        );
    }
    $select.html(optionsHtml.join(''));
}

export function getActiveApprovalContext(form, empNo) {
    const isRunning = String(form?.CST ?? '').trim() === '1';
    const flowList = Array.isArray(form?.flow) ? form.flow : [];
    const currentStep = flowList.find(
        (c) => String(c.CSTEPST ?? '').trim() === '3',
    );
    const isApprover =
        isRunning &&
        Boolean(currentStep) &&
        Boolean(empNo) &&
        (String(currentStep.VAPVNO ?? '').trim() === empNo ||
            String(currentStep.VREPNO ?? '').trim() === empNo);
    const currentCext = String(currentStep?.CEXTDATA ?? '').trim();
    const isCextdata01 = currentCext === TARGET_STEP_CEXTDATA;
    const targetStep =
        flowList.find(
            (c) => String(c.CEXTDATA ?? '').trim() === TARGET_STEP_CEXTDATA,
        ) || null;
    const developerStep = targetStep
        ? findSystemStep(flowList, targetStep)
        : null;
    const currentStepNo = String(currentStep?.CSTEPNO ?? '').trim();
    const developerStepNo = String(developerStep?.CSTEPNO ?? '').trim();
    const currentStepName = String(
        currentStep?.STEPMST?.VNAME ||
            currentStep?.stepmst?.VNAME ||
            currentStep?.steps?.VNAME ||
            '',
    )
        .trim()
        .toLowerCase();
    const isDeveloperStep =
        Boolean(currentStep) &&
        !isCextdata01 &&
        ((Boolean(developerStepNo) && currentStepNo === developerStepNo) ||
            (currentCext === DEVELOPER_STEP_CEXTDATA &&
                String(currentStep?.CSTEPNEXTNO ?? '').trim() === '00') ||
            currentStepName.includes('developer'));

    return {
        isApprover,
        isCextdata03: currentCext === ACTIVE_APPROVER_CEXTDATA,
        isCextdata01,
        isDeveloperStep,
        currentStep,
        targetStep,
    };
}

export function renderAttachments(
    files,
    { editable = false, onDelete = null } = {},
) {
    const $list = $('#attachment-list ul');
    $list.empty();

    if (!Array.isArray(files) || files.length === 0) {
        $list.append('<li class="text-sm text-gray-400">ไม่มีเอกสารแนบ</li>');
        return;
    }

    files.forEach((f) => {
        const originalName = f.FILE_ONAME || f.FILE_FNAME || 'Attachment';
        const storedName = f.FILE_FNAME || f.FILE_ONAME || '';
        const baseDir = f.FILE_PATH || '';
        const fileId = f.FILE_ID;

        const $li = $(
            '<li class="flex items-center justify-between gap-2 text-sm"></li>',
        );
        const $info = $('<div class="flex items-center gap-2 min-w-0"></div>');

        if (baseDir && storedName) {
            $info.append('<i class="fi fi-rr-clip text-primary shrink-0"></i>');
            const $link = $(
                '<a href="#" rel="noopener noreferrer" class="link link-primary hover:underline truncate download-attachment"></a>',
            )
                .text(originalName)
                .attr('data-base-dir', baseDir)
                .attr('data-stored-name', storedName)
                .attr('data-original-name', originalName);
            $info.append($link);
        } else {
            $info.addClass('text-gray-700');
            $info.append('<i class="fi fi-rr-clip text-gray-500 shrink-0"></i>');
            $info.append($('<span class="truncate"></span>').text(originalName));
        }

        $li.append($info);

        if (editable && fileId !== undefined && fileId !== null) {
            const $delBtn = $(
                '<button type="button" class="btn btn-xs btn-ghost text-error btn-remove-existing-file shrink-0" title="ลบไฟล์แนบ"><i class="fi fi-rr-trash"></i></button>',
            ).attr('data-file-id', fileId);
            $li.append($delBtn);
        }

        $list.append($li);
    });

    $(document)
        .off('click.downloadAttachment', '.download-attachment')
        .on(
            'click.downloadAttachment',
            '.download-attachment',
            async function (e) {
                e.preventDefault();

                const baseDir = $(this).attr('data-base-dir');
                const storedName = $(this).attr('data-stored-name');
                const originalName = $(this).attr('data-original-name');

                if (!baseDir || !storedName) return;

                try {
                    await downloadOrOpenFile({
                        baseDir,
                        storedName,
                        originalName,
                        mode: 'download',
                    });
                } catch (error) {
                    console.error('Error downloading attachment:', error);
                }
            },
        );

    $(document).off('click.removeExistingFile', '.btn-remove-existing-file');
    if (editable && typeof onDelete === 'function') {
        $(document).on(
            'click.removeExistingFile',
            '.btn-remove-existing-file',
            function (e) {
                e.preventDefault();
                const fileId = Number($(this).attr('data-file-id'));
                const $li = $(this).closest('li');
                if (Number.isFinite(fileId)) {
                    onDelete(fileId, $li);
                }
            },
        );
    }
}
