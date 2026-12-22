<header class="flex items-center gap-3 px-4 py-3 border-b border-gray-300">
    <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">04</span>
    <div>
        <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Remark &amp; Actions</h2>
        <div class="text-sm text-gray-500">บันทึก Draft หรือส่งยืนยัน Spec (Dual Sign-Off)</div>
    </div>
</header>
<div class="bg-white p-5 flex flex-col gap-4">
    <div id="f2-edit-feedback" role="status" aria-live="polite" class="hidden text-sm"></div>

    <div class="flex flex-col gap-1">
        <label for="f2-remark-input" class="font-mono text-sm font-bold uppercase text-gray-700">Remark</label>
        <textarea id="f2-remark-input" rows="3" class="textarea textarea-bordered w-full bg-white text-base"
            placeholder="ระบุหมายเหตุเพิ่มเติม (ถ้ามี)"></textarea>
    </div>

    <div class="flex flex-wrap items-center justify-start gap-3 pt-2 border-t border-gray-200 print:hidden">
        <button type="button" id="btn-f2-save-draft" class="btn btn-outline gap-2">
            <span class="loading loading-spinner loading-sm hidden"></span>
            <i class="fi fi-rr-disk"></i>
            <span>Save Draft</span>
        </button>
        <button type="button" id="btn-f2-submit" class="btn btn-primary gap-2">
            <span class="loading loading-spinner loading-sm hidden"></span>
            <i class="fi fi-rr-paper-plane"></i>
            <span>Submit for Spec Sign-Off</span>
        </button>
    </div>
</div>
