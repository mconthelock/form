<header class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
    <div class="flex items-center gap-3">
        <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base">
            <i class="fi fi-rr-laptop-code"></i>
        </span>
        <div>
            <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">IS-Developer Assignment &amp;
                Schedule</h2>
            <div class="text-sm text-gray-500">กำหนดผู้รับผิดชอบ (Person in Charge) และแผนเวลาการทำงาน</div>
        </div>
    </div>
    <div class="flex flex-wrap items-center gap-2">
        <div class="text-xs text-gray-600 bg-white border border-gray-300 px-3 py-1.5">
            Plan Year: <span id="step01-planyear-display" class="font-semibold font-mono text-gray-800">-</span>
        </div>
        <div class="text-xs text-gray-600 bg-white border border-gray-300 px-3 py-1.5">
            ผู้รับผิดชอบ: <span id="step01-dev-count" class="font-semibold text-gray-800">0 คน</span>
        </div>
    </div>
</header>
<div class="bg-white p-5 flex flex-col gap-4">
    <div id="step01-dev-form"
        class="hidden grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3 items-end p-4 bg-gray-50 border border-gray-300">
        <div class="lg:col-span-6 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3 items-end pb-3 border-b border-gray-200">
            <div class="lg:col-span-2 flex flex-col gap-1">
                <label for="dev-planyear-input" class="font-mono text-xs font-bold uppercase text-gray-700">Plan Year</label>
                <input type="number" id="dev-planyear-input" name="PLANYEAR" min="2000" max="2100" step="1"
                    class="input input-bordered w-full bg-white text-sm font-mono" placeholder="YYYY เช่น 2026">
            </div>
            <div class="lg:col-span-2">
                <button type="button" id="btn-save-planyear" class="btn btn-outline btn-neutral w-full gap-2">
                    <span class="loading loading-spinner loading-sm hidden"></span>
                    <i class="fi fi-rr-disk"></i>
                    <span>บันทึก Plan Year</span>
                </button>
            </div>
        </div>
        <div class="lg:col-span-2 flex flex-col gap-1">
            <label for="dev-pic-select" class="font-mono text-xs font-bold uppercase text-gray-700">IS-Developer
                (PIC)</label>
            <select id="dev-pic-select" name="DEV_PIC" class="select select-bordered w-full bg-white text-sm">
                <option value="">-- เลือก IS-Developer --</option>
            </select>
        </div>
        <div class="lg:col-span-2 flex flex-col gap-1">
            <label for="dev-title-input" class="font-mono text-xs font-bold uppercase text-gray-700">Task /
                Title</label>
            <input type="text" id="dev-title-input" name="DEV_TITLE"
                class="input input-bordered w-full bg-white text-sm" placeholder="ระบุงาน/หน้าที่รับผิดชอบ">
        </div>
        <div class="lg:col-span-2 flex flex-col gap-1">
            <label for="dev-plantime-input" class="font-mono text-xs font-bold uppercase text-gray-700">Plan
                Time (Hrs)</label>
            <input type="number" id="dev-plantime-input" name="DEV_PLANTIME" min="0.5" step="0.5"
                class="input input-bordered w-full bg-white text-sm" placeholder="ชั่วโมงทำงาน เช่น 16">
        </div>
        <div class="lg:col-span-2 flex flex-col gap-1">
            <label for="dev-planstart-input" class="font-mono text-xs font-bold uppercase text-gray-700">Plan
                Start</label>
            <input type="text" id="dev-planstart-input" name="DEV_PLANSTART" autocomplete="off"
                placeholder="YYYY-MM-DD" class="input input-bordered w-full bg-white text-sm">
        </div>
        <div class="lg:col-span-2 flex flex-col gap-1">
            <label for="dev-planend-input" class="font-mono text-xs font-bold uppercase text-gray-700">Plan
                End</label>
            <input type="text" id="dev-planend-input" name="DEV_PLANEND" autocomplete="off"
                placeholder="YYYY-MM-DD" class="input input-bordered w-full bg-white text-sm">
        </div>
        <div class="lg:col-span-2">
            <button type="button" id="btn-add-developer" class="btn btn-primary w-full gap-2">
                <span class="loading loading-spinner loading-sm hidden"></span>
                <i class="fi fi-rr-user-add"></i>
                <span>เพิ่มผู้รับผิดชอบ</span>
            </button>
        </div>
        <div id="dev-is-itgc-wrap" class="hidden lg:col-span-6 flex items-center gap-2.5 pt-1">
            <label for="dev-is-itgc-input" class="flex items-center gap-2.5 cursor-pointer select-none">
                <input type="checkbox" id="dev-is-itgc-input" name="IS_ITGC" value="1"
                    class="checkbox checkbox-primary checkbox-sm" disabled />
                <span class="font-mono text-sm font-bold uppercase text-gray-700">IS ITGC</span>
                <span class="text-sm text-gray-500">(งานที่อยู่ภายใต้การควบคุม ITGC)</span>
            </label>
        </div>
    </div>

    <div id="step01-dev-feedback" role="status" aria-live="polite" class="hidden text-sm"></div>

    {{-- Linked FORM-2 Specification Confirmation Status Banner --}}
    <div id="form1-form2-banner"
        class="hidden flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-blue-50 border border-blue-200 text-sm">
        <div class="flex items-center gap-3">
            <i class="fi fi-rr-document-signed text-blue-700 text-lg"></i>
            <div>
                <div class="font-semibold text-gray-800">
                    FORM-2 Specification Confirmation:
                    <a id="form1-form2-link" href="#" target="_blank" rel="noopener"
                        class="link link-primary font-mono ml-1">-</a>
                </div>
                <div id="form1-form2-desc" class="text-xs text-gray-600">
                    ระบบจะสร้าง FORM-3 อัตโนมัติเมื่อ User และ IS ยืนยัน Spec ใน FORM-2 ครบทั้ง 2 ฝั่ง
                </div>
            </div>
        </div>
        <span id="form1-form2-badge" class="badge badge-sm badge-warning">Draft</span>
    </div>

    <div class="overflow-x-auto border border-gray-300">
        <table id="table-dev-assignment" class="table table-sm w-full text-sm">
            <thead class="bg-gray-100 text-gray-700 font-mono text-xs uppercase">
                <tr>
                    <th class="w-16 text-center">SEQ</th>
                    <th>IS-Developer (PIC)</th>
                    <th>Task / Title</th>
                    <th class="w-32 text-center">Plan Start</th>
                    <th class="w-32 text-center">Plan End</th>
                    <th class="w-32 text-right">Plan Time (Hrs)</th>
                    <th class="dev-itgc-col hidden w-28 text-center">ITGC</th>
                    <th class="dev-action-col hidden w-20 text-center">Action</th>
                </tr>
            </thead>
            <tbody></tbody>
        </table>
    </div>
</div>
