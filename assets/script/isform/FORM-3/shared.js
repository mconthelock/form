import dayjs from 'dayjs';
import { formHeader, formHeaderInfo } from '../../service';
import { getForm2ByForm1 } from './data.js';

export const DEFAULT_FORM3_MST = {
    VANAME: 'IS-FORM3',
    VNAME: 'Programmer Work Schedule',
    VDESC: 'แบบฟอร์มกำหนดตารางการทำงานของโปรแกรมเมอร์ (อ้างอิง FORM-1)',
};

export function escapeHtml(value) {
    return $('<div>')
        .text(value ?? '')
        .html();
}

export function formatDateYmd(value) {
    if (!value) return '';
    const d = dayjs(value);
    return d.isValid() ? d.format('YYYY-MM-DD') : '';
}

export function getForm3Keys() {
    return {
        NFRMNO: Number($('#NFRMNO').val() || 0),
        VORGNO: String($('#VORGNO').val() ?? '').trim(),
        CYEAR: String($('#CYEAR').val() ?? '').trim(),
        CYEAR2: String($('#CYEAR2').val() ?? '').trim(),
        NRUNNO: Number($('#NRUNNO').val() || 0),
    };
}

export function getForm3QueryPayload() {
    return {
        ...getForm3Keys(),
        EMPNO: String($('#EMPNO').val() ?? '').trim(),
    };
}

export function setButtonLoading($btn, loading) {
    $btn.prop('disabled', loading);
    $btn.find('.loading').toggleClass('hidden', !loading);
}

export function setFeedback(selector, message, type = 'info') {
    const $el = $(selector);
    if (!message) {
        $el.addClass('hidden').text('');
        return;
    }
    const clsMap = {
        info: 'alert alert-info',
        success: 'alert alert-success',
        error: 'alert alert-error',
        warning: 'alert alert-warning',
    };
    $el.attr('class', `text-sm px-3 py-2 ${clsMap[type] || clsMap.info}`).text(
        message,
    );
}

export async function renderForm3Header(row) {
    const formObj = row?.form
        ? {
              ...row.form,
              formmst: row.form.formmst || DEFAULT_FORM3_MST,
          }
        : {
              ...getForm3Keys(),
              formmst: DEFAULT_FORM3_MST,
          };

    await formHeader(formObj);
    await formHeaderInfo(formObj);
}

export function renderReferenceForm1(row, empNo = '') {
    const form1 = row?.form1 || {};
    const devAssign = row?.developerAssign || {};
    const devInfo = row?.developerInfo || {};

    const vaname = form1?.form?.formmst?.VANAME || 'IS-FORM1';
    const refRun = String(row?.REF_NRUNNO ?? '').padStart(6, '0');
    const form1No = row?.REF_NRUNNO
        ? `${vaname}-${row.REF_CYEAR2 || ''}-${refRun}`
        : '-';

    $('#f3-ref-form1-no').text(form1No);
    $('#f3-ref-system').text(form1.SYSTEMNAME || '-');
    $('#f3-ref-title').text(form1.TITLE || '-');

    const devCode = String(row?.DEV_PIC ?? '').trim();
    const devName = devInfo?.SNAME ? `${devCode} - ${devInfo.SNAME}` : devCode || '-';
    $('#f3-dev-pic').text(devName);
    $('#f3-dev-title').text(row?.DEV_TITLE || devAssign?.DEV_TITLE || '-');

    const planStart = formatDateYmd(devAssign?.DEV_PLANSTART || row?.PLAN_START_DATE);
    const planEnd = formatDateYmd(devAssign?.DEV_PLANEND || row?.PLAN_END_DATE);
    const budgetHrs = Number(devAssign?.DEV_PLANTIME ?? 0);
    const dateRangeTxt =
        planStart && planEnd
            ? `${planStart} ~ ${planEnd}`
            : planStart || planEnd || '-';
    $('#f3-dev-plan-summary').text(
        `${dateRangeTxt} (${budgetHrs.toFixed(2)} Hrs)`,
    );

    if (row?.REF_NFRMNO && row?.REF_NRUNNO) {
        const base =
            form1?.form?.formmst?.VFORMPAGE ||
            `${window.location.origin}/form/isform/FORM-1/form/main`;
        const sep = base.includes('?') ? '&' : '?';
        const empParam = empNo ? `&empno=${encodeURIComponent(empNo)}` : '';
        const url = `${base}${sep}no=${encodeURIComponent(row.REF_NFRMNO)}&orgNo=${encodeURIComponent(row.REF_VORGNO)}&y=${encodeURIComponent(row.REF_CYEAR)}&y2=${encodeURIComponent(row.REF_CYEAR2)}&runNo=${encodeURIComponent(row.REF_NRUNNO)}${empParam}`;
        $('#f3-ref-form1-link').attr('href', url).removeClass('hidden');

        // Load linked FORM-2 (Spec Confirmation) for quick reference
        getForm2ByForm1({
            REF_NFRMNO: row.REF_NFRMNO,
            REF_VORGNO: row.REF_VORGNO,
            REF_CYEAR: row.REF_CYEAR,
            REF_CYEAR2: row.REF_CYEAR2,
            REF_NRUNNO: row.REF_NRUNNO,
        })
            .then((f2List) => {
                if (!Array.isArray(f2List) || f2List.length === 0) return;
                const f2 =
                    f2List.find((item) => String(item.STATUS) === '2') || f2List[0];
                if (!f2) return;
                const f2Base =
                    f2.form?.formmst?.VFORMPAGE ||
                    `${window.location.origin}/form/isform/FORM-2/form/main`;
                const f2Sep = f2Base.includes('?') ? '&' : '?';
                const f2Url = `${f2Base}${f2Sep}no=${encodeURIComponent(f2.NFRMNO)}&orgNo=${encodeURIComponent(f2.VORGNO)}&y=${encodeURIComponent(f2.CYEAR)}&y2=${encodeURIComponent(f2.CYEAR2)}&runNo=${encodeURIComponent(f2.NRUNNO)}${empParam}`;
                const vaname = f2.form?.formmst?.VANAME || 'IS-FORM2';
                const runStr = String(f2.NRUNNO ?? '').padStart(6, '0');
                $('#f3-ref-form2-label').text(`Spec: ${vaname}-${f2.CYEAR2}-${runStr}`);
                $('#f3-ref-form2-link').attr('href', f2Url).removeClass('hidden');
            })
            .catch(() => {});
    }
}
