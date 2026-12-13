import '@flaticon/flaticon-uicons/css/all/all.css';
import { showMessage } from '@amec/webasset/utils';
import { doaction } from '@amec/webasset/api/webform';
import { redirectWebflow } from '@amec/webasset/form';
import { formFlowApproval, formApprovalBtn } from '../../service';
import { searchForm3 } from './data.js';
import {
    getForm3Keys,
    getForm3QueryPayload,
    renderForm3Header,
    renderReferenceForm1,
} from './shared.js';
import { initScheduleTable } from './schedule.js';

async function handleFormAction({ action, remark }) {
    try {
        const res = await doaction({
            ...getForm3QueryPayload(),
            ACTION: action,
            REMARK: remark,
        });

        if (res && res.status) {
            redirectWebflow();
        } else {
            await showMessage(res?.message || 'ไม่สามารถดำเนินการอนุมัติได้');
        }
    } catch (err) {
        console.error('Approval action error:', err);
        await showMessage('เกิดข้อผิดพลาดในการดำเนินการ กรุณาลองใหม่อีกครั้ง');
    }
}

async function initViewPage() {
    const keys = getForm3Keys();
    const empNo = String($('#EMPNO').val() ?? '').trim();
    const list = await searchForm3(keys);
    const row = Array.isArray(list) ? list[0] : list;
    if (!row) return;

    await renderForm3Header(row);
    renderReferenceForm1(row, empNo);

    $('#f3-remark-view').text(row.REMARK || '-');

    initScheduleTable({
        readonly: true,
        schedules: row.schedules || [],
        budgetHours: row.developerAssign?.DEV_PLANTIME ?? 0,
    });

    await formApprovalBtn(row.form || null, {
        approve: true,
        reject: true,
        return: false,
        remark: true,
        print: true,
        empno: empNo,
        onApprove: handleFormAction,
        onReject: handleFormAction,
        onReturn: handleFormAction,
    });

    if (Array.isArray(row.form?.flow) && row.form.flow.length > 0) {
        $('#form-flow-wrap').removeClass('hidden');
        await formFlowApproval(row.form);
    }
}

$(document).ready(async function () {
    await initViewPage();
});
