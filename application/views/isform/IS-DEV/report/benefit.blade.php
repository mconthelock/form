<div class="border-t border-base-200 pt-5 flex flex-col gap-4" id="report-benefit-section">
    <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
            <i class="fi fi-rr-coins text-success text-base"></i>
            <h3 class="text-base font-bold text-primary uppercase tracking-wide">
                Benefit &amp; ROI Overview
            </h3>
        </div>
        <span class="text-xs text-base-content/60 font-mono" id="benefit-project-count">0 projects</span>
    </div>

    {{-- Benefit Summary Cards --}}
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="bg-base-100 border border-base-300 border-l-4 border-l-info p-4">
            <div class="flex items-center justify-between text-sm font-semibold text-base-content/70">
                <span>Labor Hours Saved</span>
                <i class="fi fi-rr-time-fast text-info text-lg"></i>
            </div>
            <div class="mt-2 text-2xl font-bold font-mono text-info" id="benefit-labor-hours">0.00 Hrs</div>
            <div class="mt-1 text-xs text-base-content/60">ชั่วโมงแรงงานที่ประหยัดได้รวม</div>
        </div>

        <div class="bg-base-100 border border-base-300 border-l-4 border-l-success p-4">
            <div class="flex items-center justify-between text-sm font-semibold text-base-content/70">
                <span>Total Saving</span>
                <i class="fi fi-rr-chart-line-up text-success text-lg"></i>
            </div>
            <div class="mt-2 text-2xl font-bold font-mono text-success" id="benefit-total-saving">0.00 KBath</div>
            <div class="mt-1 text-xs text-base-content/60">มูลค่าผลประโยชน์รวม (พันบาท)</div>
        </div>

        <div class="bg-base-100 border border-base-300 border-l-4 border-l-warning p-4">
            <div class="flex items-center justify-between text-sm font-semibold text-base-content/70">
                <span>Total Investment</span>
                <i class="fi fi-rr-wallet text-warning text-lg"></i>
            </div>
            <div class="mt-2 text-2xl font-bold font-mono text-warning" id="benefit-total-investment">0.00 KBath</div>
            <div class="mt-1 text-xs text-base-content/60">งบลงทุนรวม (พันบาท)</div>
        </div>

        <div class="bg-base-100 border border-base-300 border-l-4 border-l-primary p-4">
            <div class="flex items-center justify-between text-sm font-semibold text-base-content/70">
                <span>Net Benefit</span>
                <i class="fi fi-rr-trophy text-primary text-lg"></i>
            </div>
            <div class="mt-2 text-2xl font-bold font-mono text-primary" id="benefit-net-total">0.00 KBath</div>
            <div class="mt-1 text-xs text-base-content/60 font-mono" id="benefit-roi-ratio">ROI: -</div>
        </div>
    </div>

    {{-- Benefit Breakdown by Department --}}
    <div class="bg-base-200/30 border border-base-300 p-4">
        <div class="text-sm font-semibold text-base-content/80 mb-3">
            Net Benefit Contribution by Department
        </div>
        <div class="flex flex-col gap-2.5" id="benefit-dept-bars">
            <span class="text-sm text-base-content/60">ไม่มีข้อมูลผลประโยชน์ตามเงื่อนไขที่เลือก</span>
        </div>
    </div>
</div>
