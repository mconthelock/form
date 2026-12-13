import dayjs from 'dayjs';
import { escapeHtml, formatDateYmd, setFeedback } from './shared.js';

const TABLE_SEL = '#table-form3-schedule';
const FEEDBACK_SEL = '#f3-schedule-feedback';

let scheduleState = {
    readonly: false,
    budgetHours: 0,
    defaultStart: '',
    defaultEnd: '',
};

function createRowHtml(item = {}, index = 1, readonly = false) {
    const startVal = formatDateYmd(item.START_DATE) || '';
    const endVal = formatDateYmd(item.END_DATE) || '';
    const detailVal = String(item.TASK_DETAIL ?? '');
    const hoursVal =
        item.PLAN_HOURS !== undefined && item.PLAN_HOURS !== null
            ? String(item.PLAN_HOURS)
            : '';
    const remarkVal = String(item.REMARK ?? '');

    if (readonly) {
        return `<tr>
            <td class="text-center font-mono cell-text">${index}</td>
            <td class="text-center font-mono cell-text">${escapeHtml(startVal || '-')}</td>
            <td class="text-center font-mono cell-text">${escapeHtml(endVal || '-')}</td>
            <td class="cell-text whitespace-pre-wrap">${escapeHtml(detailVal || '-')}</td>
            <td class="text-right font-mono cell-text">${escapeHtml(Number(hoursVal || 0).toFixed(2))}</td>
            <td class="cell-text whitespace-pre-wrap">${escapeHtml(remarkVal || '-')}</td>
        </tr>`;
    }

    return `<tr class="f3-schedule-row">
        <td class="text-center font-mono f3-row-seq">${index}</td>
        <td>
            <input type="date" class="input input-sm input-bordered w-full bg-white f3-start-date"
                value="${escapeHtml(startVal)}" />
        </td>
        <td>
            <input type="date" class="input input-sm input-bordered w-full bg-white f3-end-date"
                value="${escapeHtml(endVal)}" />
        </td>
        <td>
            <input type="text" class="input input-sm input-bordered w-full bg-white f3-task-detail"
                placeholder="รายละเอียดงานที่จะทำ" value="${escapeHtml(detailVal)}" />
        </td>
        <td>
            <input type="number" min="0.5" step="0.5"
                class="input input-sm input-bordered w-full bg-white text-right font-mono f3-plan-hours"
                placeholder="0.00" value="${escapeHtml(hoursVal)}" />
        </td>
        <td>
            <input type="text" class="input input-sm input-bordered w-full bg-white f3-row-remark"
                placeholder="หมายเหตุ (ถ้ามี)" value="${escapeHtml(remarkVal)}" />
        </td>
        <td class="text-center print:hidden">
            <button type="button" class="btn btn-sm btn-error btn-outline btn-remove-schedule-row" title="ลบรายการ">
                <i class="fi fi-rr-trash"></i>
            </button>
        </td>
    </tr>`;
}

function renumberRows() {
    $(`${TABLE_SEL} tbody tr.f3-schedule-row`).each(function (idx) {
        $(this)
            .find('.f3-row-seq')
            .text(idx + 1);
    });
}

export function recalculateScheduleHours() {
    let total = 0;
    if (scheduleState.readonly) {
        $(`${TABLE_SEL} tbody tr`).each(function () {
            const val = parseFloat($(this).find('td').eq(4).text());
            if (Number.isFinite(val)) total += val;
        });
    } else {
        $(`${TABLE_SEL} tbody tr.f3-schedule-row`).each(function () {
            const val = parseFloat($(this).find('.f3-plan-hours').val());
            if (Number.isFinite(val) && val > 0) total += val;
        });
    }

    const budget = Number(scheduleState.budgetHours || 0);
    $('#f3-budget-hours').text(budget.toFixed(2));
    $('#f3-total-hours').text(total.toFixed(2));

    const $status = $('#f3-hours-status');
    if (budget <= 0) {
        $status.text('').attr('class', 'text-sm text-gray-500');
        return total;
    }

    const diff = Number((total - budget).toFixed(2));
    if (diff === 0) {
        $status
            .text('ตรงตามแผนชั่วโมงของ FORM-1')
            .attr('class', 'text-sm text-success font-medium');
    } else if (diff > 0) {
        $status
            .text(`เกินแผน FORM-1 อยู่ +${diff.toFixed(2)} ชม.`)
            .attr('class', 'text-sm text-warning font-medium');
    } else {
        $status
            .text(`คงเหลือจากแผน FORM-1 อีก ${Math.abs(diff).toFixed(2)} ชม.`)
            .attr('class', 'text-sm text-info font-medium');
    }
    return total;
}

export function initScheduleTable({
    readonly = false,
    schedules = [],
    budgetHours = 0,
    defaultStart = '',
    defaultEnd = '',
} = {}) {
    scheduleState = {
        readonly,
        budgetHours: Number(budgetHours || 0),
        defaultStart: formatDateYmd(defaultStart),
        defaultEnd: formatDateYmd(defaultEnd),
    };

    const $tbody = $(`${TABLE_SEL} tbody`);
    const rows = Array.isArray(schedules) ? schedules : [];

    if (readonly && rows.length === 0) {
        $tbody.html(
            `<tr><td colspan="6" class="text-center py-6 text-gray-400">ยังไม่มีรายการตารางการทำงาน</td></tr>`,
        );
        recalculateScheduleHours();
        return;
    }

    const initialRows =
        !readonly && rows.length === 0
            ? [
                  {
                      START_DATE: scheduleState.defaultStart,
                      END_DATE: scheduleState.defaultEnd,
                      TASK_DETAIL: '',
                      PLAN_HOURS: '',
                      REMARK: '',
                  },
              ]
            : rows;

    $tbody.html(
        initialRows
            .map((item, idx) => createRowHtml(item, idx + 1, readonly))
            .join(''),
    );
    recalculateScheduleHours();

    if (readonly) return;

    $(document)
        .off('click.f3Schedule', '#btn-add-schedule-row')
        .on('click.f3Schedule', '#btn-add-schedule-row', function () {
            const count = $(`${TABLE_SEL} tbody tr.f3-schedule-row`).length;
            $tbody.append(
                createRowHtml(
                    {
                        START_DATE: scheduleState.defaultStart,
                        END_DATE: scheduleState.defaultEnd,
                    },
                    count + 1,
                    false,
                ),
            );
            recalculateScheduleHours();
        });

    $(document)
        .off('click.f3Schedule', '.btn-remove-schedule-row')
        .on('click.f3Schedule', '.btn-remove-schedule-row', function () {
            $(this).closest('tr').remove();
            renumberRows();
            recalculateScheduleHours();
        });

    $(document)
        .off('input.f3Schedule', '.f3-plan-hours')
        .on('input.f3Schedule', '.f3-plan-hours', function () {
            recalculateScheduleHours();
        });
}

export function collectAndValidateSchedules({ allowEmpty = false } = {}) {
    setFeedback(FEEDBACK_SEL, '');
    const items = [];
    let errorMsg = '';

    $(`${TABLE_SEL} tbody tr.f3-schedule-row`).each(function (idx) {
        const rowNum = idx + 1;
        const $tr = $(this);
        const startDate = String($tr.find('.f3-start-date').val() ?? '').trim();
        const endDate = String($tr.find('.f3-end-date').val() ?? '').trim();
        const taskDetail = String($tr.find('.f3-task-detail').val() ?? '').trim();
        const planHoursRaw = String($tr.find('.f3-plan-hours').val() ?? '').trim();
        const remark = String($tr.find('.f3-row-remark').val() ?? '').trim();

        const isCompletelyBlank =
            !startDate && !endDate && !taskDetail && !planHoursRaw && !remark;
        if (isCompletelyBlank) {
            return;
        }

        const planHours = Number(planHoursRaw);

        if (!startDate || !endDate) {
            errorMsg = `แถวที่ ${rowNum}: กรุณาระบุวันที่เริ่ม (Start Date) และวันที่สิ้นสุด (End Date)`;
            return false;
        }
        if (dayjs(endDate).isBefore(dayjs(startDate), 'day')) {
            errorMsg = `แถวที่ ${rowNum}: วันที่สิ้นสุด (End Date) ต้องไม่น้อยกว่าวันที่เริ่ม (Start Date)`;
            return false;
        }
        if (!taskDetail) {
            errorMsg = `แถวที่ ${rowNum}: กรุณาระบุรายละเอียดงาน (Task / Work Detail)`;
            return false;
        }
        if (!Number.isFinite(planHours) || planHours <= 0) {
            errorMsg = `แถวที่ ${rowNum}: กรุณาระบุจำนวนชั่วโมง (Plan Hours) ที่มากกว่า 0`;
            return false;
        }

        items.push({
            SEQ_NO: items.length + 1,
            START_DATE: startDate,
            END_DATE: endDate,
            TASK_DETAIL: taskDetail,
            PLAN_HOURS: planHours,
            REMARK: remark,
        });
    });

    if (errorMsg) {
        setFeedback(FEEDBACK_SEL, errorMsg, 'error');
        return { valid: false, message: errorMsg, items: [] };
    }

    if (!allowEmpty && items.length === 0) {
        const msg = 'กรุณาเพิ่มรายการตารางการทำงานอย่างน้อย 1 รายการก่อนส่งอนุมัติ';
        setFeedback(FEEDBACK_SEL, msg, 'error');
        return { valid: false, message: msg, items: [] };
    }

    return { valid: true, message: '', items };
}
