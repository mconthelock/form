<div class="card bg-base-100 border border-base-300">
    <div class="card-body p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-base-200 pb-2">
            <h2 class="text-lg font-bold text-primary">
                2. PO Quantity Reduction &amp; Debit Note Calculation
            </h2>
            <span id="purdbn-items-counter" class="badge badge-outline font-mono text-sm">0 items</span>
        </div>

        <div class="overflow-x-auto border border-base-200">
            <table class="table table-sm w-full text-sm">
                <thead>
                    <tr class="bg-base-200 text-base-content">
                        <th class="w-10 text-center">#</th>
                        <th class="w-16 text-center">Line</th>
                        <th>Item Code / Description</th>
                        <th class="text-right">QC Reject Qty</th>
                        <th class="text-right">Original PO Qty</th>
                        <th class="w-36 text-right">DBN Qty <span class="text-error">*</span></th>
                        <th class="text-right">New PO Qty</th>
                        <th class="text-right">Unit Price</th>
                        <th class="text-right">Line Amount</th>
                    </tr>
                </thead>
                <tbody id="purdbn-items-tbody">
                    <tr>
                        <td colspan="9" class="text-center py-6 opacity-60">
                            Load a QC Claim Slip (QA-SCL) above to pre-fill Debit Note line items.
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="flex justify-end">
            <div class="w-full md:w-96 bg-base-200/70 border border-base-300 p-4 space-y-2 text-sm">
                <div class="flex justify-between">
                    <span class="opacity-80">Subtotal (Excl. VAT)</span>
                    <span id="purdbn-subtotal-display" class="font-mono font-semibold">0.00</span>
                </div>
                <div class="flex justify-between">
                    <span class="opacity-80">VAT (<span id="purdbn-vat-rate-label">7</span>%)</span>
                    <span id="purdbn-vat-amount-display" class="font-mono font-semibold">0.00</span>
                </div>
                <div class="flex justify-between border-t border-base-300 pt-2 text-base font-bold text-primary">
                    <span>Total Debit Note Amount</span>
                    <span id="purdbn-total-amount-display" class="font-mono">0.00</span>
                </div>
            </div>
        </div>
    </div>
</div>
