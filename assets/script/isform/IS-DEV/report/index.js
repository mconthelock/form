import '@flaticon/flaticon-uicons/css/all/all.css';
import 'select2/dist/css/select2.min.css';
import '@amec/webasset/css/select2.min.css';
import '@amec/webasset/css/dataTable.min.css';
import select2 from 'select2';
import { showLoader } from '@amec/webasset/preloader';
import { showMessage } from '@amec/webasset/utils';
import { setSelect2 } from '@amec/webasset/select2';
import { setDatePicker, clearDatefpk } from '@amec/webasset/flatpickr';
import { initApp } from '../../../utils';
import { fetchIsDevReport } from './data.js';
import {
    renderScopeHeader,
    applyScopeFilterVisibility,
    renderKpiCards,
    renderReportTable,
    adjustReportTableColumns,
    renderSummaryTab,
    openDetailModal,
} from './render.js';
import {
    summarizeRowsForOverview,
    renderBenefitSection,
    renderTimeScheduleSection,
} from './overview.js';
import { exportReportToExcel } from './export.js';

select2();

const state = {
    empNo: '',
    scope: null,
    allRows: [],
    filteredRows: [],
    byStatus: [],
    byDepartment: [],
    activeKpiBucket: 'all',
    filterOptionsInitialized: false,
    allDepartments: [],
};

function populateSelect($el, items, { valueKey, labelKey, placeholder }) {
    const current = $el.val();
    $el.empty().append(`<option value="">${placeholder}</option>`);
    (items || []).forEach((item) => {
        const val = typeof item === 'object' ? item[valueKey] : item;
        const label = typeof item === 'object' ? item[labelKey] : item;
        $el.append($('<option>', { value: String(val), text: String(label) }));
    });
    if (current && $el.find(`option[value="${current}"]`).length) {
        $el.val(current);
    }
}

function getSelectedCstValues() {
    const vals = [];
    $('.cst-toggle:checked').each(function () {
        vals.push(String($(this).val()));
    });
    return vals;
}

function buildFilterPayload() {
    const payload = { EMPNO: state.empNo };

    const keyword = String($('#filter-keyword').val() || '').trim();
    if (keyword) payload.KEYWORD = keyword;

    const planYear = $('#filter-planyear').val();
    if (planYear) payload.PLANYEAR = Number(planYear);

    const category = $('#filter-category').val();
    if (category) payload.CATEGORY = [Number(category)];

    const jobType = $('#filter-jobtype').val();
    if (jobType) payload.JOBTYPE = [Number(jobType)];

    const status = $('#filter-status').val();
    if (status) payload.STATUS = [Number(status)];

    const specStatus = $('#filter-spec-status').val();
    if (specStatus) payload.SPEC_STATUS = String(specStatus);

    if (state.scope?.level === 'ALL') {
        const divCode = $('#filter-division').val();
        if (divCode) payload.SDIVCODE = String(divCode);
    }

    if (state.scope?.level === 'ALL' || state.scope?.level === 'DIVISION') {
        const deptCode = $('#filter-department').val();
        if (deptCode) payload.SDEPCODE = String(deptCode);
    }

    const devPic = $('#filter-developer').val();
    if (devPic) payload.DEV_PIC = String(devPic);

    const dateFrom = String($('#filter-date-from').val() || '').trim();
    if (dateFrom) payload.DATE_FROM = dateFrom;

    const dateTo = String($('#filter-date-to').val() || '').trim();
    if (dateTo) payload.DATE_TO = dateTo;

    const cstValues = getSelectedCstValues();
    if (cstValues.length > 0 && cstValues.length < $('.cst-toggle').length) {
        payload.CST = cstValues;
    } else if (cstValues.length === 0) {
        payload.CST = ['__NONE__'];
    }

    return payload;
}

function filterRowsByKpiBucket(rows, bucket) {
    if (bucket === 'all') return rows;
    if (bucket === 'overdue') return rows.filter((r) => r.IS_OVERDUE);
    if (bucket === 'specUnconfirmed') {
        return rows.filter((r) => r.SPEC_CONFIRM?.userUnconfirmed);
    }
    return rows.filter((r) => r.STATUS_BUCKET === bucket);
}

async function initFilterDropdowns(filterOptions, scope) {
    if (state.filterOptionsInitialized || !filterOptions) return;

    populateSelect($('#filter-planyear'), filterOptions.planYears || [], {
        placeholder: 'All Years',
    });
    populateSelect($('#filter-jobtype'), filterOptions.types || [], {
        valueKey: 'TYPE_ID',
        labelKey: 'TYPE_DESC',
        placeholder: 'All Types',
    });
    populateSelect($('#filter-status'), filterOptions.statuses || [], {
        valueKey: 'STATUS_ID',
        labelKey: 'STATUS_DESC',
        placeholder: 'All Statuses',
    });
    populateSelect($('#filter-division'), filterOptions.divisions || [], {
        valueKey: 'code',
        labelKey: 'name',
        placeholder: 'All Divisions',
    });

    state.allDepartments = filterOptions.departments || [];
    populateSelect($('#filter-department'), state.allDepartments, {
        valueKey: 'code',
        labelKey: 'name',
        placeholder: 'All Departments',
    });
    populateSelect($('#filter-developer'), filterOptions.developers || [], {
        valueKey: 'code',
        labelKey: 'name',
        placeholder: 'All Developers',
    });

    if (scope?.level === 'DIVISION' && scope.divCode) {
        if (!$('#filter-division').find(`option[value="${scope.divCode}"]`).length) {
            $('#filter-division').append(
                $('<option>', {
                    value: scope.divCode,
                    text: scope.divName || scope.divCode,
                }),
            );
        }
        $('#filter-division').val(scope.divCode);
    }

    const selectIds = [
        '#filter-planyear',
        '#filter-category',
        '#filter-jobtype',
        '#filter-status',
        '#filter-spec-status',
        '#filter-division',
        '#filter-department',
        '#filter-developer',
    ];
    for (const sel of selectIds) {
        await setSelect2({ element: sel, allowClear: true });
    }

    state.filterOptionsInitialized = true;
}

async function loadReport() {
    try {
        await showLoader({ show: true });
        const data = await fetchIsDevReport(buildFilterPayload());
        state.scope = data.scope;
        state.allRows = Array.isArray(data.rows) ? data.rows : [];
        state.byStatus = Array.isArray(data.byStatus) ? data.byStatus : [];
        state.byDepartment = Array.isArray(data.byDepartment)
            ? data.byDepartment
            : [];

        renderScopeHeader(data.scope);
        applyScopeFilterVisibility(data.scope);
        await initFilterDropdowns(data.filterOptions, data.scope);

        state.filteredRows = filterRowsByKpiBucket(
            state.allRows,
            state.activeKpiBucket,
        );

        renderKpiCards(data.kpi, state.activeKpiBucket);
        await renderActiveViews();

        $('#btn-export-excel').prop('disabled', state.filteredRows.length === 0);
    } catch (err) {
        console.error('Load IS-DEV report failed:', err);
        await showMessage(err?.message || 'ไม่สามารถโหลดข้อมูลรายงานได้', 'error');
    } finally {
        await showLoader({ show: false });
    }
}

async function renderActiveViews() {
    const overviewData =
        state.activeKpiBucket === 'all'
            ? { byStatus: state.byStatus, byDepartment: state.byDepartment }
            : summarizeRowsForOverview(state.filteredRows, state.byStatus);

    renderSummaryTab(overviewData.byStatus, overviewData.byDepartment);
    renderBenefitSection(state.filteredRows, overviewData.byDepartment);
    renderTimeScheduleSection(state.filteredRows, {
        empNo: state.empNo,
        onOpenDetail: (row) => openDetailModal(row, state.empNo),
    });
    await renderReportTable(state.filteredRows, {
        empNo: state.empNo,
        onOpenDetail: (row) => openDetailModal(row, state.empNo),
    });
}

function activateTab(tab) {
    const $tabs = $('#report-tabs [role="tab"]');
    $tabs.each(function () {
        const isTarget = String($(this).data('tab')) === tab;
        $(this)
            .toggleClass('tab-active', isTarget)
            .attr('aria-selected', isTarget ? 'true' : 'false');
    });
    $('#tab-panel-summary').toggleClass('hidden', tab !== 'summary');
    $('#tab-panel-list').toggleClass('hidden', tab !== 'list');

    if (tab === 'list') {
        adjustReportTableColumns();
    }
}

function bindEvents() {
    $('#btn-apply-filter').on('click', () => {
        state.activeKpiBucket = 'all';
        loadReport();
    });

    $('#filter-keyword').on('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            state.activeKpiBucket = 'all';
            loadReport();
        }
    });

    $('#btn-reset-filter').on('click', async () => {
        $('#filter-keyword').val('');
        $('#filter-planyear, #filter-category, #filter-jobtype, #filter-status, #filter-spec-status, #filter-developer')
            .val('')
            .trigger('change');
        if (state.scope?.level === 'ALL') {
            $('#filter-division').val('').trigger('change');
        }
        if (state.scope?.level === 'ALL' || state.scope?.level === 'DIVISION') {
            $('#filter-department').val('').trigger('change');
        }
        clearDatefpk('#filter-date-from');
        clearDatefpk('#filter-date-to');
        $('.cst-toggle').prop('checked', true);
        state.activeKpiBucket = 'all';
        await loadReport();
    });

    // Cascade Division -> Department dropdown for ALL scope
    $('#filter-division').on('change', () => {
        if (state.scope?.level !== 'ALL') return;
        const selectedDiv = String($('#filter-division').val() || '');
        const matchingDepts = selectedDiv
            ? state.allDepartments.filter((d) => d.divCode === selectedDiv)
            : state.allDepartments;
        populateSelect($('#filter-department'), matchingDepts, {
            valueKey: 'code',
            labelKey: 'name',
            placeholder: 'All Departments',
        });
        $('#filter-department').val('').trigger('change');
    });

    // CST checkboxes trigger reload immediately for responsive toggle
    $('.cst-toggle').on('change', () => {
        loadReport();
    });

    // KPI Card quick filter (client-side on current loaded dataset)
    $('.kpi-card').on('click', async function () {
        const bucket = String($(this).data('kpi-filter') || 'all');
        state.activeKpiBucket =
            state.activeKpiBucket === bucket && bucket !== 'all' ? 'all' : bucket;
        state.filteredRows = filterRowsByKpiBucket(
            state.allRows,
            state.activeKpiBucket,
        );

        $('.kpi-card').removeClass('ring-2 ring-primary bg-primary/5');
        $(`.kpi-card[data-kpi-filter="${state.activeKpiBucket}"]`).addClass(
            'ring-2 ring-primary bg-primary/5',
        );

        await renderActiveViews();
        $('#btn-export-excel').prop('disabled', state.filteredRows.length === 0);
    });

    // Tabs switching (click + keyboard ArrowLeft / ArrowRight)
    $('#report-tabs [role="tab"]')
        .on('click', function () {
            activateTab(String($(this).data('tab')));
        })
        .on('keydown', function (e) {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            e.preventDefault();
            const $tabs = $('#report-tabs [role="tab"]');
            const idx = $tabs.index(this);
            const nextIdx =
                e.key === 'ArrowRight'
                    ? (idx + 1) % $tabs.length
                    : (idx - 1 + $tabs.length) % $tabs.length;
            const $next = $tabs.eq(nextIdx);
            $next.trigger('focus');
            activateTab(String($next.data('tab')));
        });

    // Export Excel
    $('#btn-export-excel').on('click', async () => {
        try {
            await exportReportToExcel(state.filteredRows);
        } catch (err) {
            console.error('Export Excel failed:', err);
            await showMessage('ไม่สามารถส่งออกไฟล์ Excel ได้', 'error');
        }
    });
}

$(document).ready(async function () {
    try {
        await initApp();
    } catch (e) {
        // Allow standalone/test rendering even if sidebar initApp fails
        console.warn('initApp warning:', e);
    }

    state.empNo =
        String($('#REPORT_EMPNO').val() || '').trim() ||
        String($('#user-login').attr('empno') || '').trim();

    setDatePicker({ element: '#filter-date-from' });
    setDatePicker({ element: '#filter-date-to' });

    bindEvents();

    if (!state.empNo) {
        await showLoader({ show: false });
        await showMessage('ไม่พบรหัสพนักงานผู้ใช้งาน กรุณาเข้าสู่ระบบใหม่อีกครั้ง', 'error');
        return;
    }

    await loadReport();
});
