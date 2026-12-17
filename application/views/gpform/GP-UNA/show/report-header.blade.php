<section class="bg-white border border-gray-300 shadow-xs">
    <div class="flex flex-wrap items-center justify-between gap-4 px-5 py-4 bg-slate-50 border-b border-gray-200">
        <div class="flex flex-col gap-1">
            <div class="flex flex-wrap items-center gap-2">
                <span class="badge badge-primary badge-md font-semibold">Monthly Stock Report</span>
                <h2 id="una-report-title" class="text-lg font-bold text-slate-800">
                    กำลังโหลดข้อมูลรายงาน...
                </h2>
            </div>
            <div class="text-xs text-slate-500 flex flex-wrap items-center gap-3">
                <span>ช่วงข้อมูล: <strong id="una-period-range" class="text-slate-700">-</strong></span>
                <span>อัปเดตล่าสุด: <strong id="una-updated-at" class="text-slate-700">-</strong></span>
            </div>
        </div>

        <div id="una-draft-actions" class="hidden print:hidden flex items-center gap-2">
            <button type="button" id="una-refresh-btn" class="btn btn-warning btn-sm md:btn-md gap-2">
                <span class="loading loading-spinner loading-sm hidden" id="una-refresh-spinner"></span>
                <i class="fi fi-rr-refresh text-base" id="una-refresh-icon"></i>
                <span>Update Data / อัปเดตข้อมูลล่าสุด</span>
            </button>
        </div>
    </div>

    <div id="una-draft-banner" class="hidden print:hidden px-5 py-3 bg-amber-50 border-b border-amber-200 text-sm text-amber-800 flex items-center gap-2">
        <i class="fi fi-rr-info text-base shrink-0"></i>
        <span>
            แบบฟอร์มนี้อยู่ในสถานะ <strong>Draft</strong> — กรุณาตรวจสอบข้อมูลและไฟล์แนบ หากมีการแก้ไขข้อมูลที่ระบบต้นทาง สามารถกดปุ่ม
            <strong>Update Data</strong> เพื่อดึงข้อมูลล่าสุดก่อนกด <strong>Submit</strong>
        </span>
    </div>
</section>
