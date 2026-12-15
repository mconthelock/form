<header class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
    <div class="flex items-center gap-3">
        <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">01</span>
        <div>
            <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Project &amp; Developer Reference</h2>
            <div class="text-sm text-gray-500">ข้อมูลอ้างอิงจาก FORM-1, FORM-3 และผู้พัฒนาที่รับผิดชอบ</div>
        </div>
    </div>
    <div class="flex flex-wrap items-center gap-2 print:hidden">
        <a id="gate-ref-form3-link" href="#" target="_blank" rel="noopener"
            class="hidden btn btn-sm btn-outline gap-2">
            <i class="fi fi-rr-calendar-lines"></i>
            <span id="gate-ref-form3-label">เปิดดู FORM-3</span>
        </a>
        <a id="gate-ref-form1-link" href="#" target="_blank" rel="noopener"
            class="hidden btn btn-sm btn-outline gap-2">
            <i class="fi fi-rr-arrow-up-right-from-square"></i>
            <span>เปิดดู FORM-1</span>
        </a>
    </div>
</header>
<div class="bg-white p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    <div class="flex flex-col gap-1">
        <label class="font-mono text-sm font-bold uppercase text-gray-700">FORM-1 No.</label>
        <div id="gate-ref-form1-no"
            class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base font-mono text-gray-800">
            <div class="skeleton h-5 w-40"></div>
        </div>
    </div>
    <div class="flex flex-col gap-1">
        <label class="font-mono text-sm font-bold uppercase text-gray-700">System Name</label>
        <div id="gate-ref-system"
            class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800">
            <div class="skeleton h-5 w-48"></div>
        </div>
    </div>
    <div class="flex flex-col gap-1">
        <label class="font-mono text-sm font-bold uppercase text-gray-700">Project Title</label>
        <div id="gate-ref-title"
            class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800">
            <div class="skeleton h-5 w-56"></div>
        </div>
    </div>
    <div class="flex flex-col gap-1">
        <label class="font-mono text-sm font-bold uppercase text-gray-700">Developer (DEV_PIC)</label>
        <div id="gate-ref-dev"
            class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800">
            <div class="skeleton h-5 w-48"></div>
        </div>
    </div>
    <div class="flex flex-col gap-1">
        <label class="font-mono text-sm font-bold uppercase text-gray-700">Reviewer / Requester</label>
        <div id="spec-reviewer-view"
            class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800">
            <div class="skeleton h-5 w-48"></div>
        </div>
    </div>
    <div class="flex flex-col gap-1">
        <label class="font-mono text-sm font-bold uppercase text-gray-700">Assignment Seq</label>
        <div id="gate-ref-dev-seq"
            class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base font-mono text-gray-800">-</div>
    </div>
</div>
