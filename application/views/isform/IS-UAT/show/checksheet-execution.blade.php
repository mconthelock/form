<header class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
    <div class="flex items-center gap-3">
        <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">03</span>
        <div>
            <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">UAT Checksheet &amp; Execution</h2>
            <div class="text-sm text-gray-500">ตรวจสอบรายการทดสอบ บันทึกผลลัพธ์จริง และยืนยันความถูกต้องก่อนอนุมัติ</div>
        </div>
    </div>
    <button type="button" class="btn btn-secondary btn-sm hidden print:hidden" id="btn-save-test">
        <span class="loading loading-spinner loading-sm hidden"></span>
        <i class="fi fi-rr-disk"></i>
        <span>บันทึกผลการทดสอบชั่วคราว</span>
    </button>
</header>
<div class="bg-white p-5 flex flex-col gap-4">
    {{-- Summary Progress KPIs --}}
    <div class="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div class="bg-gray-50 border border-gray-300 p-3 text-center">
            <div class="text-xs text-gray-500 uppercase font-mono">Total Cases</div>
            <div class="text-2xl font-bold text-primary font-mono" id="stat-total">0</div>
        </div>
        <div class="bg-success/10 border border-success/40 p-3 text-center">
            <div class="text-xs text-success uppercase font-mono">Passed</div>
            <div class="text-2xl font-bold text-success font-mono" id="stat-pass">0</div>
        </div>
        <div class="bg-error/10 border border-error/40 p-3 text-center">
            <div class="text-xs text-error uppercase font-mono">Failed</div>
            <div class="text-2xl font-bold text-error font-mono" id="stat-fail">0</div>
        </div>
        <div class="bg-warning/10 border border-warning/40 p-3 text-center">
            <div class="text-xs text-warning uppercase font-mono">Pending</div>
            <div class="text-2xl font-bold text-warning font-mono" id="stat-pending">0</div>
        </div>
        <div class="bg-gray-50 border border-gray-300 p-3 flex flex-col justify-center gap-1 col-span-2 md:col-span-1">
            <div class="flex justify-between text-xs text-gray-600 font-mono">
                <span>Pass Rate</span>
                <span class="font-bold" id="stat-rate">0%</span>
            </div>
            <progress class="progress progress-success w-full" id="stat-progress" value="0" max="100"></progress>
        </div>
    </div>

    {{-- Checksheet Execution Table --}}
    <div class="overflow-x-auto border border-gray-300">
        <table class="table table-sm w-full" id="table-uat-execution">
            <thead class="bg-gray-100 text-gray-700 font-mono text-sm">
                <tr>
                    <th class="w-16 text-center">No.</th>
                    <th class="min-w-52">Test Scenario / Steps</th>
                    <th class="min-w-44">Expected Result</th>
                    <th class="min-w-48">Actual Result</th>
                    <th class="w-36 text-center">Status</th>
                    <th class="min-w-44">Evidence</th>
                    <th class="min-w-40">Remark</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
                <tr>
                    <td colspan="7" class="text-center py-6 text-gray-400">กำลังโหลดรายการทดสอบ...</td>
                </tr>
            </tbody>
        </table>
    </div>
</div>
