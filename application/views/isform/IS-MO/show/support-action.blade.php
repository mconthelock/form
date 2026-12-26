<header class="flex items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
    <div class="flex items-center gap-3">
        <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">05</span>
        <div>
            <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Support Operation &amp; Resolution</h2>
            <div class="text-sm text-gray-500">บันทึกผลการตรวจสอบและดำเนินการของทีม IS Support</div>
        </div>
    </div>
</header>
<div class="bg-white p-5 flex flex-col gap-5">
    {{-- Read-only summary --}}
    <div id="support-readonly-wrap" class="flex flex-col gap-5">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Actual Start Date / วันที่เริ่มดำเนินการ
                </legend>
                <div class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800 font-mono"
                    id="view-actual-start">-</div>
            </fieldset>

            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Actual End Date / วันที่แล้วเสร็จ
                </legend>
                <div class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800 font-mono"
                    id="view-actual-end">-</div>
            </fieldset>

            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Actual Hours / ชั่วโมงทำงานจริง
                </legend>
                <div class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800 font-mono"
                    id="view-actual-hours">-</div>
            </fieldset>
        </div>

        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Root Cause / สาเหตุของปัญหา
            </legend>
            <div class="bg-gray-50 border border-gray-300 px-3 py-2.5 min-h-20 text-base text-gray-800 whitespace-pre-line"
                id="view-root-cause">-</div>
        </fieldset>

        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Action Taken / การดำเนินการแก้ไขหรือติดตั้ง
            </legend>
            <div class="bg-gray-50 border border-gray-300 px-3 py-2.5 min-h-24 text-base text-gray-800 whitespace-pre-line"
                id="view-action-taken">-</div>
        </fieldset>
    </div>

    {{-- Editable form (shown only when PIC is active approver at step CEXTDATA = 02) --}}
    <div id="support-edit-wrap" class="hidden print:hidden flex flex-col gap-5">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Actual Start Date / วันที่เริ่มดำเนินการ <span class="text-red-500">*</span>
                </legend>
                <input type="text" class="input w-full text-base" id="actual-start-date" name="actual_start_date"
                    autocomplete="off" placeholder="YYYY-MM-DD" />
            </fieldset>

            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Actual End Date / วันที่แล้วเสร็จ <span class="text-red-500">*</span>
                </legend>
                <input type="text" class="input w-full text-base" id="actual-end-date" name="actual_end_date"
                    autocomplete="off" placeholder="YYYY-MM-DD" />
            </fieldset>

            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Actual Hours / ชั่วโมงทำงานจริง <span class="text-red-500">*</span>
                </legend>
                <input type="number" class="input w-full text-base font-mono" id="actual-hours" name="actual_hours"
                    min="0.5" step="0.5" placeholder="เช่น 1.5, 2, 4" />
            </fieldset>
        </div>

        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Root Cause / สาเหตุของปัญหา
            </legend>
            <textarea class="textarea w-full h-28 text-base" id="support-root-cause" name="root_cause" maxlength="1000"
                placeholder="ระบุสาเหตุที่ตรวจสอบพบ เช่น RAM หลวม, Harddisk เสีย, Driver ไม่รองรับ"></textarea>
        </fieldset>

        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Action Taken / การดำเนินการแก้ไขหรือติดตั้ง <span class="text-red-500">*</span>
            </legend>
            <textarea class="textarea w-full h-32 text-base" id="support-action-taken" name="action_taken" maxlength="2000"
                placeholder="ระบุรายละเอียดการซ่อม, การเปลี่ยนอะไหล่, การแก้ไขปัญหา หรือการติดตั้ง Software"></textarea>
        </fieldset>

        <div id="support-save-feedback" class="hidden text-sm"></div>
    </div>
</div>
