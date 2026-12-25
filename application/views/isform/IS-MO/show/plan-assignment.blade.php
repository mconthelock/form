<header class="flex items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
    <div class="flex items-center gap-3">
        <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">04</span>
        <div>
            <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Assignment &amp; Work Schedule</h2>
            <div class="text-sm text-gray-500">กำหนดผู้ปฏิบัติงาน แผนเริ่มงาน แผนจบงาน และจำนวนชั่วโมงทำงาน</div>
        </div>
    </div>
</header>
<div class="bg-white p-5 flex flex-col gap-5">
    {{-- Read-only summary (shown to non-step-01 users or after completion) --}}
    <div id="plan-readonly-wrap" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Assigned Worker / ชื่อคนทำงาน
            </legend>
            <div class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800"
                id="view-plan-pic">-</div>
        </fieldset>

        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Plan Start / แผนเริ่มงาน
            </legend>
            <div class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800 font-mono"
                id="view-plan-start">-</div>
        </fieldset>

        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Plan End / แผนจบงาน
            </legend>
            <div class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800 font-mono"
                id="view-plan-end">-</div>
        </fieldset>

        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Plan Hours / จำนวนชั่วโมงทำงาน
            </legend>
            <div class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800 font-mono"
                id="view-plan-hours">-</div>
        </fieldset>
    </div>

    {{-- Editable form (shown only when active approver is at step CEXTDATA = 01) --}}
    <div id="plan-edit-wrap" class="hidden print:hidden flex flex-col gap-5">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Assigned Worker / ชื่อคนทำงาน <span class="text-red-500">*</span>
                </legend>
                <select class="select w-full text-base" id="plan-worker-pic" name="plan_worker_pic">
                    <option value="">-- เลือกผู้ปฏิบัติงาน --</option>
                </select>
            </fieldset>

            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Plan Start / แผนเริ่มงาน <span class="text-red-500">*</span>
                </legend>
                <input type="text" class="input w-full text-base" id="plan-start-date" name="plan_start_date"
                    autocomplete="off" placeholder="YYYY-MM-DD" />
            </fieldset>

            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Plan End / แผนจบงาน <span class="text-red-500">*</span>
                </legend>
                <input type="text" class="input w-full text-base" id="plan-end-date" name="plan_end_date"
                    autocomplete="off" placeholder="YYYY-MM-DD" />
            </fieldset>

            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Plan Hours / จำนวนชั่วโมงทำงาน <span class="text-red-500">*</span>
                </legend>
                <input type="number" class="input w-full text-base font-mono" id="plan-hours" name="plan_hours"
                    min="0.5" step="0.5" placeholder="เช่น 2, 4.5, 8" />
            </fieldset>
        </div>

        <div class="flex items-center justify-between gap-3 pt-1">
            <span id="plan-save-feedback" class="hidden text-sm"></span>
            <button type="button" id="btn-save-plan" class="btn btn-primary gap-2 ml-auto">
                <span class="loading loading-spinner loading-sm hidden"></span>
                <i class="fi fi-rr-disk text-base"></i>
                <span>บันทึกแผนการทำงาน (Save Schedule)</span>
            </button>
        </div>
    </div>
</div>
