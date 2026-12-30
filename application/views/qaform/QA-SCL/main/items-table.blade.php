<div class="card bg-base-100 border border-base-300">
    {{-- PO Mode Items Table --}}
    <div id="qascl-po-items-wrapper">
        <div class="px-4 py-3 bg-primary text-white flex items-center justify-between">
            <h2 class="text-base font-bold uppercase tracking-wide">
                Defective Line Items (Reject Qty &le; Received Qty)
            </h2>
            <span id="qascl-total-reject-badge" class="badge badge-sm badge-warning font-mono font-bold">
                Selected: 0 lines
            </span>
        </div>
        <div class="overflow-x-auto">
            <table class="table table-sm w-full">
                <thead>
                    <tr class="bg-base-200 text-sm text-primary">
                        <th class="w-10 text-center">Sel</th>
                        <th class="w-16">Line</th>
                        <th>Part / Description</th>
                        <th class="text-right w-28">Received</th>
                        <th class="text-right w-32">Reject Qty</th>
                        <th class="w-48">Type of Trouble</th>
                        <th class="w-40">Model</th>
                        <th class="w-52">Defect Detail</th>
                    </tr>
                </thead>
                <tbody id="qascl-items-tbody" class="text-sm">
                    <tr>
                        <td colspan="8" class="text-center py-6 opacity-60">
                            Enter a PO Number above and click "Load PO &amp; Receiving" to select defective items.
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>

    {{-- Manual Mode Items Table --}}
    <div id="qascl-manual-items-wrapper" class="hidden">
        <div class="px-4 py-3 bg-primary text-white flex flex-wrap items-center justify-between gap-2">
            <div>
                <h2 class="text-base font-bold uppercase tracking-wide">
                    Manual Claim Items (ค่าแรง / ค่าขนส่ง / Item ประกอบ)
                </h2>
            </div>
            <div class="flex items-center gap-2">
                <span id="qascl-manual-total-badge" class="badge badge-sm badge-warning font-mono font-bold">
                    Items: 0 | Total: 0.00 THB
                </span>
                <button type="button" id="btn-qascl-add-manual-row" class="btn btn-sm btn-secondary">
                    + Add Manual Item
                </button>
            </div>
        </div>

        {{-- Buyer Pricing Banner (shown during PENDING_APPROVAL for Manual claims) --}}
        <div id="qascl-buyer-pricing-banner" class="hidden px-4 py-2.5 bg-warning/15 border-b border-warning/40 text-sm flex flex-wrap items-center justify-between gap-2">
            <span>
                <strong>Buyer Pricing:</strong> สามารถกรอกหรือปรับแก้ <strong>ราคาต่อหน่วย (Unit Price)</strong> ในตารางด้านล่างได้ก่อนกดบันทึกหรือ Final Approve
            </span>
            <button type="button" id="btn-qascl-save-prices" class="btn btn-sm btn-warning">
                Save Buyer Prices
            </button>
        </div>

        <div class="overflow-x-auto">
            <table class="table table-sm w-full">
                <thead>
                    <tr class="bg-base-200 text-sm text-primary">
                        <th class="w-10 text-center">#</th>
                        <th class="w-40">Category</th>
                        <th class="w-36">Item Code / Ref</th>
                        <th class="min-w-52">Description / Details <span class="text-error">*</span></th>
                        <th class="text-right w-24">Qty <span class="text-error">*</span></th>
                        <th class="w-24">Unit</th>
                        <th class="text-right w-36">Unit Price <span class="text-xs font-normal opacity-70">(Optional)</span></th>
                        <th class="text-right w-32">Est. Amount</th>
                        <th class="w-40">Trouble / Model</th>
                        <th class="w-14 text-center">Del</th>
                    </tr>
                </thead>
                <tbody id="qascl-manual-items-tbody" class="text-sm"></tbody>
            </table>
        </div>
    </div>
</div>
