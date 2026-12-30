<header class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
    <div class="flex items-center gap-3">
        <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">02</span>
        <div>
            <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Project Cost vs Estimated Benefit</h2>
            <div class="text-sm text-gray-500">สรุปชั่วโมงการทำงาน Dev × ค่าแรง (Labor Cost) รวมกับ Investment เทียบกับ Benefit ที่ประเมินไว้ตอนแรก</div>
        </div>
    </div>
</header>

<div class="bg-white p-5 flex flex-col gap-5">
    {{-- KPI Financial Summary Cards --}}
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
        <div class="border border-gray-300 bg-gray-50 p-3 flex flex-col gap-1">
            <span class="text-sm font-semibold text-gray-600">Dev Hours × Labor Cost</span>
            <span id="f4-kpi-dev-cost" class="text-xl font-bold font-mono text-gray-900">0.00 Baht</span>
            <span id="f4-kpi-dev-hours" class="text-xs text-gray-500">0.00 Hrs (0.00 KBath)</span>
        </div>
        <div class="border border-gray-300 bg-gray-50 p-3 flex flex-col gap-1">
            <span class="text-sm font-semibold text-gray-600">Investment Cost</span>
            <span id="f4-kpi-investment" class="text-xl font-bold font-mono text-gray-900">0.00 Baht</span>
            <span id="f4-kpi-investment-kb" class="text-xs text-gray-500">0.00 KBath</span>
        </div>
        <div class="border border-blue-300 bg-blue-50 p-3 flex flex-col gap-1">
            <span class="text-sm font-semibold text-blue-800">Total Project Cost</span>
            <span id="f4-kpi-total-cost" class="text-xl font-bold font-mono text-blue-900">0.00 Baht</span>
            <span id="f4-kpi-total-cost-kb" class="text-xs text-blue-700">0.00 KBath</span>
        </div>
        <div class="border border-gray-300 bg-gray-50 p-3 flex flex-col gap-1">
            <span class="text-sm font-semibold text-gray-600">Estimated Benefit</span>
            <span id="f4-kpi-est-benefit" class="text-xl font-bold font-mono text-gray-900">0.00 KBath</span>
            <span id="f4-kpi-est-benefit-baht" class="text-xs text-gray-500">0.00 Baht</span>
        </div>
        <div id="f4-kpi-est-net-card" class="border border-emerald-300 bg-emerald-50 p-3 flex flex-col gap-1">
            <span class="text-sm font-semibold text-emerald-800">คงเหลือ (Est. Net Benefit)</span>
            <span id="f4-kpi-est-net" class="text-xl font-bold font-mono text-emerald-900">0.00 KBath</span>
            <span id="f4-kpi-est-net-baht" class="text-xs text-emerald-700">0.00 Baht</span>
        </div>
    </div>

    {{-- Developer Hours & Labor Cost Breakdown --}}
    <div class="flex flex-col gap-2">
        <h3 class="font-mono font-bold text-base text-gray-700 uppercase">Developer Actual Hours &amp; Labor Cost</h3>
        <div class="overflow-x-auto">
            <table class="table table-sm table-edit w-full" id="f4-table-developers">
                <thead>
                    <tr>
                        <th class="w-12 text-center">#</th>
                        <th>Developer</th>
                        <th>Task / Module</th>
                        <th>Position</th>
                        <th class="text-right">Plan (Hrs)</th>
                        <th class="text-right">Actual (Hrs)</th>
                        <th class="text-right">Rate (Baht/Hr)</th>
                        <th class="text-right">Labor Cost (Baht)</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td colspan="8" class="text-center text-gray-500 py-4">กำลังโหลดข้อมูล...</td>
                    </tr>
                </tbody>
                <tfoot>
                    <tr class="font-bold bg-gray-100">
                        <td colspan="4" class="text-right">Total</td>
                        <td class="text-right font-mono" id="f4-dev-total-plan">0.00</td>
                        <td class="text-right font-mono" id="f4-dev-total-actual">0.00</td>
                        <td class="text-right">-</td>
                        <td class="text-right font-mono" id="f4-dev-total-cost">0.00</td>
                    </tr>
                </tfoot>
            </table>
        </div>
    </div>

    {{-- Investment Breakdown --}}
    <div class="flex flex-col gap-2">
        <h3 class="font-mono font-bold text-base text-gray-700 uppercase">Investment Breakdown</h3>
        <div class="overflow-x-auto">
            <table class="table table-sm table-edit w-full" id="f4-table-investments">
                <thead>
                    <tr>
                        <th class="w-12 text-center">#</th>
                        <th>Device / Item</th>
                        <th class="text-right">Qty</th>
                        <th class="text-right">Unit Price (Baht)</th>
                        <th class="text-right">Total Cost (Baht)</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td colspan="5" class="text-center text-gray-500 py-4">ไม่มีรายการลงทุนเพิ่มเติม</td>
                    </tr>
                </tbody>
                <tfoot>
                    <tr class="font-bold bg-gray-100">
                        <td colspan="4" class="text-right">Total Investment</td>
                        <td class="text-right font-mono" id="f4-inv-total-cost">0.00</td>
                    </tr>
                </tfoot>
            </table>
        </div>
    </div>
</div>
