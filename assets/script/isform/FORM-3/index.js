import '@flaticon/flaticon-uicons/css/all/all.css';
import { showConfirm, showMessage } from '@amec/webasset/utils';
import { redirectWebflow } from '@amec/webasset/form';
import { searchForm3, updateForm3 } from './data.js';
import {
    getForm3Keys,
    renderForm3Header,
    renderReferenceForm1,
    setButtonLoading,
} from './shared.js';
import {
    initScheduleTable,
    collectAndValidateSchedules,
} from './schedule.js';

async function saveSchedule({ isDraft }) {
    const { valid, message, items } = collectAndValidateSchedules({
        allowEmpty: isDraft,
    });
    if (!valid) {
        await showMessage(message);
        return;
    }

    if (!isDraft) {
        const confirmed = await showConfirm(
            'ยืนยันการส่งตารางการทำงาน (Submit Schedule)?',
            'เมื่อส่งแล้วระบบจะส่งต่อเข้าสู่ขั้นตอนการอนุมัติ',
        );
        if (!confirmed) return;
    }

    const $btn = isDraft ? $('#btn-f3-save-draft') : $('#btn-f3-submit');
    setButtonLoading($btn, true);

    try {
        const keys = getForm3Keys();
        const empNo = String($('#EMPNO').val() ?? '').trim();
        await updateForm3({
            ...keys,
            EMPNO: empNo,
            DRAFT: isDraft ? '0' : undefined,
            REMARK: String($('#f3-remark-input').val() ?? '').trim(),
            schedules: items,
        });

        if (isDraft) {
            await showMessage('บันทึก Draft ตารางการทำงานเรียบร้อยแล้ว', 'success');
        } else {
            await showMessage('ส่งตารางการทำงานเรียบร้อยแล้ว', 'success');
            redirectWebflow();
        }
    } catch (err) {
        console.error('Error saving IS-FORM3:', err);
        const apiMsg =
            err?.responseJSON?.message ||
            'เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง';
        await showMessage(Array.isArray(apiMsg) ? apiMsg.join('\n') : apiMsg);
    } finally {
        setButtonLoading($btn, false);
    }
}

async function initEditPage() {
    const keys = getForm3Keys();
    const empNo = String($('#EMPNO').val() ?? '').trim();

    if (!keys.NRUNNO) {
        await renderForm3Header(null);
        initScheduleTable({ readonly: false });
        return;
    }

    const list = await searchForm3(keys);
    const row = Array.isArray(list) ? list[0] : list;
    if (!row) {
        await renderForm3Header(null);
        initScheduleTable({ readonly: false });
        return;
    }

    await renderForm3Header(row);
    renderReferenceForm1(row, empNo);
    $('#f3-remark-input').val(row.REMARK ?? '');

    initScheduleTable({
        readonly: false,
        schedules: row.schedules || [],
        budgetHours: row.developerAssign?.DEV_PLANTIME ?? 0,
        defaultStart: row.developerAssign?.DEV_PLANSTART || row.PLAN_START_DATE,
        defaultEnd: row.developerAssign?.DEV_PLANEND || row.PLAN_END_DATE,
    });

    $('#btn-f3-save-draft')
        .off('click.f3')
        .on('click.f3', () => saveSchedule({ isDraft: true }));

    $('#btn-f3-submit')
        .off('click.f3')
        .on('click.f3', () => saveSchedule({ isDraft: false }));
}

$(document).ready(async function () {
    await initEditPage();
});
