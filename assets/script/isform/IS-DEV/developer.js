import dayjs from 'dayjs';
import { showMessage } from '@amec/webasset/utils';
import { addDeveloperIsDev, deleteDeveloperIsDev } from './data.js';
import {
    TARGET_APPROVER_DEPT,
    escapeHtml,
    getFormKeys,
    getActiveApprovalContext,
    setFeedback,
    setButtonLoading,
    loadDepartmentUsers,
    renderUserOptions,
} from './shared.js';

const FEEDBACK_SEL = '#step01-dev-feedback';

let devAssignState = {
    editable: false,
    developers: [],
    candidates: [],
};

function formatPlanDate(value) {
    if (!value) return '-';
    const d = dayjs(value);
    return d.isValid() ? d.format('YYYY-MM-DD') : String(value);
}

function renderDeveloperTable() {
    const $tbody = $('#table-dev-assignment tbody');
    const devs = [...devAssignState.developers].sort(
        (a, b) => Number(a.DEV_SEQ ?? 0) - Number(b.DEV_SEQ ?? 0),
    );
    $('#step01-dev-count').text(`${devs.length} คน`);

    if (devs.length === 0) {
        const colspan = devAssignState.editable ? 7 : 6;
        $tbody.html(
            `<tr><td colspan="${colspan}" class="text-center py-4 text-gray-400">ยังไม่มีการกำหนดผู้รับผิดชอบ (IS-Developer)</td></tr>`,
        );
        return;
    }

    const rowsHtml = devs.map((dev) => {
        const picCode = String(dev.DEV_PIC ?? '').trim();
        const candidate = devAssignState.candidates.find(
            (u) => String(u.SEMPNO ?? '').trim() === picCode,
        );
        const picName = dev.info?.SNAME || candidate?.SNAME || '';
        const picLabel = picName ? `${picCode} - ${picName}` : picCode;
        const planTime = Number(dev.DEV_PLANTIME ?? 0);
        const seq = Number(dev.DEV_SEQ ?? 0);

        const actionCell = devAssignState.editable
            ? `<td class="text-center">
                <button type="button" class="btn btn-xs btn-error btn-outline btn-delete-developer" data-seq="${escapeHtml(seq)}" title="ลบรายการ">
                    <i class="fi fi-rr-trash"></i>
                </button>
               </td>`
            : '';

        return `<tr data-seq="${escapeHtml(seq)}">
            <td class="text-center font-mono font-semibold">${escapeHtml(seq)}</td>
            <td>${escapeHtml(picLabel)}</td>
            <td>${escapeHtml(dev.DEV_TITLE ?? '-')}</td>
            <td class="text-center font-mono">${escapeHtml(formatPlanDate(dev.DEV_PLANSTART))}</td>
            <td class="text-center font-mono">${escapeHtml(formatPlanDate(dev.DEV_PLANEND))}</td>
            <td class="text-right font-mono">${escapeHtml(Number.isFinite(planTime) ? planTime : '-')}</td>
            ${actionCell}
        </tr>`;
    });

    $tbody.html(rowsHtml.join(''));
}

export async function validateDeveloperAssignmentBeforeApprove() {
    if (devAssignState.editable && devAssignState.developers.length === 0) {
        await showMessage(
            'กรุณาเพิ่มผู้รับผิดชอบ (IS-Developer) อย่างน้อย 1 คนก่อนอนุมัติ',
        );
        return false;
    }
    return true;
}

export async function initDeveloperAssignment(row, empNo) {
    const { isApprover, isCextdata01 } = getActiveApprovalContext(
        row.form,
        empNo,
    );
    const isEditable = isApprover && isCextdata01;
    const developers = Array.isArray(row.developers) ? [...row.developers] : [];

    devAssignState = { editable: isEditable, developers, candidates: [] };

    if (!isEditable && developers.length === 0) {
        $('#step01-developer-section').addClass('hidden');
        return;
    }

    $('#step01-developer-section').removeClass('hidden');
    $('#step01-dev-form').toggleClass('hidden', !isEditable);
    $('#table-dev-assignment .dev-action-col').toggleClass(
        'hidden',
        !isEditable,
    );
    setFeedback(FEEDBACK_SEL, '');

    if (isEditable) {
        try {
            devAssignState.candidates = await loadDepartmentUsers({
                dept: TARGET_APPROVER_DEPT,
            });
        } catch (err) {
            console.error('Error loading IS-Developer candidates:', err);
            setFeedback(
                FEEDBACK_SEL,
                'ไม่สามารถโหลดรายชื่อ IS-Developer ได้',
                'error',
            );
        }
        renderUserOptions(
            $('#dev-pic-select'),
            devAssignState.candidates,
            '-- เลือก IS-Developer --',
        );
    }

    renderDeveloperTable();

    $(document)
        .off('click.devAssign', '#btn-add-developer')
        .on('click.devAssign', '#btn-add-developer', async function () {
            if (!devAssignState.editable) return;

            const devPic = String($('#dev-pic-select').val() ?? '').trim();
            const devTitle = String($('#dev-title-input').val() ?? '').trim();
            const devPlanTime = Number($('#dev-plantime-input').val());
            const devPlanStart = String(
                $('#dev-planstart-input').val() ?? '',
            ).trim();
            const devPlanEnd = String(
                $('#dev-planend-input').val() ?? '',
            ).trim();

            const validationRules = [
                [!devPic, 'กรุณาเลือก IS-Developer (PIC)', '#dev-pic-select'],
                [!devTitle, 'กรุณาระบุงาน / หน้าที่รับผิดชอบ', '#dev-title-input'],
                [
                    !Number.isFinite(devPlanTime) || devPlanTime <= 0,
                    'กรุณาระบุ Plan Time (ชั่วโมง) ที่มากกว่า 0',
                    '#dev-plantime-input',
                ],
                [
                    !devPlanStart || !devPlanEnd,
                    'กรุณาระบุวันที่ Plan Start และ Plan End',
                    null,
                ],
                [
                    dayjs(devPlanEnd).isBefore(dayjs(devPlanStart), 'day'),
                    'วันที่ Plan End ต้องไม่น้อยกว่า Plan Start',
                    '#dev-planend-input',
                ],
            ];

            for (const [invalid, msg, focusSel] of validationRules) {
                if (invalid) {
                    setFeedback(FEEDBACK_SEL, msg, 'error');
                    if (focusSel) $(focusSel).trigger('focus');
                    await showMessage(msg);
                    return;
                }
            }

            const maxSeq = devAssignState.developers.reduce(
                (max, d) => Math.max(max, Number(d.DEV_SEQ ?? 0)),
                0,
            );
            const payload = {
                ...getFormKeys({ numeric: true }),
                DEV_SEQ: maxSeq + 1,
                DEV_PIC: devPic,
                DEV_TITLE: devTitle,
                DEV_PLANTIME: devPlanTime,
                DEV_PLANSTART: devPlanStart,
                DEV_PLANEND: devPlanEnd,
            };

            const $btn = $('#btn-add-developer');
            setButtonLoading($btn, true);
            setFeedback(FEEDBACK_SEL, '');

            try {
                const created = await addDeveloperIsDev(payload);
                const candidate = devAssignState.candidates.find(
                    (u) => String(u.SEMPNO ?? '').trim() === devPic,
                );
                const record =
                    created && created.DEV_PIC
                        ? created
                        : { ...payload, info: candidate || null };
                devAssignState.developers.push(record);
                renderDeveloperTable();

                $(
                    '#dev-pic-select, #dev-title-input, #dev-plantime-input, #dev-planstart-input, #dev-planend-input',
                ).val('');
                setFeedback(
                    FEEDBACK_SEL,
                    'เพิ่มผู้รับผิดชอบเรียบร้อยแล้ว',
                    'success',
                );
                await showMessage('เพิ่มผู้รับผิดชอบเรียบร้อยแล้ว', 'success');
            } catch (err) {
                console.error('Error adding developer:', err);
                setFeedback(
                    FEEDBACK_SEL,
                    'เกิดข้อผิดพลาดในการเพิ่มผู้รับผิดชอบ',
                    'error',
                );
                await showMessage('เกิดข้อผิดพลาดในการเพิ่มผู้รับผิดชอบ');
            } finally {
                setButtonLoading($btn, false);
            }
        });

    $(document)
        .off('click.devAssign', '.btn-delete-developer')
        .on('click.devAssign', '.btn-delete-developer', async function () {
            if (!devAssignState.editable) return;
            const seq = Number($(this).data('seq'));
            if (!Number.isFinite(seq) || seq <= 0) return;

            const $btn = $(this);
            $btn.prop('disabled', true);
            setFeedback(FEEDBACK_SEL, '');

            try {
                await deleteDeveloperIsDev({
                    ...getFormKeys({ numeric: true }),
                    DEV_SEQ: seq,
                });
                devAssignState.developers = devAssignState.developers.filter(
                    (d) => Number(d.DEV_SEQ) !== seq,
                );
                renderDeveloperTable();
                setFeedback(
                    FEEDBACK_SEL,
                    'ลบผู้รับผิดชอบเรียบร้อยแล้ว',
                    'success',
                );
                await showMessage('ลบผู้รับผิดชอบเรียบร้อยแล้ว', 'success');
            } catch (err) {
                console.error('Error deleting developer:', err);
                setFeedback(
                    FEEDBACK_SEL,
                    'เกิดข้อผิดพลาดในการลบผู้รับผิดชอบ',
                    'error',
                );
                await showMessage('เกิดข้อผิดพลาดในการลบผู้รับผิดชอบ');
            } finally {
                $btn.prop('disabled', false);
            }
        });
}
