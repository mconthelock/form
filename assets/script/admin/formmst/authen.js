import 'select2/dist/css/select2.min.css';
import select2 from 'select2';
import { showLoader } from '@amec/webasset/preloader';
import { showErrorMessage } from '@amec/webasset/utils';
import { setSelect2 } from '@amec/webasset/select2';
import { createTable } from '@amec/webasset/dataTable';
import {
    tableOption,
    tableFillSelect,
    bindTableColumnSearch,
} from '../../utils';
import { getOrganizations, getFormAuthen } from '../../service';
import { setFormNo, updateFormAuthen } from './data';

var table;
var currentFormNo = null;
select2();
$(document).ready(async function (e) {
    try {
        await reloadTable();
        await bindEvents();
    } catch (error) {
        console.error(error);
        showErrorMessage(error);
        return;
    } finally {
        await showLoader({ show: false });
    }
});

async function populateFilters() {
    const organizations = await getOrganizations();
    var orgData = organizations.data
        .filter((item) => !item.SDIV.includes('Cancel'))
        .filter((item) => !item.SDEPT.includes('Cancel'))
        .filter((item) => !item.SSEC.includes('Cancel'));

    //Division Filter
    const divisions = [...new Set(orgData.map((item) => item.SDIVCODE))].filter(
        (item) => item,
    );
    const divOptions = divisions.map((divCode) => {
        const divData = orgData.find((item) => item.SDIVCODE === divCode);
        return {
            value: divCode,
            text: divData?.SDIV || divCode,
        };
    });
    await tableFillSelect(
        '#table-division-filter',
        divOptions,
        'value',
        'text',
    );
    await setSelect2({
        element: $('#table-division-filter'),
        placeholder: 'Filter by Division',
    });

    // Department Filter
    const department = [
        ...new Set(orgData.map((item) => item.SDEPCODE)),
    ].filter((item) => item);
    const depOptions = department.map((depCode) => {
        const depData = orgData.find((item) => item.SDEPCODE === depCode);
        return {
            value: depCode,
            text: depData?.SDEPT || depCode,
        };
    });
    await tableFillSelect(
        '#table-department-filter',
        depOptions,
        'value',
        'text',
    );
    await setSelect2({
        element: $('#table-department-filter'),
        placeholder: 'Filter by Department',
    });

    //Section Filter
    const section = [...new Set(orgData.map((item) => item.SSECCODE))].filter(
        (item) => item,
    );
    const secOptions = section.map((secCode) => {
        const secData = orgData.find((item) => item.SSECCODE === secCode);
        return {
            value: secCode,
            text: secData?.SSEC || secCode,
        };
    });
    await tableFillSelect('#table-section-filter', secOptions, 'value', 'text');
    await setSelect2({
        element: $('#table-section-filter'),
        placeholder: 'Filter by Section',
    });
}

function bindEvents() {
    bindTableColumnSearch(table, '#table-search', [4, 5, 6, 7, 8]);

    $('#table-division-filter').on('change', function () {
        table
            .column(0)
            .search('^' + $(this).val() + '$', true, false)
            .draw();
    });

    $('#table-department-filter').on('change', function () {
        table
            .column(1)
            .search('^' + $(this).val() + '$', true, false)
            .draw();
    });

    $('#table-section-filter').on('change', function () {
        table
            .column(2)
            .search('^' + $(this).val() + '$', true, false)
            .draw();
    });

    $('#reset-filter').on('click', function () {
        $('#table-search').val('');
        $('#table-division-filter').val('').trigger('change.select2');
        $('#table-department-filter').val('').trigger('change.select2');
        $('#table-section-filter').val('').trigger('change.select2');

        table.search('');
        table.columns().search('');
        table.page('first').draw('full-reset');
    });
}

async function reloadTable() {
    await populateFilters();
    const formno = await setFormNo();
    if (formno === null) {
        throw new Error('Form Master not found');
    }
    currentFormNo = formno;

    const data = await getFormAuthen(formno.nno, formno.orgno, formno.cyear);
    const dataFiltered = data.filter((item) => parseInt(item.SPOSCODE) < 98);
    if (!table) {
        await createTableOption(dataFiltered);
    } else {
        table.clear();
        table.rows.add(dataFiltered);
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
    opt.pageLength = 20;
    opt.order = [
        [0, 'asc'],
        [1, 'asc'],
        [2, 'asc'],
        [3, 'asc'],
    ];
    opt.columns = [
        { data: 'SDIVCODE', className: 'hidden' },
        { data: 'SDEPCODE', className: 'hidden' },
        { data: 'SSECCODE', className: 'hidden' },
        { data: 'STARTDATE', className: 'hidden' },
        {
            data: 'SEMPNO',
            title: 'Employee No.',
            className: 'font-mono font-semibold text-primary sticky-column',
        },
        {
            data: 'SNAME',
            title: 'Name',
            className: 'font-medium sticky-column',
        },
        {
            data: 'SDIV',
            title: 'Division',
            className: 'sticky-column',
        },
        { data: 'SDEPT', title: 'Department' },
        {
            data: 'SSEC',
            title: 'Section',
        },
        {
            data: 'SPOSNAME',
            title: 'Position',
        },
        {
            data: 'auth',
            title: `<input type="checkbox" class="checkbox checkbox-xs border-white check-all" data-id="2" /> ADM`,
            className: 'text-start text-nowrap',
            sortable: false,
            render: function (data, type, row) {
                return `<label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="radio" name="auth-${row.SEMPNO}" class="radio radio-xs radio-primary" value="002" ${data[0]?.CAUTHNO == '002' ? 'checked' : ''} /> <span>ADM</span></label>`;
            },
        },
        {
            data: 'auth',
            title: `<input type="checkbox" class="checkbox checkbox-xs border-white check-all" data-id="1" /> OPR`,
            className: 'text-start text-nowrap',
            sortable: false,
            render: function (data, type, row) {
                return `<label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="radio" name="auth-${row.SEMPNO}" class="radio radio-xs radio-primary" value="001" ${data[0]?.CAUTHNO == '001' ? 'checked' : ''} /> <span>OPR</span></label>`;
            },
        },
        {
            data: 'auth',
            title: `<input type="checkbox" class="checkbox checkbox-xs border-white check-all" data-id="3" /> USR`,
            className: 'text-start text-nowrap',
            sortable: false,
            render: function (data, type, row) {
                return `<label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="radio" name="auth-${row.SEMPNO}" class="radio radio-xs radio-primary" value="003" ${data[0]?.CAUTHNO == '003' || data.length == 0 ? 'checked' : ''} /> <span>USR</span></label>`;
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

$(document).on(
    'change',
    '#table input[type="radio"][name^="auth-"]',
    async function () {
        const radio = $(this);
        const rowEl = radio.closest('tr');
        const dtRow = table.row(rowEl);
        const rowData = dtRow.data();
        const empNo = rowData?.SEMPNO;
        const role = radio.val();
        const prevRole = rowData?.auth?.[0]?.CAUTHNO || '003';

        if (!empNo || !role) {
            return;
        }

        try {
            const formno = currentFormNo || (await setFormNo());
            if (!formno) {
                throw new Error('Form Master not found');
            }

            await updateFormAuthen({
                NFRMNO: formno.nno,
                VORGNO: formno.orgno,
                CYEAR: formno.cyear,
                VEMPNO: empNo,
                CAUTHNO: role,
            });

            dtRow.data({
                ...rowData,
                auth: [{ CAUTHNO: role }],
            });
        } catch (err) {
            console.error(err);
            $(`input[name="auth-${empNo}"][value="${prevRole}"]`).prop(
                'checked',
                true,
            );
            showErrorMessage(err);
        }
    },
);

$(document).on('click', '.check-all', async function () {
    try {
        await showLoader({ show: true });
        const id = Number($(this).data('id'));
        const role = id === 1 ? '001' : id === 2 ? '002' : '003';
        const formno = currentFormNo || (await setFormNo());
        if (!formno) {
            throw new Error('Form Master not found');
        }
        const no = formno.nno;
        const vorg = formno.orgno;
        const cyear = formno.cyear;

        const rowIndexes = table
            .rows({ page: 'all', search: 'applied' })
            .indexes()
            .toArray();
        const chunkSize = 5;

        for (let i = 0; i < rowIndexes.length; i += chunkSize) {
            const chunk = rowIndexes.slice(i, i + chunkSize);
            await Promise.all(
                chunk.map(async (rowIndex) => {
                    const rowData = table.row(rowIndex).data();
                    const empNo = rowData?.SEMPNO;
                    if (!empNo) {
                        return;
                    }

                    await updateFormAuthen({
                        NFRMNO: no,
                        VORGNO: vorg,
                        CYEAR: cyear,
                        VEMPNO: empNo,
                        CAUTHNO: role,
                    });

                    const nextRowData = {
                        ...rowData,
                        auth: [{ CAUTHNO: role }],
                    };

                    table.row(rowIndex).data(nextRowData);
                }),
            );
        }

        table.rows().invalidate().draw(false);
    } catch (err) {
        console.error(err);
        showErrorMessage(err);
    } finally {
        await showLoader({ show: false });
    }
});
