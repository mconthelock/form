<header class="flex items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
    <div class="flex items-center gap-3">
        <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">05</span>
        <div>
            <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Support Operation &amp; Resolution</h2>
            <div class="text-sm text-gray-500">บันทึกผลการตรวจสอบและดำเนินการของทีม IS Support</div>
        </div>
    </div>
    <span id="view-support-status-badge" class="badge badge-neutral text-sm">รอดำเนินการ</span>
</header>
<div class="bg-white p-5 flex flex-col gap-5">
    {{-- Read-only summary (shown to non-approvers or after completion) --}}
    <div id="support-readonly-wrap" class="flex flex-col gap-5">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Support In-Charge / ผู้รับผิดชอบ
                </legend>
                <div class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800"
                    id="view-support-pic">-</div>
            </fieldset>

            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Actual Start Date / วันที่เริ่มดำเนินการ
                </legend>
                <div class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800"
                    id="view-actual-start">-</div>
            </fieldset>

            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Actual End Date / วันที่แล้วเสร็จ
                </legend>
                <div class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800"
                    id="view-actual-end">-</div>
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

    {{-- Editable form (shown when current user is an active approver/support) --}}
    <div id="support-edit-wrap" class="hidden print:hidden flex flex-col gap-5">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Support In-Charge / ผู้รับผิดชอบ
                </legend>
                <select class="select w-full text-base" id="support-pic" name="support_pic">
                    <option value="">-- เลือกผู้รับผิดชอบ (IS Support) --</option>
                </select>
            </fieldset>

            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Operation Status / สถานะการดำเนินงาน
                </legend>
                <select class="select w-full text-base" id="support-status" name="support_status">
                    <option value="1">รอดำเนินการ (Pending)</option>
                    <option value="2">กำลังดำเนินการ (In Progress)</option>
                    <option value="4">รออะไหล่ / รอผู้ขาย (Waiting Parts/Vendor)</option>
                    <option value="3">ดำเนินการเสร็จสิ้น (Completed)</option>
                </select>
            </fieldset>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Actual Start Date / วันที่เริ่มดำเนินการ
                </legend>
                <input type="text" class="input w-full text-base" id="actual-start-date" name="actual_start_date"
                    placeholder="เลือกวันที่เริ่มดำเนินการ" />
            </fieldset>

            <fieldset class="fieldset">
                <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                    Actual End Date / วันที่แล้วเสร็จ
                </legend>
                <input type="text" class="input w-full text-base" id="actual-end-date" name="actual_end_date"
                    placeholder="เลือกวันที่แล้วเสร็จ" />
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
                Action Taken / การดำเนินการแก้ไขหรือติดตั้ง
            </legend>
            <textarea class="textarea w-full h-32 text-base" id="support-action-taken" name="action_taken" maxlength="2000"
                placeholder="ระบุรายละเอียดการซ่อม, การเปลี่ยนอะไหล่, การแก้ไขปัญหา หรือการติดตั้ง Software"></textarea>
        </fieldset>

        <div class="flex items-center justify-between gap-3 pt-1">
            <span id="support-save-feedback" class="hidden text-sm"></span>
            <button type="button" id="btn-save-support" class="btn btn-primary gap-2 ml-auto">
                <span class="loading loading-spinner loading-sm hidden"></span>
                <i class="fi fi-rr-disk text-base"></i>
                <span>บันทึกผลการดำเนินงาน (Save Support Result)</span>
            </button>
        </div>
    </div>
</div>
