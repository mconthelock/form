<header class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
    <div class="flex items-center gap-3">
        <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">03</span>
        <div>
            <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Actual Benefit Evaluation</h2>
            <div class="text-sm text-gray-500">กรอกผลประโยชน์ที่ได้รับจริงหลังจากนำระบบไปใช้งาน (หน่วย: KBath / พันบาทต่อปี)</div>
        </div>
    </div>
    <span id="f4-status-badge" class="badge badge-neutral text-sm px-3 py-3">Loading...</span>
</header>

<div class="bg-white p-5 flex flex-col gap-5">
    {{-- Actual Benefit 8-Row Table --}}
    <div class="overflow-x-auto">
        <table class="table table-sm table-edit w-full" id="f4-table-actual-benefit">
            <thead>
                <tr>
                    <th colspan="2">Benefit Item</th>
                    <th class="text-right w-40">Estimated (KBath)</th>
                    <th class="text-right w-44">Actual Benefit (KBath)</th>
                    <th class="text-right w-40">Variance (KBath)</th>
                    <th class="w-56">Remark</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td colspan="6" class="text-center text-gray-500 py-4">กำลังโหลดข้อมูล...</td>
                </tr>
            </tbody>
            <tfoot>
                <tr class="font-bold bg-gray-100">
                    <td colspan="2" class="text-right">Total Benefit (KBath)</td>
                    <td class="text-right font-mono" id="f4-ben-total-est">0.00</td>
                    <td class="text-right font-mono text-primary" id="f4-ben-total-actual">0.00</td>
                    <td class="text-right font-mono" id="f4-ben-total-var">0.00</td>
                    <td></td>
                </tr>
            </tfoot>
        </table>
    </div>

    {{-- Live Actual vs Cost Summary --}}
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="border border-primary/40 bg-primary/5 p-3 flex flex-col gap-1">
            <span class="text-sm font-semibold text-gray-700">Actual Benefit รวม</span>
            <span id="f4-sum-actual-kb" class="text-xl font-bold font-mono text-primary">0.00 KBath</span>
            <span id="f4-sum-actual-baht" class="text-xs text-gray-500">0.00 Baht</span>
        </div>
        <div id="f4-sum-actual-net-card" class="border border-emerald-300 bg-emerald-50 p-3 flex flex-col gap-1">
            <span class="text-sm font-semibold text-emerald-800">คงเหลือจริง (Actual Net Benefit)</span>
            <span id="f4-sum-actual-net-kb" class="text-xl font-bold font-mono text-emerald-900">0.00 KBath</span>
            <span id="f4-sum-actual-net-baht" class="text-xs text-emerald-700">0.00 Baht</span>
        </div>
        <div class="border border-gray-300 bg-gray-50 p-3 flex flex-col gap-1">
            <span class="text-sm font-semibold text-gray-700">Variance (Actual − Est.)</span>
            <span id="f4-sum-variance-kb" class="text-xl font-bold font-mono text-gray-900">0.00 KBath</span>
            <span id="f4-sum-variance-pct" class="text-xs text-gray-500">-</span>
        </div>
        <div class="border border-gray-300 bg-gray-50 p-3 flex flex-col gap-1">
            <span class="text-sm font-semibold text-gray-700">Actual ROI</span>
            <span id="f4-sum-actual-roi" class="text-xl font-bold font-mono text-gray-900">-</span>
            <span class="text-xs text-gray-500">(Actual Net / Total Cost × 100)</span>
        </div>
    </div>

    {{-- Evaluation Result & Notes --}}
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-gray-200">
        <div class="flex flex-col gap-2">
            <label for="f4-evaluation-result" class="font-mono text-sm font-bold uppercase text-gray-700">
                ผลการประเมินโดยรวม (Evaluation Result) <span class="text-error">*</span>
            </label>
            <select id="f4-evaluation-result" class="select select-bordered w-full text-base req">
                <option value="">-- เลือกผลการประเมิน --</option>
                <option value="1">1 - บรรลุเป้าหมาย (Achieved)</option>
                <option value="2">2 - บรรลุบางส่วน (Partially Achieved)</option>
                <option value="3">3 - ไม่บรรลุเป้าหมาย (Not Achieved)</option>
            </select>
        </div>
        <div class="flex flex-col gap-2">
            <label for="f4-remark" class="font-mono text-sm font-bold uppercase text-gray-700">
                หมายเหตุเพิ่มเติม (Remark)
            </label>
            <input type="text" id="f4-remark" class="input input-bordered w-full text-base"
                placeholder="หมายเหตุเพิ่มเติม (ถ้ามี)">
        </div>
        <div class="md:col-span-2 flex flex-col gap-2">
            <label for="f4-usage-note" class="font-mono text-sm font-bold uppercase text-gray-700">
                สรุปผลการใช้งานจริงและปัญหา/ข้อเสนอแนะ (Actual Usage Summary)
            </label>
            <textarea id="f4-usage-note" rows="3" class="textarea textarea-bordered w-full text-base"
                placeholder="อธิบายผลลัพธ์จริงหลังใช้งาน, ประสิทธิภาพที่เพิ่มขึ้น หรือข้อเสนอแนะเพิ่มเติม"></textarea>
        </div>
    </div>

    {{-- Action Buttons (shown only for active approver = FORM-1 REQBY) --}}
    <div id="f4-action-bar" class="hidden flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-gray-300 print:hidden">
        <button type="button" id="f4-btn-save" class="btn btn-outline btn-neutral gap-2">
            <i class="fi fi-rr-disk"></i>
            <span>บันทึกร่าง (Save)</span>
        </button>
        <button type="button" id="f4-btn-approve" class="btn btn-primary gap-2">
            <i class="fi fi-rr-check-circle"></i>
            <span>ยืนยันผลประเมินและอนุมัติ (Approve)</span>
        </button>
    </div>

    {{-- Evaluation Completed Info --}}
    <div id="f4-evaluated-info" class="hidden alert alert-success text-base">
        <i class="fi fi-rr-badge-check text-xl"></i>
        <span id="f4-evaluated-text">ประเมินผลเรียบร้อยแล้ว</span>
    </div>
</div>
