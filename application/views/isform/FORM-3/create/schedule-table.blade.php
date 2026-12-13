@php
    $isView = !empty($view);
@endphp

<header class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
    <div class="flex items-center gap-3">
        <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">02</span>
        <div>
            <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Programmer Work Schedule</h2>
            <div class="text-sm text-gray-500">กำหนดช่วงเวลาการทำงาน รายละเอียดงาน และจำนวนชั่วโมงที่ใช้</div>
        </div>
    </div>
    @if (!$isView)
        <button type="button" id="btn-add-schedule-row" class="btn btn-sm btn-primary gap-2 print:hidden">
            <i class="fi fi-rr-plus"></i>
            <span>เพิ่มรายการงาน</span>
        </button>
    @endif
</header>

<div class="bg-white p-5 flex flex-col gap-4">
    <div id="f3-schedule-feedback" role="status" aria-live="polite" class="hidden text-sm"></div>

    <div class="overflow-x-auto border border-gray-300">
        <table id="table-form3-schedule" class="table-edit w-full text-sm">
            <thead class="bg-gray-100 text-gray-700 font-mono text-sm uppercase">
                <tr>
                    <th class="w-14 text-center">#</th>
                    <th class="w-40 text-center">Start Date</th>
                    <th class="w-40 text-center">End Date</th>
                    <th>Task / Work Detail</th>
                    <th class="w-36 text-right">Plan Hours</th>
                    <th class="w-56">Remark</th>
                    @if (!$isView)
                        <th class="w-20 text-center print:hidden">Action</th>
                    @endif
                </tr>
            </thead>
            <tbody></tbody>
            <tfoot class="bg-gray-100 font-mono font-bold text-sm">
                <tr>
                    <td colspan="4" class="text-right px-3 py-2">
                        Total Scheduled Hours (vs FORM-1 Plan: <span id="f3-budget-hours">0.00</span> Hrs)
                    </td>
                    <td class="text-right px-3 py-2">
                        <span id="f3-total-hours" class="text-base">0.00</span>
                    </td>
                    <td colspan="{{ $isView ? 1 : 2 }}" class="px-3 py-2">
                        <span id="f3-hours-status" class="text-sm font-sans font-normal text-gray-600"></span>
                    </td>
                </tr>
            </tfoot>
        </table>
    </div>
</div>
