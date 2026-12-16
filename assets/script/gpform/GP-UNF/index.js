import { getFormMasterByVaname } from '@amec/webasset/api/webform';
import { displayEmpInfo } from '@amec/webasset/indexDB';
import { showLoader } from '@amec/webasset/preloader';
import { showConfirm, showMessage } from '@amec/webasset/utils';
import { formHeader, formHeaderInfo, formApprovalBtn } from '../../service';
import {
    getUniformMaster,
    getUniformRights,
    getRequestTypes,
    createUniformForm,
} from './data';
import {
    DEFAULT_FORM_MASTER,
    detectRequestTypeFlags,
    escapeHtml,
    getFormKeysFromDom,
    getTypeVisualMeta,
    isMaleEmployee,
} from './shared';
import {
    bindCartEvents,
    getCartItems,
    initCatalogData,
    setCartRequestType,
    setUserRight,
} from './cart';

let requestTypes = [];
let selectedType = null;
let uniformRightsList = [];
let currentRequesterIsMale = false;

function findEmployeeRecord(empno) {
    const code = String(empno || '').trim();
    if (!code) return null;
    return (
        uniformRightsList.find(
            (item) => String(item?.SEMPNO || '').trim() === code,
        ) || null
    );
}

function findEmployeeRight(empno) {
    return findEmployeeRecord(empno)?.rights?.[0] || null;
}

function clearSelectedRequestType() {
    selectedType = null;
    $('#unf-request-type').val('');
    $('#unf-selected-type-badge').addClass('hidden').text('');
    $('#unf-extra-fields').addClass('hidden').removeClass('grid');
    $('#unf-job-wrap').addClass('hidden');
    $('#unf-address-wrap').addClass('hidden');
    setCartRequestType('');
}

$(document).ready(async function () {
    try {
        const empno = String($('#EMPNO').val() || '').trim();
        const keys = getFormKeysFromDom();

        const [formMaster, types, uniformMaster, uniformRights] =
            await Promise.all([
                getFormMasterByVaname('GP-UNF').catch(() => DEFAULT_FORM_MASTER),
                getRequestTypes(),
                getUniformMaster(),
                getUniformRights().catch(() => []),
            ]);

        uniformRightsList = Array.isArray(uniformRights) ? uniformRights : [];

        const formObj = {
            ...keys,
            CST: '0',
            VREQNO: empno,
            VINPUTER: empno,
            VREMARK: '',
            formmst: formMaster || DEFAULT_FORM_MASTER,
        };

        await formHeader(formObj);
        await formHeaderInfo(formObj, {
            editableReq: true,
            editableRemark: true,
            onChangeRequester: async (emp) => {
                const nextEmpno = String(emp?.SEMPNO || '').trim();
                const rightRecord = findEmployeeRecord(nextEmpno);
                const right = rightRecord?.rights?.[0] || null;
                currentRequesterIsMale = isMaleEmployee(emp || rightRecord);

                if (
                    currentRequesterIsMale &&
                    selectedType &&
                    String(selectedType.RT_ID) === '2'
                ) {
                    clearSelectedRequestType();
                }
                renderRequestTypes(requestTypes, currentRequesterIsMale);
                setUserRight(nextEmpno, right, {
                    isMale: currentRequesterIsMale,
                    clearExistingCart: true,
                });
                if (!right) {
                    showMessage(
                        `รหัสพนักงาน ${nextEmpno} ยังไม่ได้รับสิทธิ์สวัสดิการ กรุณาติดต่อฝ่ายบุคคล`,
                        'warning',
                    );
                }
            },
        });

        const initialEmp = empno
            ? (await displayEmpInfo(empno).catch(() => null)) ||
              findEmployeeRecord(empno)
            : null;
        currentRequesterIsMale = isMaleEmployee(initialEmp);

        requestTypes = Array.isArray(types) ? types : [];
        renderRequestTypes(requestTypes, currentRequesterIsMale);
        bindRequestTypeEvents();

        const initialRight = findEmployeeRight(empno);
        initCatalogData(uniformMaster);
        setUserRight(empno, initialRight, { isMale: currentRequesterIsMale });
        if (empno && !initialRight) {
            showMessage(
                'คุณยังไม่ได้รับสิทธิ์สวัสดิการ กรุณาติดต่อฝ่ายบุคคล',
                'warning',
            );
        }
        bindCartEvents();

        await formApprovalBtn(formObj, {
            submit: true,
            print: false,
            empno,
            onSubmit: handleSubmitForm,
        });
    } catch (error) {
        console.error('Error initializing GP-UNF form:', error);
        showMessage(
            error?.message || 'เกิดข้อผิดพลาดในการโหลดแบบฟอร์มขอเบิกชุดพนักงาน',
            'error',
        );
    }
});

function renderRequestTypes(types, isMale = false) {
    const $list = $('#unf-type-list');
    const visibleTypes = isMale
        ? types.filter((t) => String(t.RT_ID) !== '2')
        : types;

    if (!visibleTypes.length) {
        $list.html(
            `<div class="col-span-full text-center py-6 text-gray-400 text-sm">ไม่พบข้อมูลประเภทสวัสดิการ</div>`,
        );
        return;
    }

    const activeId = selectedType ? String(selectedType.RT_ID) : '';
    const html = visibleTypes
        .map((t) => {
            const meta = getTypeVisualMeta(t.RT_DETAIL);
            const isSelected = String(t.RT_ID) === activeId;
            return `
                <button type="button"
                    class="unf-type-card text-left p-3.5 rounded-lg border-2 ${isSelected ? 'border-blue-900 bg-blue-50/70 ring-2 ring-blue-200' : 'border-gray-200 bg-white'} hover:border-blue-400 transition-all flex items-start gap-3 cursor-pointer"
                    data-rtid="${t.RT_ID}">
                    <div class="h-10 w-10 rounded-lg ${meta.accent} flex items-center justify-center shrink-0">
                        <i class="fi ${meta.icon} text-xl"></i>
                    </div>
                    <div class="min-w-0">
                        <div class="font-bold text-sm text-gray-800 leading-snug">${escapeHtml(t.RT_DETAIL)}</div>
                        <div class="text-xs text-gray-500 mt-0.5">${escapeHtml(meta.hint)}</div>
                    </div>
                </button>`;
        })
        .join('');

    $list.html(html);
}

function bindRequestTypeEvents() {
    $(document)
        .off('click.unfType', '.unf-type-card')
        .on('click.unfType', '.unf-type-card', function () {
            const rtId = String($(this).data('rtid'));
            selectedType =
                requestTypes.find((t) => String(t.RT_ID) === rtId) || null;
            if (!selectedType) return;

            $('#unf-request-type').val(rtId);

            $('.unf-type-card')
                .removeClass('border-blue-900 bg-blue-50/70 ring-2 ring-blue-200')
                .addClass('border-gray-200 bg-white');
            $(this)
                .removeClass('border-gray-200 bg-white')
                .addClass('border-blue-900 bg-blue-50/70 ring-2 ring-blue-200');

            $('#unf-selected-type-badge')
                .text(selectedType.RT_DETAIL)
                .removeClass('hidden');

            const flags = detectRequestTypeFlags(selectedType.RT_DETAIL);
            $('#unf-extra-fields')
                .removeClass('hidden')
                .addClass('grid');
            $('#unf-job-wrap').toggleClass('hidden', !flags.isTransfer);
            $('#unf-address-wrap').removeClass('hidden');

            setCartRequestType(selectedType.RT_DETAIL);
        });
}

async function handleSubmitForm() {
    const reqBy = String(
        $('#form-header-req-no').val() || $('#EMPNO').val() || '',
    ).trim();
    const inputBy = String($('#EMPNO').val() || '').trim();
    const remark = String($('#form-header-remark-input').val() || '').trim();
    const requestTypeId = String($('#unf-request-type').val() || '').trim();
    const cartItems = getCartItems();

    if (!reqBy) {
        showMessage('กรุณาระบุรหัสพนักงานผู้ขอ (Requested By)', 'warning');
        return;
    }

    if (!requestTypeId || !selectedType) {
        showMessage('กรุณาเลือกประเภทการขอรับสวัสดิการ', 'warning');
        return;
    }

    if (currentRequesterIsMale && requestTypeId === '2') {
        showMessage('พนักงานผู้ชายไม่สามารถขอเบิกประเภทนี้ได้', 'warning');
        return;
    }

    const flags = detectRequestTypeFlags(selectedType.RT_DETAIL);
    const job = String($('#unf-job').val() || '').trim();
    const address = String($('#unf-address').val() || '').trim();

    if (flags.isTransfer && !job) {
        showMessage('กรุณาระบุตำแหน่งหรืองานใหม่ที่ย้ายไป', 'warning');
        $('#unf-job').trigger('focus');
        return;
    }

    if (cartItems.length === 0) {
        showMessage('กรุณาเลือกรายการยูนิฟอร์มลงตะกร้าอย่างน้อย 1 รายการ', 'warning');
        return;
    }

    if (flags.isChanging) {
        const missingOld = cartItems.find((item) => !item.oldProdId);
        if (missingOld) {
            showMessage(
                `กรุณาเลือก "ขนาดเดิม" สำหรับ ${missingOld.catDesc} (${missingOld.size})`,
                'warning',
            );
            return;
        }
    }

    if (flags.isBuying && !$('#unf-agree-salary').is(':checked')) {
        showMessage(
            'กรุณาติ๊กยินยอมให้หักค่าชุดเครื่องแบบพนักงานจากเงินเดือนก่อนส่งคำขอ',
            'warning',
        );
        return;
    }

    const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
    const confirmed = await showConfirm({
        title: 'ยืนยันการส่งคำขอเบิกชุดพนักงาน',
        text: `ประเภท: ${selectedType.RT_DETAIL} จำนวนรวม ${totalQty} ชิ้น`,
        confirmButtonText: 'ยืนยันส่งคำขอ',
        cancelButtonText: 'ยกเลิก',
    });
    if (!confirmed) return;

    const keys = getFormKeysFromDom();
    const payload = {
        NFRMNO: keys.NFRMNO || undefined,
        VORGNO: keys.VORGNO || undefined,
        CYEAR: keys.CYEAR || undefined,
        REQBY: reqBy,
        INPUTBY: inputBy || reqBy,
        REMARK: remark,
        REQUEST_TYPE: requestTypeId,
        JOB: flags.isTransfer ? job : undefined,
        ADDRESS: address || undefined,
        AGREE_SARARY: flags.isBuying ? '1' : undefined,
        DETAILS: cartItems.map((item) => ({
            UNIFORM_CATEGORY: item.catId,
            UNIFORM_TYPE: item.prodId,
            ...(flags.isChanging && item.oldProdId
                ? { UNIFORM_OLD_TYPE: item.oldProdId }
                : {}),
            QTY: item.qty,
            REQUEST_TYPE: Number(requestTypeId),
        })),
    };

    try {
        showLoader({ show: true });
        const res = await createUniformForm(payload);
        if (!res?.status || !res?.data) {
            throw new Error(res?.message || 'ไม่สามารถสร้างแบบฟอร์มได้');
        }

        showMessage('ส่งคำขอเบิกชุดพนักงานเรียบร้อยแล้ว', 'success');
        const created = res.data;
        const cleanUrl = `${window.location.origin}${window.location.pathname}`;
        window.location.href = `${cleanUrl}?no=${created.NFRMNO}&orgNo=${created.VORGNO}&y=${created.CYEAR}&y2=${created.CYEAR2}&runno=${created.NRUNNO}&empno=${inputBy || reqBy}`;
    } catch (error) {
        showLoader({ show: false });
        console.error('Error submitting GP-UNF form:', error);
        showMessage(
            error?.message || 'เกิดข้อผิดพลาดในการส่งคำขอเบิกชุดพนักงาน',
            'error',
        );
    }
}
