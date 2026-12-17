<section id="una-report-container" class="flex flex-col gap-5">
    {{-- Loading State --}}
    <div id="una-report-loading" class="bg-white border border-gray-300 p-8 flex items-center justify-center gap-3 text-slate-500">
        <span class="loading loading-spinner loading-md"></span>
        <span class="text-base">กำลังโหลดรายงานความเคลื่อนไหว Stock Uniform...</span>
    </div>

    {{-- Dynamic Sections 1 - 5 --}}
    <div id="una-sections-wrapper" class="hidden flex flex-col gap-5">
        {{-- Section 1: จำนวนทั้งหมด (จำนวนชิ้น) --}}
        <div class="bg-white border border-gray-300 overflow-hidden">
            <div class="px-4 py-3 bg-orange-100 border-b border-orange-200 flex items-center justify-between">
                <h3 class="text-base font-bold text-slate-800">1. จำนวนทั้งหมด (จำนวนชิ้น)</h3>
            </div>
            <div class="overflow-x-auto">
                <table class="table table-sm w-full text-sm" id="una-table-section1"></table>
            </div>
        </div>

        {{-- Section 2: จำนวนทั้งหมด (จำนวนเงิน) --}}
        <div class="bg-white border border-gray-300 overflow-hidden">
            <div class="px-4 py-3 bg-blue-100 border-b border-blue-200 flex items-center justify-between">
                <h3 class="text-base font-bold text-slate-800">2. จำนวนทั้งหมด (จำนวนเงิน)</h3>
            </div>
            <div class="overflow-x-auto">
                <table class="table table-sm w-full text-sm" id="una-table-section2"></table>
            </div>
        </div>

        {{-- Section 3: รายการบวกกลับทางภาษี --}}
        <div class="bg-white border border-gray-300 overflow-hidden">
            <div class="px-4 py-3 bg-rose-100 border-b border-rose-200 flex items-center justify-between">
                <h3 class="text-base font-bold text-slate-800">3. รายการบวกกลับทางภาษี (จำนวนเงิน)</h3>
            </div>
            <div class="overflow-x-auto">
                <table class="table table-sm w-full text-sm" id="una-table-section3"></table>
            </div>
        </div>

        {{-- Section 4: รายการขาย --}}
        <div class="bg-white border border-gray-300 overflow-hidden">
            <div class="px-4 py-3 bg-purple-100 border-b border-purple-200 flex items-center justify-between">
                <h3 class="text-base font-bold text-slate-800">4. รายการขาย (จำนวนเงิน)</h3>
            </div>
            <div class="overflow-x-auto">
                <table class="table table-sm w-full text-sm" id="una-table-section4"></table>
            </div>
        </div>

        {{-- Section 5: สรุป --}}
        <div class="bg-white border border-gray-300 overflow-hidden">
            <div class="px-4 py-3 bg-cyan-700 text-white border-b border-cyan-800 flex items-center justify-between">
                <h3 class="text-base font-bold">5. สรุป</h3>
            </div>
            <div class="overflow-x-auto">
                <table class="table table-sm w-full text-sm" id="una-table-section5"></table>
            </div>
        </div>
    </div>
</section>
