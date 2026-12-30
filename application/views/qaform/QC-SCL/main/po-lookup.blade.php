<div class="card bg-base-100 border border-base-300">
    <div class="card-body p-4 space-y-4">
        <div class="flex flex-col md:flex-row md:items-end gap-3 border-b border-base-200 pb-4">
            <div class="flex-1">
                <label for="qcscl-po-search" class="label py-1 text-sm font-semibold text-primary">
                    PO Number / Order ID Lookup
                </label>
                <input
                    type="text"
                    id="qcscl-po-search"
                    class="input input-bordered input-sm w-full font-mono"
                    placeholder="Enter PO No. (e.g. AMEC26000001) or Order ID..."
                />
            </div>
            <div class="w-full md:w-56">
                <label for="qcscl-invoice-no" class="label py-1 text-sm font-semibold text-primary">
                    Invoice / GR No.
                </label>
                <input
                    type="text"
                    id="qcscl-invoice-no"
                    class="input input-bordered input-sm w-full font-mono"
                    placeholder="Invoice No."
                />
            </div>
            <div>
                <button type="button" id="btn-qcscl-load-po" class="btn btn-primary btn-sm">
                    Load PO &amp; Receiving
                </button>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 bg-base-200 p-3 border border-base-300 text-sm">
            <div>
                <span class="text-xs uppercase font-bold opacity-70 block">PO Number</span>
                <span id="qcscl-po-no-display" class="font-mono font-bold text-primary">-</span>
                <input type="hidden" id="qcscl-ord-id" value="">
                <input type="hidden" id="qcscl-po-no" value="">
            </div>
            <div>
                <span class="text-xs uppercase font-bold opacity-70 block">Vendor Code</span>
                <span id="qcscl-vendor-display" class="font-mono font-semibold text-primary">-</span>
                <input type="hidden" id="qcscl-vendor-code" value="">
            </div>
            <div>
                <span class="text-xs uppercase font-bold opacity-70 block">Department</span>
                <span id="qcscl-dept-display" class="font-mono font-semibold text-primary">-</span>
                <input type="hidden" id="qcscl-dept-code" value="">
            </div>
            <div>
                <span class="text-xs uppercase font-bold opacity-70 block">Requester (Emp No)</span>
                <span id="qcscl-requester-display" class="font-mono font-semibold text-primary">{{ $empno ?: '-' }}</span>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label for="qcscl-amec-opinion" class="label py-1 text-sm font-semibold text-primary">
                    AMEC Opinion <span class="text-error">*</span>
                </label>
                <select id="qcscl-amec-opinion" class="select select-bordered select-sm w-full req">
                    <option value="">-- Select AMEC Opinion --</option>
                </select>
            </div>
            <div>
                <label for="qcscl-remark" class="label py-1 text-sm font-semibold text-primary">
                    QC Remark / Summary
                </label>
                <input
                    type="text"
                    id="qcscl-remark"
                    class="input input-bordered input-sm w-full"
                    placeholder="Summary of non-conformance / inspection notes"
                />
            </div>
        </div>
    </div>
</div>
