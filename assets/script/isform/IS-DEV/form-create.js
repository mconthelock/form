import '@flaticon/flaticon-uicons/css/all/all.css';
import '@amec/webasset/css/select2.min.css';
import dayjs from 'dayjs';
import select2 from 'select2';
import { displayEmpInfo } from '@amec/webasset/indexDB';
import { setSelect2 } from '@amec/webasset/select2';
import { setDatePicker } from '@amec/webasset/flatpickr';
import { showMessage, intVal, showDigits } from '@amec/webasset/utils';
import { formHeader, formHeaderInfo, formApprovalBtn, formFlowApproval } from '../../service';
import {
    getObjectiveMst,
    getLaborcost,
    renderBenefitTable,
    fillBenefitTable,
    collectBenefitData,
    totalBenefit,
    totalLabor,
    totalInvestment,
    getFormIsDev,
    createFormIsDev,
    updateFormIsDev,
} from './data.js';
import {
    initLaborTable,
    addLaborRow,
    removeLaborRow,
    clearLaborTable,
    collectLaborData,
} from './labor.js';
import {
    initInvestmentTable,
    addInvestmentRow,
    removeInvestmentRow,
    clearInvestmentTable,
    collectInvestmentData,
    loadDevices,
} from './investment.js';
import {
    DEFAULT_FORM_MST,
    getFormQueryPayload,
    renderFormHeaderAndInfo,
    toggleRoiSection,
    recalculateTotals,
    renderAttachments,
} from './shared.js';
select2();

const deletedFileIds = new Set();

function renderEditableAttachments(files = []) {
    deletedFileIds.clear();
    renderAttachments(files, {
        editable: true,
        onDelete: (fileId, $li) => {
            deletedFileIds.add(fileId);
            $li.remove();
            if ($('#attachment-list ul li').length === 0) {
                $('#attachment-list ul').append(
                    '<li class="text-sm text-gray-400">ไม่มีเอกสารแนบ</li>',
                );
            }
        },
    });
    $('#attachment-list').toggleClass('hidden', !files || files.length === 0);
}

function resetFileInputs() {
    $('.file-input-wrap').html(
        '<input type="file" class="file-input w-full attachments border-gray-300 text-sm" name="attachments[]" />',
    );
}

export function initDevCreateForm(options = {}) {
    const defaultFormMst = {
        ...DEFAULT_FORM_MST,
        ...(options.defaultFormMst || {}),
    };
    const maxRequestType =
        options.maxRequestType !== undefined && options.maxRequestType !== null
            ? Number(options.maxRequestType)
            : null;
    const fixedCategory =
        options.fixedCategory !== undefined && options.fixedCategory !== null
            ? String(options.fixedCategory)
            : null;

    $(document).ready(async function () {
        const mode = $('#MODE').val();
        const nrunno = intVal($('#NRUNNO').val());
        const isEditMode = mode == '2' || nrunno > 0;
        await formHeader({
            CST: '0',
            formmst: defaultFormMst,
        });

        if (!isEditMode && typeof options.beforeCreateInit === 'function') {
            const shouldContinue = await options.beforeCreateInit({
                empno: $('#EMPNO').val(),
                defaultFormMst,
            });
            if (shouldContinue === false) {
                return;
            }
        }

        await formHeaderInfo(
            {
                VREQNO: $('#EMPNO').val(),
                VINPUTER: $('#EMPNO').val(),
            },
            {
                editableReq: true,
            },
        );

        if (fixedCategory !== null) {
            $('[data-map="CATEGORY"]').val(fixedCategory);
        }

        if (maxRequestType !== null && Number.isFinite(maxRequestType)) {
            $('.job-type').each(function () {
                const value = Number($(this).val());
                if (value > maxRequestType) {
                    $(this).prop('disabled', true);
                    $(this).closest('li').addClass('hidden');
                }
            });
            $('.job-type')
                .closest('ul')
                .addClass('flex-col')
                .removeClass('flex-wrap');
        }

        const objectiveMst = await getObjectiveMst();
        const objectiveSelect = $('#req-objective');
        objectiveMst.forEach((obj) => {
            objectiveSelect.append(
                `<option value="${obj.OBJ_ID}">${obj.OBJ_NAME}</option>`,
            );
        });

        await setSelect2();
        await setDatePicker({
            altInput: true,
            allowInput: true,
            mode: 'month',
            altFormat: 'Y-M',
            dateFormat: 'Y-m-01',
            minDate: dayjs().format('YYYY-MM'),
        });

        await formApprovalBtn(null, {
            draft: true,
            submit: true,
            print: false,
            onDraft: handleSaveDraft,
            onSubmit: handleSubmitForm,
        });

        await renderBenefitTable({ readonly: false });

        if (mode == '2' || nrunno > 0) {
            await initEditForm({ fixedCategory, maxRequestType });
        } else {
            await initLaborTable({ readonly: false, data: [null] });
            await initInvestmentTable({ readonly: false, data: [null] });
        }
    });

    //General input number formatting
    $(document).on('keyup', '.input-number', function () {
        let value = $(this).val();
        value = value.replace(/[^\d.-]/g, '');
        value = value.replace(/(?!^)-/g, '');
        const parts = value.split('.');
        if (parts.length > 2) value = parts[0] + '.' + parts.slice(1).join('');
        $(this).val(value);
    });

    $(document).on('click', '.job-type', async function () {
        toggleRoiSection($(this).val(), { clearOnHide: true });
    });

    $(document).on('change', '#req-objective', function () {
        if ($(this).val() == '8') {
            $('#req-objective-other').prop('readonly', false);
        } else {
            $('#req-objective-other').prop('readonly', true).val('');
        }
    });

    $(document).on('keyup', '.text-comment', async function () {
        $(this).removeClass('border-red-500');
        const elErr = $(this).closest('.fieldset').find('.text-comment-err');
        const elCnt = $(this)
            .closest('.fieldset')
            .find('.text-count .text-count-no');
        elErr.html('');
        elCnt.removeClass('text-red-500');

        const txt = $(this)
            .val()
            .replace(/(\r\n|\n|\r)/gm, '');
        const cnt = txt.length;
        if (cnt < 250 || cnt > 1000) {
            elCnt.addClass('text-red-500');
        }
        elCnt.html(cnt);
    });

    $(document).on('click', '#add-file', async function (e) {
        e.preventDefault();
        const wrap = $('.file-input-wrap');
        const newRow = $(`
            <div class="flex items-center gap-2 w-full file-input-row">
                <input type="file" class="file-input file-input-sm w-full attachments border-gray-300 text-sm" name="attachments[]" />
                <button type="button" class="btn btn-sm btn-ghost text-error btn-remove-file-input shrink-0" title="ลบช่องไฟล์">
                    <i class="fi fi-rr-trash"></i>
                </button>
            </div>
        `);
        wrap.append(newRow);
    });

    $(document).on('click', '.btn-remove-file-input', function (e) {
        e.preventDefault();
        $(this).closest('.file-input-row').remove();
    });

    //Benefit Table
    $(document).on('change', '.input-benefit', async function () {
        const row = $(this).closest('tr');
        const presentCost = intVal(row.find('.present-cost').val()) || 0;
        const futureCost = intVal(row.find('.future-cost').val()) || 0;
        const totalCost = presentCost - futureCost;
        row.find('.subtotal-cost').val(showDigits(totalCost, 2));
        await totalBenefit();
    });

    // Labor Table
    $(document).on('click', '#add-row-labor', async function (e) {
        e.preventDefault();
        await addLaborRow();
    });

    $(document).on('click', '#not-improve-manpower', async function () {
        const isChecked = $(this).is(':checked');
        if (isChecked) {
            clearLaborTable();
            $('#add-row-labor').prop('disabled', true);
        } else {
            $('#add-row-labor').prop('disabled', false);
            await addLaborRow();
        }
        await totalLabor();
        await totalBenefit();
    });

    $(document).on('change', '.select-position', async function () {
        const row = $(this).closest('tr');
        const positionCode = $(this).val();
        const cost = await getLaborcost();
        const costYear = cost.find(
            (c) =>
                c.FYEAR == dayjs().format('YYYY') && positionCode == c.POSITION,
        );

        if (!costYear) {
            row.find('.labor-cost').val(0);
            return;
        }

        row.find('.labor-cost').val(costYear.COST);
        await totalLabor();
        await totalBenefit();
    });

    $(document).on('change', '.input-labor', async function () {
        const row = $(this).closest('tr');
        const laborCost = intVal(row.find('.labor-cost').val()) || 0;
        const presentCost = intVal(row.find('.labor-present').val()) || 0;
        const futureCost = intVal(row.find('.labor-future').val()) || 0;
        const totalTime = presentCost - futureCost;
        const totalLaborCost = totalTime * laborCost;
        row.find('.labor-time').val(totalTime);
        row.find('.labor-total').val(showDigits(totalLaborCost));
        await totalLabor();
        await totalBenefit();
    });

    $(document).on('click', '.remove-row-labor', async function (e) {
        e.preventDefault();
        removeLaborRow($(this).closest('tr'));
        await totalLabor();
        await totalBenefit();
    });

    $(document).on('change', '#req-roi-years', async function () {
        await totalBenefit();
    });

    // Investment Table
    $(document).on('click', '#add-row-investment', async function (e) {
        e.preventDefault();
        await addInvestmentRow();
    });

    $(document).on('click', '#not-improve-investment', async function () {
        const isChecked = $(this).is(':checked');
        if (isChecked) {
            clearInvestmentTable();
            $('#add-row-investment').prop('disabled', true);
        } else {
            $('#add-row-investment').prop('disabled', false);
            await addInvestmentRow();
        }
        await totalInvestment();
        await totalBenefit();
    });

    $(document).on('click change', '.select-device', async function () {
        const row = $(this).closest('tr');
        const deviceCode = $(this).val();
        const deviceMst = await loadDevices();
        const device = deviceMst.find((d) => d.DNO == deviceCode);
        if (!device) {
            return;
        }

        row.find('.device-cost').val(showDigits(device.STANDARD_COST));
        row.find('.device-total').val(
            showDigits(
                device.STANDARD_COST *
                    (intVal(row.find('.device-qty').val()) || 0),
            ),
        );
        await totalInvestment();
        await totalBenefit();
    });

    $(document).on('change', '.device-qty', async function () {
        const row = $(this).closest('tr');
        const qty = intVal($(this).val()) || 0;
        const cost = intVal(row.find('.device-cost').val()) || 0;
        row.find('.device-total').val(showDigits(qty * cost));
        await totalInvestment();
        await totalBenefit();
    });

    $(document).on('click', '.remove-row-investment', async function (e) {
        e.preventDefault();
        removeInvestmentRow($(this).closest('tr'));
        await totalInvestment();
        await totalBenefit();
    });
}

async function initEditForm({ fixedCategory = null, maxRequestType = null } = {}) {
    const data = await getFormIsDev(getFormQueryPayload());
    if (!data || !data[0]) {
        await initLaborTable({ readonly: false, data: [null] });
        await initInvestmentTable({ readonly: false, data: [null] });
        return;
    }
    const res = data[0];
    // Requester & Input By Info
    await renderFormHeaderAndInfo(res, { editableReq: true });
    if (Array.isArray(res.form?.flow) && res.form.flow.length > 0) {
        $('#form-flow-wrap').removeClass('hidden');
        await formFlowApproval(res.form);
    }
    if (fixedCategory !== null) {
        $('[data-map="CATEGORY"]').val(fixedCategory);
    } else if (res.CATEGORY !== undefined) {
        $('[data-map="CATEGORY"]').val(res.CATEGORY);
    }
    if (res.PLANYEAR !== undefined) {
        $('[data-map="PLANYEAR"]').val(res.PLANYEAR);
    }

    // Request Type
    const jobType = res.JOBTYPE;
    if (jobType !== undefined && jobType !== null && jobType !== '') {
        const isAllowedJobType =
            maxRequestType === null ||
            !Number.isFinite(maxRequestType) ||
            Number(jobType) <= maxRequestType;
        if (isAllowedJobType) {
            const radio = $(`.job-type[value="${jobType}"]`);
            if (radio.length) {
                radio.prop('checked', true);
                toggleRoiSection(jobType);
            }
        }
    }

    // Text & Select Fields
    $('[data-map="SYSTEMNAME"]').val(res.SYSTEMNAME ?? '');
    $('[data-map="TITLE"]').val(res.TITLE ?? '');
    $('[data-map="PURPOSE"]')
        .val(res.PURPOSE ?? '')
        .trigger('keyup');

    $('#as400').prop('checked', res.AS400 == '1');
    $('#windows').prop('checked', res.WINDOWS == '1');

    if (res.OBJECTIVE !== undefined && res.OBJECTIVE !== null) {
        $('#req-objective').val(String(res.OBJECTIVE)).trigger('change');
        if (String(res.OBJECTIVE) === '8') {
            $('#req-objective-other').prop('readonly', false);
        }
    }
    if (res.OBJECTIVE_OTHER !== undefined && res.OBJECTIVE_OTHER !== null) {
        $('#req-objective-other').val(res.OBJECTIVE_OTHER);
    }
    if (res.ROI_RETURN !== undefined && res.ROI_RETURN !== null) {
        $('#req-roi-years').val(res.ROI_RETURN);
    }
    if (res.SPEC_CONFIRM_PLAN) {
        const planDate = dayjs(res.SPEC_CONFIRM_PLAN).isValid()
            ? dayjs(res.SPEC_CONFIRM_PLAN).format('YYYY-MM-01')
            : res.SPEC_CONFIRM_PLAN;
        const dateInput = $('[data-map="SPEC_CONFIRM_PLAN"]')[0];
        if (dateInput && dateInput._flatpickr) {
            dateInput._flatpickr.setDate(planDate, true);
        } else {
            $('[data-map="SPEC_CONFIRM_PLAN"]').val(planDate);
        }
    }

    $('[data-map="CURRENT_WORKFLOW"]')
        .val(res.CURRENT_WORKFLOW ?? '')
        .trigger('keyup');
    $('[data-map="EXPECTED_WORKFLOW"]')
        .val(res.EXPECTED_WORKFLOW ?? '')
        .trigger('keyup');

    renderEditableAttachments(res.files || []);

    // Benefit Table
    fillBenefitTable(res.benefit || res.benefits || []);

    // Labor Table
    const manhours = res.manhours || res.manhour || res.labor || [];
    await initLaborTable({
        readonly: false,
        data:
            Array.isArray(manhours) && manhours.length > 0 ? manhours : [null],
    });

    // Investment Table
    const invests = res.invest || res.investments || res.investment || [];
    await initInvestmentTable({
        readonly: false,
        data: Array.isArray(invests) && invests.length > 0 ? invests : [null],
    });

    await recalculateTotals();
}

function redirectAfterSave(saved, { mode = null } = {}) {
    const row = Array.isArray(saved) ? saved[0] : saved;
    const url = new URL(window.location.href);
    const nfrmno = row?.NFRMNO ?? $('#NFRMNO').val();
    const vorgno = row?.VORGNO ?? $('#VORGNO').val();
    const cyear = row?.CYEAR ?? $('#CYEAR').val();
    const cyear2 = row?.CYEAR2 ?? $('#CYEAR2').val();
    const nrunno = row?.NRUNNO ?? $('#NRUNNO').val();
    const empno = url.searchParams.get('empno') || $('#EMPNO').val();

    if (nfrmno) url.searchParams.set('no', nfrmno);
    if (vorgno) url.searchParams.set('orgNo', vorgno);
    if (cyear) url.searchParams.set('y', cyear);
    if (cyear2) url.searchParams.set('y2', cyear2);
    if (nrunno) url.searchParams.set('runno', nrunno);
    if (empno) url.searchParams.set('empno', empno);

    if (mode) {
        url.searchParams.set('mode', String(mode));
    } else {
        url.searchParams.delete('mode');
    }

    window.location.replace(url.href);
}

//Save Draft Form
async function handleSaveDraft() {
    $('#STATUS').val('0');
    const formdata = await formData(true);
    let saved;
    if ($('#MODE').val() == '2' || intVal($('#NRUNNO').val()) > 0) {
        saved = await updateFormIsDev(formdata);
    } else {
        saved = await createFormIsDev(formdata);
    }

    deletedFileIds.clear();
    resetFileInputs();
    redirectAfterSave(saved, { mode: '2' });
}

//Confirm Form
async function handleSubmitForm() {
    const form = $('#form-is-dev')[0];
    //Verify form
    const formValid = await verifyForm(form);
    if (!formValid) {
        return;
    }
    //Verify ROI form
    if (intVal($('.job-type:checked').val()) < 3) {
        const roiValid = await verifyROI(form);
        if (!roiValid) {
            return;
        }
    }

    $('#STATUS').val('1');
    const formdata = await formData();
    let saved;
    if ($('#MODE').val() == '2' || intVal($('#NRUNNO').val()) > 0) {
        saved = await updateFormIsDev(formdata);
    } else {
        saved = await createFormIsDev(formdata);
    }

    deletedFileIds.clear();
    resetFileInputs();
    redirectAfterSave(saved);
}

async function verifyForm(form) {
    let check = true;
    $(form)
        .find('.req-1')
        .map(function () {
            $(this).removeClass('border-red-500');
            if (!$(this).val()) {
                $(this).addClass('border-red-500');
                check = false;
            }
        });
    if (!check) {
        await showMessage(
            `กรุณากรอกรายละเอียดให้ครบถ้วน /Please fill all required fields.`,
        );
        return false;
    }

    //Check detail must have at least 100 characters
    if ($('#detail-count').html() < 1) {
        $('#detail-count')
            .closest('.fieldset')
            .find('textarea')
            .addClass('text-red-500');
        await showMessage(
            `กรุณาอธิบายรายละเอียดงานให้ชัดเจนมากขึ้น /Please provide more details about the requirement.`,
        );
        return false;
    }
    return true;
}

async function verifyROI(form) {
    //Verify form with ROI
    let check = true;
    if ($('#req-objective').val() == 8) {
        $('#req-objective-other').addClass('req-2');
    } else {
        $('#req-objective-other').removeClass('req-2');
        $('#req-objective-other').removeClass('border-red-500');
    }
    $(form)
        .find('.req-2')
        .map(function () {
            $(this).removeClass('border-red-500');
            $(this).closest('label.input').removeClass('border-red-500');
            if (!$(this).val()) {
                $(this).addClass('border-red-500');
                $(this).closest('label.input').addClass('border-red-500');
                check = false;
            }
        });

    if (!check) {
        await showMessage(
            'กรุณากรอกรายละเอียดให้ครบถ้วน /Please fill all required fields.',
        );
        return check;
    }

    //Check detail must have at least 100 characters
    if ($('#current-workflow-count').html() < 1) {
        $('#current-workflow-count')
            .closest('.fieldset')
            .find('textarea')
            .addClass('text-red-500');
        await showMessage(
            'กรุณาอธิบายรายละเอียดงานให้ชัดเจนมากขึ้น /Please provide more details about the requirement.',
        );
        return false;
    }

    //Check detail must have at least 100 characters
    if ($('#expected-workflow-count').html() < 1) {
        $('#expected-workflow-count')
            .closest('.fieldset')
            .find('textarea')
            .addClass('text-red-500');
        await showMessage(
            'กรุณาอธิบายรายละเอียดงานให้ชัดเจนมากขึ้น /Please provide more details about the requirement.',
        );
        return false;
    }

    if ($('#roi-total-full').html() == 0) {
        await showMessage(
            'กรุณากรอกระบุข้อมูล Benefit/ROI ให้ครบถ้วน / Please fill all required fields for Benefit/ROI.',
        );
        return false;
    }
    return true;
}

async function formData(draft = false) {
    const requestor = $('#form-header-req-no').val() || $('#EMPNO').val();
    const remark = ($('#form-header-remark-input').val() || '').trim();

    const formData = new FormData();
    formData.append('NFRMNO', $('#NFRMNO').val());
    formData.append('VORGNO', $('#VORGNO').val());
    formData.append('CYEAR', $('#CYEAR').val());
    formData.append('INPUTBY', $('#EMPNO').val());
    formData.append('REQBY', requestor);
    formData.append('JOBTYPE', $('.job-type:checked').val());
    if (remark) formData.append('VREMARK', remark);
    if (draft) formData.append('DRAFT', '1');
    if ($('#MODE').val() == '2' || intVal($('#NRUNNO').val()) > 0) {
        formData.append('CYEAR2', $('#CYEAR2').val());
        formData.append('NRUNNO', $('#NRUNNO').val());
    }

    $('#form-is-dev')
        .find('input, textarea, select')
        .each(function () {
            const map = $(this).data('map');
            const val = $(this).val();
            if (map) {
                if (
                    (map === 'SPEC_CONFIRM_PLAN' || map === 'OBJECTIVE') &&
                    !val
                )
                    return;
                formData.append(map, val);
            }
        });

    const user = await displayEmpInfo(requestor);
    const org =
        user.SSECCODE != '00'
            ? user.SSECCODE
            : user.SDEPCODE != '00'
              ? user.SDEPCODE
              : user.SDIVCODE;
    formData.append('REQ_ORG', org);
    formData.append('REQ_PIC', requestor);
    formData.append('REQ_DATE', dayjs().format('YYYY-MM-DD'));
    formData.append('SYSTEM_TYPE', $('#as400').is(':checked') ? '1' : '2');
    if ($('#as400').is(':checked')) formData.append('AS400', '1');
    if ($('#windows').is(':checked')) formData.append('WINDOWS', '1');
    collectBenefitData(formData);
    collectLaborData(formData);
    if (intVal($('#total-investment-cost').val()) > 0)
        collectInvestmentData(formData);
    if ($('.attachments').length > 0 || deletedFileIds.size > 0) {
        setAttachments(formData);
    }
    return formData;
}

function setAttachments(formData) {
    $('.attachments').each(function () {
        if (this.files && this.files.length > 0) {
            for (const file of this.files) {
                formData.append('files[]', file);
            }
        }
    });
    for (const fileId of deletedFileIds) {
        formData.append('DELETE_FILES[]', fileId);
    }
}
