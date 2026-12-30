<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    {{-- Vendor Credit Note / Supporting Attachments --}}
    <div class="card bg-base-100 border border-base-300">
        <div class="card-body p-5 space-y-3">
            <h2 class="text-base font-bold text-primary border-b border-base-200 pb-2">
                3. Vendor Credit Note &amp; Supporting Documents
            </h2>
            <p class="text-xs opacity-70">
                Attach the Credit Note / Debit Note confirmation issued by the vendor (PDF, JPG, PNG, XLSX).
            </p>
            <input
                type="file"
                id="purdbn-attachments"
                class="file-input file-input-sm file-input-bordered w-full text-sm"
                multiple
                accept=".pdf,.png,.jpg,.jpeg,.xlsx,.xls"
            />
            <ul id="purdbn-attachment-list" class="space-y-1 text-sm">
                <li class="opacity-60">No files selected.</li>
            </ul>
        </div>
    </div>

    {{-- Accounting (ACC) Verification Panel --}}
    <div class="card bg-base-100 border border-base-300">
        <div class="card-body p-5 space-y-3">
            <div class="flex items-center justify-between border-b border-base-200 pb-2">
                <h2 class="text-base font-bold text-primary">
                    4. Accounting (ACC) Verification &amp; Post-Approval Sync
                </h2>
                <span id="purdbn-acc-status-badge" class="badge badge-sm badge-ghost font-mono">Pending</span>
            </div>
            <div class="grid grid-cols-2 gap-3 text-sm">
                <div class="p-2.5 bg-base-200/50 border border-base-200">
                    <div class="text-xs opacity-70">PO Quantity Adjusted At</div>
                    <div id="purdbn-po-adjusted-at" class="font-mono font-semibold">-</div>
                </div>
                <div class="p-2.5 bg-base-200/50 border border-base-200">
                    <div class="text-xs opacity-70">ACC Notified At</div>
                    <div id="purdbn-acc-notified-at" class="font-mono font-semibold">-</div>
                </div>
                <div class="p-2.5 bg-base-200/50 border border-base-200">
                    <div class="text-xs opacity-70">Approved By</div>
                    <div id="purdbn-approved-by" class="font-mono font-semibold">-</div>
                </div>
                <div class="p-2.5 bg-base-200/50 border border-base-200">
                    <div class="text-xs opacity-70">Approved At</div>
                    <div id="purdbn-approved-at" class="font-mono font-semibold">-</div>
                </div>
            </div>
            <div id="purdbn-acc-note" class="text-xs opacity-75">
                Upon Final Approval, the system automatically adjusts PO line quantities in SCM, closes the linked QA-SCL, notifies Accounting (ACC), and auto-closes the PO if Net Good Qty reaches 100%.
            </div>
        </div>
    </div>
</div>
