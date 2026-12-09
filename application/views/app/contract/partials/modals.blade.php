{{-- Shared Modal: Documents (Preview & Download) --}}
<dialog id="modal-documents" class="modal">
    <div class="modal-box max-w-xl bg-white p-0 overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div>
                <h3 class="font-bold text-lg text-slate-800">เอกสารแนบสัญญา (Attachments)</h3>
                <p id="doc-modal-subtitle" class="text-sm text-slate-500"></p>
            </div>
            <form method="dialog">
                <button class="btn btn-sm btn-circle btn-ghost" aria-label="Close">✕</button>
            </form>
        </div>

        <div id="doc-modal-list" class="p-5 flex flex-col gap-2.5 text-base">
            {{-- Rendered by shared.js --}}
        </div>
    </div>
    <form method="dialog" class="modal-backdrop"><button>close</button></form>
</dialog>

{{-- Shared Modal: Contract Preview (Text Details) --}}
<dialog id="modal-preview" class="modal">
    <div class="modal-box max-w-3xl bg-white p-0 overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div>
                <h3 class="font-bold text-lg text-slate-800">รายละเอียดสัญญา (Contract Preview)</h3>
                <p id="preview-modal-no" class="text-sm text-slate-500 font-mono"></p>
            </div>
            <form method="dialog">
                <button class="btn btn-sm btn-circle btn-ghost" aria-label="Close">✕</button>
            </form>
        </div>

        <div id="preview-modal-body" class="p-5 max-h-[70vh] overflow-y-auto text-base">
            {{-- Rendered by shared.js --}}
        </div>

        <div class="px-5 py-3 border-t border-slate-200 bg-amber-50/60 text-sm text-amber-800 flex items-center justify-between">
            <span><i class="icofont-info-circle mr-1"></i> หากข้อมูลสัญญาที่อนุมัติแล้วไม่ถูกต้อง กรุณาติดต่อ Admin (ฝ่ายกฎหมาย) เพื่อดำเนินการแก้ไข</span>
            <form method="dialog"><button class="btn btn-sm btn-ghost">ปิด</button></form>
        </div>
    </div>
    <form method="dialog" class="modal-backdrop"><button>close</button></form>
</dialog>
