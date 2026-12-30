<div class="card bg-base-100 border border-base-300">
    <div class="card-body p-5 space-y-4">
        <h2 class="text-lg font-bold text-primary border-b border-base-200 pb-2">
            1. QC Claim Slip (QA-SCL) &amp; Purchase Order Reference
        </h2>

        <input type="hidden" id="purdbn-claim-slip-id" value="">
        <input type="hidden" id="purdbn-main-csid" value="">
        <input type="hidden" id="purdbn-ord-id" value="">
        <input type="hidden" id="purdbn-po-no" value="">
        <input type="hidden" id="purdbn-vendor-code" value="">
        <input type="hidden" id="purdbn-currency" value="THB">

        <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div class="md:col-span-5">
                <label class="label py-1" for="purdbn-scl-search">
                    <span class="label-text text-sm font-semibold">QC Claim Slip No. (SCL No.) <span class="text-error">*</span></span>
                </label>
                <div class="join w-full">
                    <input
                        type="text"
                        id="purdbn-scl-search"
                        class="input input-sm input-bordered join-item w-full font-mono text-sm"
                        placeholder="e.g. QA-SCL26-000001"
                    />
                    <button type="button" id="btn-purdbn-load-claim" class="btn btn-sm btn-primary join-item">
                        Load QA-SCL
                    </button>
                </div>
            </div>

            <div class="md:col-span-3">
                <label class="label py-1" for="purdbn-invoice-no">
                    <span class="label-text text-sm font-semibold">Invoice No.</span>
                </label>
                <input
                    type="text"
                    id="purdbn-invoice-no"
                    class="input input-sm input-bordered w-full font-mono text-sm"
                    placeholder="Supplier Invoice No."
                />
            </div>

            <div class="md:col-span-4">
                <label class="label py-1" for="purdbn-vendor-cn-no">
                    <span class="label-text text-sm font-semibold">Vendor Credit Note No. (Ref)</span>
                </label>
                <input
                    type="text"
                    id="purdbn-vendor-cn-no"
                    class="input input-sm input-bordered w-full font-mono text-sm"
                    placeholder="Vendor CN / DN Reference No."
                />
            </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 bg-base-200/60 p-3 border border-base-200 text-sm">
            <div>
                <div class="text-xs opacity-70">Purchase Order No.</div>
                <div id="purdbn-po-no-display" class="font-mono font-bold">-</div>
            </div>
            <div>
                <div class="text-xs opacity-70">Vendor Code</div>
                <div id="purdbn-vendor-display" class="font-mono font-bold">-</div>
            </div>
            <div>
                <div class="text-xs opacity-70">Currency</div>
                <div id="purdbn-currency-display" class="font-mono font-bold">THB</div>
            </div>
            <div>
                <div class="text-xs opacity-70">Linked QA-SCL Status</div>
                <div id="purdbn-claim-status-display" class="font-mono font-bold">-</div>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div class="md:col-span-3">
                <label class="label py-1" for="purdbn-vat-rate">
                    <span class="label-text text-sm font-semibold">VAT Rate (%)</span>
                </label>
                <select id="purdbn-vat-rate" class="select select-sm select-bordered w-full text-sm">
                    <option value="7">7% (Standard VAT)</option>
                    <option value="0">0% (Zero-rated / Exempt)</option>
                </select>
            </div>
            <div class="md:col-span-9">
                <label class="label py-1" for="purdbn-reason">
                    <span class="label-text text-sm font-semibold">Debit Note Reason / Remarks</span>
                </label>
                <input
                    type="text"
                    id="purdbn-reason"
                    class="input input-sm input-bordered w-full text-sm"
                    placeholder="Specify reason for Debit Note and PO quantity reduction..."
                />
            </div>
        </div>
    </div>
</div>
