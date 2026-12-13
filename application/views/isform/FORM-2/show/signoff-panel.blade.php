<header class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
    <div class="flex items-center gap-3">
        <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">04</span>
        <div>
            <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Dual Sign-Off &amp; Ready for Development</h2>
            <div class="text-sm text-gray-500">ต้องผ่านการยืนยันทั้งฝั่ง User และฝั่ง IS จึงจะสร้าง FORM-3 อัตโนมัติ</div>
        </div>
    </div>
    <span id="f2-overall-status-badge" class="badge badge-sm badge-info">Waiting Sign-Off</span>
</header>

<div class="bg-white p-5 flex flex-col gap-5">
    <div id="f2-signoff-feedback" role="status" aria-live="polite" class="hidden text-sm"></div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        {{-- User Sign-Off Card --}}
        <div class="border border-gray-300 p-4 flex flex-col gap-2 bg-gray-50">
            <div class="flex items-center justify-between">
                <span class="font-mono text-sm font-bold uppercase text-gray-800">1. User Sign-Off</span>
                <span id="f2-user-sign-badge" class="badge badge-sm badge-warning">Pending</span>
            </div>
            <div class="text-sm text-gray-600">ยืนยันว่า Spec และตัวอย่างผลลัพธ์ตรงกับความต้องการใช้งานจริง</div>
            <div id="f2-user-sign-info" class="text-sm font-mono text-gray-800 pt-1">ยังไม่ยืนยัน</div>
        </div>

        {{-- IS Technical Sign-Off Card --}}
        <div class="border border-gray-300 p-4 flex flex-col gap-2 bg-gray-50">
            <div class="flex items-center justify-between">
                <span class="font-mono text-sm font-bold uppercase text-gray-800">2. IS Technical Sign-Off</span>
                <span id="f2-is-sign-badge" class="badge badge-sm badge-warning">Pending</span>
            </div>
            <div class="text-sm text-gray-600">ยืนยันว่าข้อมูลและ Checklist ครบถ้วนเพียงพอสำหรับประเมินและพัฒนาจริง</div>
            <div id="f2-is-sign-info" class="text-sm font-mono text-gray-800 pt-1">ยังไม่ยืนยัน</div>
        </div>
    </div>

    {{-- Remark --}}
    <div class="flex flex-col gap-1">
        <label for="f2-signoff-remark" class="font-mono text-sm font-bold uppercase text-gray-700">Sign-Off / Return Remark</label>
        <textarea id="f2-signoff-remark" rows="2" class="textarea textarea-bordered w-full bg-white text-base"
            placeholder="ระบุความเห็นเพิ่มเติม หรือเหตุผลหากส่งกลับแก้ไข Spec"></textarea>
    </div>

    {{-- Action Buttons --}}
    <div id="f2-signoff-actions" class="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-gray-200 print:hidden">
        <button type="button" id="btn-f2-return" class="btn btn-outline btn-error gap-2">
            <span class="loading loading-spinner loading-sm hidden"></span>
            <i class="fi fi-rr-undo"></i>
            <span>Return to Draft (แก้ไข Spec)</span>
        </button>
        <button type="button" id="btn-f2-confirm-user" class="hidden btn btn-primary gap-2">
            <span class="loading loading-spinner loading-sm hidden"></span>
            <i class="fi fi-rr-check-circle"></i>
            <span>Confirm Spec (User Sign-Off)</span>
        </button>
        <button type="button" id="btn-f2-confirm-is" class="hidden btn btn-success gap-2">
            <span class="loading loading-spinner loading-sm hidden"></span>
            <i class="fi fi-rr-badge-check"></i>
            <span>Confirm Spec (IS Technical Sign-Off)</span>
        </button>
    </div>

    {{-- Linked FORM-3 Schedules (shown once Spec Confirmed) --}}
    <div id="f2-linked-form3-wrap" class="hidden border border-green-300 bg-green-50 p-4 flex flex-col gap-3">
        <div class="font-mono text-sm font-bold uppercase text-green-800">
            Generated FORM-3 Programmer Schedules (Ready for Dev)
        </div>
        <div id="f2-linked-form3-list" class="flex flex-col gap-2 text-sm"></div>
    </div>
</div>
