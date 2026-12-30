import 'select2/dist/css/select2.min.css';
import select2 from 'select2';
import ExcelJS from 'exceljs';
import dayjs from 'dayjs';
import { showLoader } from '@amec/webasset/preloader';
import { showErrorMessage, showConfirm } from '@amec/webasset/utils';
import { setSelect2 } from '@amec/webasset/select2';
import { createTable } from '@amec/webasset/dataTable';
import { tableOption, tableFillSelect } from '../../utils';
import { getFormMaster, getFormDept, getFormMasterGroup } from '../../service';
import { updateFormMaster } from './data';

var table;
select2();
$(document).ready(async function (e) {
    try {
        await reloadTable();
        await bindEvents();
    } catch (error) {
        console.error(error);
        showErrorMessage();
        return;
    } finally {
        await showLoader({ show: false });
    }
});

async function populateFilters(data, dept) {
    const department = dept.map((owner) => ({
        value: owner.id,
        text: owner.name,
    }));
    await tableFillSelect('#table-owner-filter', department, 'value', 'text');
    await setSelect2({
        element: $('#table-owner-filter'),
        placeholder: 'Filter by VORGNO',
    });
}

function escapeRegex(value) {
    return String(value ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function bindEvents() {
    $('#table-search').on('input', function () {
        table.search($(this).val()).draw();
    });

    $('#table-owner-filter').on('change', function () {
        if (!table) return;
        const val = $(this).val() || '';
        if (val === '') {
            table.column(0).search('').draw();
        } else {
            table
                .column(0)
                .search(`^${escapeRegex(val)}$`, true, false)
                .draw();
        }
    });

    $('#reset-filter').on('click', function () {
        $('#table-search').val('');
        $('#table-owner-filter').val('').trigger('change.select2');

        table.search('');
        table.columns().search('');
        table.page('first').draw('full-reset');
    });

    $('#export').on('click', exportFormMaster);
}

async function exportFormMaster() {
    if (!table) return;
    const rows = table.rows({ search: 'applied' }).data().toArray();
    if (!rows.length) {
        showErrorMessage('No data available to export');
        return;
    }

    try {
        await showLoader();
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Form Master');

        sheet.columns = [
            { header: 'DEPT.', key: 'dept', width: 12 },
            { header: 'NNO', key: 'nno', width: 10 },
            { header: 'VORGNO', key: 'vorgno', width: 12 },
            { header: 'CYEAR', key: 'cyear', width: 10 },
            { header: 'VANAME', key: 'vaname', width: 18 },
            { header: 'Form Name', key: 'vname', width: 36 },
            { header: 'Description', key: 'vdesc', width: 42 },
            { header: 'Group', key: 'group', width: 14 },
            { header: 'Status', key: 'status', width: 12 },
        ];

        const headerRow = sheet.getRow(1);
        headerRow.font = { bold: true };
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE2E8F0' },
        };

        rows.forEach((row) => {
            sheet.addRow({
                dept: row.deptname ? row.deptname.code.toUpperCase() : '-',
                nno: row.NNO ?? '',
                vorgno: row.VORGNO ?? '',
                cyear: row.CYEAR ?? '',
                vaname: row.VANAME ?? '',
                vname: row.VNAME ?? '',
                vdesc: row.VDESC ?? '',
                group: row.groupName || 'General',
                status: row.CSTATUS === '1' ? 'Active' : 'Inactive',
            });
        });

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `form-master-${dayjs().format('YYYYMMDD')}.xlsx`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    } catch (error) {
        console.error(error);
        showErrorMessage('Error exporting data');
    } finally {
        await showLoader({ show: false });
    }
}

async function reloadTable() {
    const [data, dept, groups] = await Promise.all([
        getFormMaster(),
        getFormDept(),
        getFormMasterGroup(),
    ]);
    const mergedData = data.map((item) => {
        const deptInfo = dept.find((d) => d.link.includes(item.VORGNO));
        const matchedGroup =
            item.formmstGroup ||
            (item.VDIR != null && deptInfo
                ? groups.find(
                      (g) =>
                          deptInfo.link.includes(g.VGROUPORG) &&
                          String(g.VGROUP) === String(item.VDIR),
                  )
                : null);
        return {
            ...item,
            deptname: deptInfo ? deptInfo : null,
            groupName: matchedGroup?.VGROUPNAME || 'General',
        };
    });
    await populateFilters(mergedData, dept);
    if (!table) {
        await createTableOption(mergedData);
    } else {
        table.clear();
        table.rows.add(mergedData);
        table.draw();
    }
}

async function createTableOption(data) {
    const opt = { ...tableOption };
    opt.dom =
        '<"overflow-x-auto"t><"dt-footer-bar px-4 py-3 bg-base-100 border-t border-base-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs wf-mute"<"table-info"i><"table-page"p>>';
    opt.pagingType = 'simple_numbers';
    opt.language = {
        ...tableOption.language,
        info: 'Showing <strong class="text-primary">_START_ - _END_</strong> of <strong class="text-primary">_TOTAL_</strong> records',
        infoEmpty:
            'Showing <strong class="text-primary">0 - 0</strong> of <strong class="text-primary">0</strong> records',
        paginate: {
            previous: '«',
            next: '»',
            first: '«',
            last: '»',
        },
    };
    opt.data = data;
    opt.pageLength = 10;
    opt.order = [
        [3, 'asc'],
        [4, 'asc'],
        [2, 'asc'],
    ];
    opt.columns = [
        { data: 'deptname.id', className: 'hidden' },
        {
            data: 'deptname',
            title: 'DEPT.',
            className: 'hidden',
            render: function (data, type, row) {
                if (data === null) return '-';
                return data.code.toUpperCase();
            },
        },
        {
            data: 'NNO',
            title: 'NNO',
            className: 'text-center font-mono font-semibold sticky-column',
        },
        {
            data: 'VORGNO',
            title: 'VORGNO',
            className: 'text-center font-mono sticky-column',
        },
        {
            data: 'CYEAR',
            title: 'CYEAR',
            className: 'text-center font-mono sticky-column',
        },
        {
            data: 'VANAME',
            title: 'VANAME',
            className: 'font-mono font-bold text-primary text-nowrap',
        },
        {
            data: 'VNAME',
            title: 'Form Name',
            class: `text-left min-w-[360px]`,
            render: function (data, type, row) {
                return `<div class="flex flex-col gap-0.5">
                    <div class="font-bold text-base-content">${data}</div>
                    <div class="text-xs wf-mute">${row.VDESC == null ? '' : row.VDESC}</div>
                 </div>`;
            },
        },

        {
            data: 'groupName',
            title: 'Group',
            render: function (data) {
                return data || 'General';
            },
        },
        {
            data: 'CSTATUS',
            title: 'Status',
            className: 'text-center',
            render: function (data, type, row) {
                if (type === 'display') {
                    if (data === '1')
                        return '<div class="badge badge-xs badge-success font-mono font-bold uppercase">Active</div>';
                    else
                        return '<div class="badge badge-xs badge-error font-mono font-bold uppercase">Inactive</div>';
                }
                return data;
            },
        },
        {
            data: null,
            title: 'Action',
            orderable: false,
            className: 'text-center text-nowrap!',
            render: function (data, type, row) {
                return `<div class="inline-flex items-center gap-1">
                <a href="${process.env.APP_ENV}/admin/formmaster/detail/${row.NNO}/${row.VORGNO}/${row.CYEAR}/" class="btn btn-xs btn-outline btn-primary" title="Edit Form"><i class="fi fi-rr-play text-sm"></i></a>

                <a href="#" class="btn btn-xs btn-outline btn-error disable-form ${row.CSTATUS === '1' ? '' : 'hidden'}" title="Disable Form"><i class="fi fi-rr-ban text-sm"></i></a>

                <a href="#" class="btn btn-xs btn-outline border-base-300 enable-form ${row.CSTATUS === '1' ? 'hidden' : ''}" title="Enable Form"><i class="fi fi-rr-rotate-right text-sm"></i></a>

                <a href="${process.env.APP_ENV}/admin/formmaster/authen/${row.NNO}/${row.VORGNO}/${row.CYEAR}/" class="btn btn-xs btn-outline border-base-300" title="Permissions"><i class="fi fi-rr-user text-sm"></i></a>
                </div>`;
            },
        },
    ];
    const stylePagination = function () {
        const pagination = $(this).closest('.dt-container').find('.dt-paging');
        const nav = pagination.find('nav');
        nav.addClass('join');
        nav.find('.dt-paging-button').each(function () {
            const btn = $(this);
            const isCurrent = btn.hasClass('current');
            const isDisabled = btn.hasClass('disabled');

            btn.removeClass(
                'btn-primary btn-outline border-base-300 btn-disabled',
            ).addClass('join-item btn btn-xs');

            if (isCurrent) {
                btn.addClass('btn-primary');
            } else {
                btn.addClass('btn-outline border-base-300');
            }

            if (isDisabled && !isCurrent) {
                btn.addClass('btn-disabled');
            }
        });

        nav.find('.ellipsis').addClass(
            'join-item btn btn-xs btn-outline border-base-300 btn-disabled',
        );
    };
    opt.drawCallback = stylePagination;
    opt.initComplete = function (settings, json) {
        tableOption.initComplete.call(this, settings, json);
        stylePagination.call(this);
    };
    table = await createTable(opt);
}

$(document).on('click', '.disable-form', async function (e) {
    e.preventDefault();
    try {
        const confirm = await showConfirm({
            title: 'Are you sure you want to disable this form?',
            text: 'This action cannot be undone.',
            icon: 'warning',
            confirmButtonText: 'Yes, disable it!',
            cancelButtonText: 'Cancel',
        });
        if (!confirm) return;

        const row = table.row($(this).closest('tr'));
        const rowData = row.data();
        const data = {
            NNO: rowData.NNO,
            VORGNO: rowData.VORGNO,
            CYEAR: rowData.CYEAR,
            CSTATUS: '0',
        };

        const result = await updateFormMaster(data);
        if (result) {
            row.data({ ...rowData, CSTATUS: '0' }).draw();
        } else {
            showErrorMessage(result.message || 'Error disabling form');
        }
    } catch (error) {
        console.error(error);
        showErrorMessage(error.responseJSON?.message || 'Error disabling form');
    } finally {
        await showLoader({ show: false });
    }
});

$(document).on('click', '.enable-form', async function (e) {
    e.preventDefault();
    try {
        const row = table.row($(this).closest('tr'));
        const rowData = row.data();
        const data = {
            NNO: rowData.NNO,
            VORGNO: rowData.VORGNO,
            CYEAR: rowData.CYEAR,
            CSTATUS: '1',
        };
        await showLoader();
        const result = await updateFormMaster(data);
        if (result) {
            row.data({ ...rowData, CSTATUS: '1' }).draw();
        } else {
            showErrorMessage(result.message || 'Error enabling form');
        }
    } catch (error) {
        console.error(error);
        showErrorMessage(error.responseJSON?.message || 'Error enabling form');
    } finally {
        await showLoader({ show: false });
    }
});
