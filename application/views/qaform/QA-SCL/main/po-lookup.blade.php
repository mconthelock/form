<div class="card bg-base-100 border border-base-300">
    <div class="card-body p-4 space-y-4">
        {{-- Claim Mode Switcher --}}
        <div id="qascl-mode-switcher" class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-base-200 pb-3">
            <div>
                <div class="text-sm font-bold text-primary">Claim Creation Mode</div>
                <p class="text-xs opacity-70">
                    เลือก <strong>PO / Receiving</strong> สำหรับสินค้าที่รับเข้าจาก PO หรือเลือก <strong>Manual Claim</strong> สำหรับค่าแรง ค่าขนส่ง หรือ Item ประกอบที่ไม่ได้อยู่ในใบรับสินค้า
                </p>
            </div>
            <div class="join">
                <button type="button" id="btn-mode-po" data-mode="PO" class="btn btn-sm join-item btn-primary">
                    PO / Receiving
                </button>
                <button type="button" id="btn-mode-manual" data-mode="MANUAL" class="btn btn-sm join-item btn-outline">
                    Manual Claim (ค่าแรง / ค่าขนส่ง / Item ประกอบ)
                </button>
            </div>
        </div>

        {{-- PO Mode Lookup --}}
        <div id="qascl-po-mode-section" class="space-y-4">
            <div class="flex flex-col md:flex-row md:items-end gap-3 border-b border-base-200 pb-4">
                <div class="flex-1">
                    <label for="qascl-po-search" class="label py-1 text-sm font-semibold text-primary">
                        PO Number / Order ID Lookup <span class="text-error">*</span>
                    </label>
                    <input
                        type="text"
                        id="qascl-po-search"
                        class="input input-bordered input-sm w-full font-mono"
                        placeholder="Enter PO No. (e.g. AMEC26000001) or Order ID..."
                    />
                </div>
                <div class="w-full md:w-56">
                    <label for="qascl-invoice-no" class="label py-1 text-sm font-semibold text-primary">
                        Invoice / GR No.
                    </label>
                    <input
                        type="text"
                        id="qascl-invoice-no"
                        class="input input-bordered input-sm w-full font-mono"
                        placeholder="Invoice No."
                    />
                </div>
                <div>
                    <button type="button" id="btn-qascl-load-po" class="btn btn-primary btn-sm">
                        Load PO &amp; Receiving
                    </button>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-4 gap-4 bg-base-200 p-3 border border-base-300 text-sm">
                <div>
                    <span class="text-xs uppercase font-bold opacity-70 block">PO Number</span>
                    <span id="qascl-po-no-display" class="font-mono font-bold text-primary">-</span>
                    <input type="hidden" id="qascl-ord-id" value="">
                    <input type="hidden" id="qascl-po-no" value="">
                </div>
                <div>
                    <span class="text-xs uppercase font-bold opacity-70 block">Vendor Code</span>
                    <span id="qascl-vendor-display" class="font-mono font-semibold text-primary">-</span>
                    <input type="hidden" id="qascl-vendor-code" value="">
                </div>
                <div>
                    <span class="text-xs uppercase font-bold opacity-70 block">Department</span>
                    <span id="qascl-dept-display" class="font-mono font-semibold text-primary">-</span>
                    <input type="hidden" id="qascl-dept-code" value="">
                </div>
                <div>
                    <span class="text-xs uppercase font-bold opacity-70 block">Requester (Emp No)</span>
                    <span id="qascl-requester-display" class="font-mono font-semibold text-primary">{{ $empno ?: '-' }}</span>
                </div>
            </div>
        </div>

        {{-- Manual Mode Header --}}
        <div id="qascl-manual-mode-section" class="hidden space-y-4">
            <div class="alert alert-info py-2.5 text-sm">
                <span>
                    <strong>Manual Claim Mode:</strong> ใช้สำหรับเคลมค่าแรง ค่าขนส่ง หรือ Item ประกอบที่ไม่ได้ระบุในใบรับสินค้า — ผู้ขอสามารถกรอกราคาต่อหน่วยเอง หรือเว้นว่างไว้ให้ <strong>Buyer (PUR)</strong> เป็นผู้กรอกในขั้นตอนอนุมัติได้
                </span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div class="md:col-span-2">
                    <label for="qascl-manual-vendor" class="label py-1 text-sm font-semibold text-primary">
                        Vendor Code <span class="text-error">*</span>
                    </label>
                    <input
                        type="text"
                        id="qascl-manual-vendor"
                        class="input input-bordered input-sm w-full font-mono"
                        placeholder="e.g. V0088 or Vendor Code"
                        list="qascl-vendor-datalist"
                    />
                    <datalist id="qascl-vendor-datalist"></datalist>
                </div>
                <div>
                    <label for="qascl-manual-po-ref" class="label py-1 text-sm font-semibold text-primary">
                        Ref. PO No. (Optional)
                    </label>
                    <input
                        type="text"
                        id="qascl-manual-po-ref"
                        class="input input-bordered input-sm w-full font-mono"
                        placeholder="Optional PO reference"
                    />
                </div>
                <div>
                    <label for="qascl-manual-currency" class="label py-1 text-sm font-semibold text-primary">
                        Currency
                    </label>
                    <select id="qascl-manual-currency" class="select select-bordered select-sm w-full font-mono">
                        <option value="THB">THB</option>
                        <option value="USD">USD</option>
                        <option value="JPY">JPY</option>
                        <option value="EUR">EUR</option>
                        <option value="SGD">SGD</option>
                        <option value="CNY">CNY</option>
                    </select>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label for="qascl-manual-invoice-no" class="label py-1 text-sm font-semibold text-primary">
                        Invoice / Ref Doc No.
                    </label>
                    <input
                        type="text"
                        id="qascl-manual-invoice-no"
                        class="input input-bordered input-sm w-full font-mono"
                        placeholder="Invoice / Delivery Note / Work Order"
                    />
                </div>
                <div>
                    <label for="qascl-manual-dept-code" class="label py-1 text-sm font-semibold text-primary">
                        Department Code
                    </label>
                    <input
                        type="text"
                        id="qascl-manual-dept-code"
                        class="input input-bordered input-sm w-full font-mono"
                        placeholder="e.g. 000401"
                    />
                </div>
                <div>
                    <label class="label py-1 text-sm font-semibold text-primary">
                        Requester (Emp No)
                    </label>
                    <div class="input input-bordered input-sm w-full font-mono flex items-center bg-base-200">
                        {{ $empno ?: '-' }}
                    </div>
                </div>
            </div>
        </div>

        {{-- Shared Fields (AMEC Opinion & Remark) --}}
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-base-200 pt-3">
            <div>
                <label for="qascl-amec-opinion" class="label py-1 text-sm font-semibold text-primary">
                    AMEC Opinion <span class="text-error">*</span>
                </label>
                <select id="qascl-amec-opinion" class="select select-bordered select-sm w-full req">
                    <option value="">-- Select AMEC Opinion --</option>
                </select>
            </div>
            <div>
                <label for="qascl-remark" class="label py-1 text-sm font-semibold text-primary">
                    QC Remark / Summary
                </label>
                <input
                    type="text"
                    id="qascl-remark"
                    class="input input-bordered input-sm w-full"
                    placeholder="Summary of non-conformance / labor / freight claim details"
                />
            </div>
        </div>
    </div>
</div>
