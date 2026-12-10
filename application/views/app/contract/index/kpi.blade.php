{{-- 6 KPI Summary Cards --}}
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
    {{-- 1. Total Contract --}}
    <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
        <div class="flex items-center justify-between">
            <span class="text-sm font-semibold text-slate-600">Total Contract</span>
            <span class="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                <i class="icofont-files-stack text-lg"></i>
            </span>
        </div>
        <div class="mt-3">
            <div id="kpi-total" class="text-3xl font-bold text-slate-900">0</div>
            <p class="text-xs text-slate-500 mt-1">สัญญาทั้งหมดในสิทธิ์</p>
        </div>
    </div>

    {{-- 2. Pending Legal Approve --}}
    <div class="bg-white border border-amber-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
        <div class="flex items-center justify-between">
            <span class="text-sm font-semibold text-amber-700">Pending Legal</span>
            <span class="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <i class="icofont-clock-time text-lg"></i>
            </span>
        </div>
        <div class="mt-3">
            <div id="kpi-pending" class="text-3xl font-bold text-amber-600">0</div>
            <p class="text-xs text-slate-500 mt-1">รอฝ่ายกฎหมายอนุมัติ</p>
        </div>
    </div>

    {{-- 3. Returned for Revision --}}
    <div class="bg-white border border-rose-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
        <div class="flex items-center justify-between">
            <span class="text-sm font-semibold text-rose-700">Returned</span>
            <span class="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                <i class="icofont-undo text-lg"></i>
            </span>
        </div>
        <div class="mt-3">
            <div id="kpi-returned" class="text-3xl font-bold text-rose-600">0</div>
            <p class="text-xs text-slate-500 mt-1">ส่งกลับให้แก้ไข</p>
        </div>
    </div>

    {{-- 4. Approved --}}
    <div class="bg-white border border-emerald-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
        <div class="flex items-center justify-between">
            <span class="text-sm font-semibold text-emerald-700">Approved</span>
            <span class="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <i class="icofont-check-circled text-lg"></i>
            </span>
        </div>
        <div class="mt-3">
            <div id="kpi-approved" class="text-3xl font-bold text-emerald-600">0</div>
            <p class="text-xs text-slate-500 mt-1">อนุมัติและบันทึกแล้ว</p>
        </div>
    </div>

    {{-- 5. Expiring Soon (60 Days) --}}
    <div class="bg-white border border-orange-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
        <div class="flex items-center justify-between">
            <span class="text-sm font-semibold text-orange-700">Expiring Soon</span>
            <span class="w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                <i class="icofont-warning-alt text-lg"></i>
            </span>
        </div>
        <div class="mt-3">
            <div id="kpi-expiring" class="text-3xl font-bold text-orange-600">0</div>
            <p class="text-xs text-slate-500 mt-1">ใกล้หมดอายุ (60 วัน)</p>
        </div>
    </div>

    {{-- 6. Draft (Clickable to open Draft Modal) --}}
    <button type="button" id="btn-open-draft-modal"
        class="text-left bg-white border border-sky-200 hover:border-sky-400 hover:bg-sky-50/40 transition rounded-xl p-4 shadow-xs flex flex-col justify-between cursor-pointer group">
        <div class="flex items-center justify-between w-full">
            <span class="text-sm font-semibold text-sky-700">Draft</span>
            <span
                class="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 group-hover:bg-sky-100 flex items-center justify-center">
                <i class="icofont-edit text-lg"></i>
            </span>
        </div>
        <div class="mt-3 w-full">
            <div id="kpi-draft" class="text-3xl font-bold text-sky-600">0</div>
            <p class="text-xs text-sky-700 mt-1 flex items-center justify-between">
                <span>ฉบับร่างที่บันทึกไว้</span>
                <i class="icofont-rounded-right"></i>
            </p>
        </div>
    </button>
</div>
