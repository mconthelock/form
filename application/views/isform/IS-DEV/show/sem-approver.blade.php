<header class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
    <div class="flex items-center gap-3">
        <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base">
            <i class="fi fi-rr-user-pen"></i>
        </span>
        <div>
            <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Change Step Approver</h2>
            <div class="text-sm text-gray-500">
                เปลี่ยนผู้อนุมัติขั้นตอน (<span id="step01-approver-step-name">CEXTDATA 01</span>)
            </div>
        </div>
    </div>
    <div class="text-xs text-gray-600 bg-white border border-gray-300 px-3 py-1.5">
        ผู้อนุมัติปัจจุบัน: <span id="step01-approver-current" class="font-semibold text-gray-800">-</span>
    </div>
</header>
<div class="bg-white p-5 flex flex-col gap-3">
    <label for="step01-approver-select" class="font-mono text-sm font-bold uppercase text-gray-700">
        เลือกผู้อนุมัติใหม่ (ตำแหน่ง 30 — แผนก 050601)
    </label>
    <div class="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <select id="step01-approver-select" name="step01_approver" aria-describedby="step01-approver-feedback"
            class="select select-bordered flex-1 bg-white text-base">
            <option value="">-- เลือกผู้อนุมัติ --</option>
        </select>
        <button type="button" id="btn-change-step01-approver" class="btn btn-primary gap-2">
            <span class="loading loading-spinner loading-sm hidden"></span>
            <i class="fi fi-rr-disk"></i>
            <span>เปลี่ยนผู้อนุมัติ</span>
        </button>
    </div>
    <div id="step01-approver-feedback" role="status" aria-live="polite" class="hidden text-sm"></div>
</div>
