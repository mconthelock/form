@extends('layouts/webflowTemplate')

@section('contents')
<div class="max-w-6xl mx-auto p-6 space-y-6">
    <input type="hidden" id="wf-nfrmno" value="{{ $formKey['NFRMNO'] ?? '' }}">
    <input type="hidden" id="wf-vorgno" value="{{ $formKey['VORGNO'] ?? '' }}">
    <input type="hidden" id="wf-cyear" value="{{ $formKey['CYEAR'] ?? '' }}">
    <input type="hidden" id="wf-cyear2" value="{{ $formKey['CYEAR2'] ?? '' }}">
    <input type="hidden" id="wf-nrunno" value="{{ $formKey['NRUNNO'] ?? '' }}">
    <input type="hidden" id="wf-empno" value="{{ $empno ?? '' }}">

    {{-- Header --}}
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-base-300 pb-4">
        <div>
            <div class="flex flex-wrap items-center gap-2 mb-1">
                <span class="badge badge-primary font-mono font-bold">PUR-PR</span>
                <span id="pr-status-badge"></span>
                <span id="pr-group-badge"></span>
            </div>
            <h1 class="text-2xl font-bold text-primary">
                Purchase Requisition Approval: <span id="pr-no-title" class="font-mono">Loading...</span>
            </h1>
            <p id="pr-form-subtitle" class="text-sm opacity-75 font-mono mt-0.5">
                Form #{{ $formKey['NFRMNO'] }}-{{ $formKey['VORGNO'] }}-{{ $formKey['CYEAR'] }}-{{ $formKey['CYEAR2'] }}-{{ $formKey['NRUNNO'] }}
            </p>
        </div>

        <div class="flex items-center gap-2">
            <a id="pr-qt-pdf-btn" href="#" target="_blank" rel="noopener noreferrer"
                class="hidden btn btn-sm btn-outline">
                View Quotation PDF
            </a>
        </div>
    </div>

    {{-- Warnings: Quotation Expired / Over-Budget / Return Reason --}}
    <div id="pr-warnings-box" class="hidden space-y-2"></div>

    {{-- MODE A: Approver / Viewer Read-Only Panel --}}
    <div id="pr-readonly-panel" class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 bg-base-200 p-4 text-sm">
            <div><span class="font-semibold">Quotation No:</span> <span id="ro-qt-no" class="font-mono">-</span></div>
            <div><span class="font-semibold">Quotation Valid To:</span> <span id="ro-qt-valid" class="font-mono">-</span></div>
            <div><span class="font-semibold">Vendor:</span> <span id="ro-vendor">-</span></div>
            <div><span class="font-semibold">Requester:</span> <span id="ro-requester" class="font-mono">-</span></div>
            <div><span class="font-semibold">Cost Center:</span> <span id="ro-cc" class="font-mono">-</span></div>
            <div><span class="font-semibold">Required Date:</span> <span id="ro-req-date" class="font-mono">-</span></div>
            <div class="md:col-span-2"><span class="font-semibold">Purpose:</span> <span id="ro-purpose">-</span></div>
            <div class="text-right">
                <span class="font-semibold">Grand Total (THB):</span>
                <span id="ro-total-thb" class="font-mono font-bold text-lg text-primary">0.00</span>
            </div>
        </div>

        <div class="overflow-x-auto border border-base-300">
            <table class="table table-sm table-zebra w-full">
                <thead>
                    <tr class="bg-primary text-white text-xs uppercase">
                        <th class="text-center">#</th>
                        <th>Product</th>
                        <th class="font-mono">Vendor</th>
                        <th class="text-right">Qty</th>
                        <th>Unit</th>
                        <th class="text-right">Unit Price</th>
                        <th class="text-right">Line Total (THB)</th>
                        <th>Budget Line</th>
                        <th>Remarks</th>
                    </tr>
                </thead>
                <tbody id="ro-items-tbody" class="text-sm"></tbody>
            </table>
        </div>
    </div>

    {{-- MODE B: Requester Edit Panel (Shown when PR.STATUS === RETURNED & permissions.canEdit) --}}
    <div id="pr-edit-panel" class="hidden border border-warning bg-base-100 p-5 space-y-4">
        <div class="flex items-center justify-between border-b border-base-200 pb-3">
            <div>
                <h2 class="text-lg font-bold text-primary">Edit Returned PR (Requester Mode)</h2>
                <p class="text-xs opacity-75">
                    แก้ไขจำนวนสินค้า (ตาม MOQ), งบประมาณ, Cost Center หรือวันที่ต้องการรับของ แล้วกด Save &amp; Resubmit ได้จากหน้านี้โดยตรง
                </p>
            </div>
            <span class="badge badge-warning font-mono">RETURNED • EDITABLE</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
                <label class="label text-xs font-semibold">Cost Center ID *</label>
                <input type="text" id="ed-cost-center" class="input input-sm input-bordered w-full font-mono">
            </div>
            <div>
                <label class="label text-xs font-semibold">Required Date *</label>
                <input type="date" id="ed-required-date" class="input input-sm input-bordered w-full font-mono">
            </div>
            <div>
                <label class="label text-xs font-semibold">Exchange Rate (to THB)</label>
                <input type="number" id="ed-exchange-rate" min="0.000001" step="0.0001" class="input input-sm input-bordered w-full font-mono text-right">
            </div>
            <div>
                <label class="label text-xs font-semibold">New Total (THB)</label>
                <div id="ed-total-thb" class="font-mono font-bold text-lg text-primary pt-1 text-right">0.00</div>
            </div>
            <div class="md:col-span-3">
                <label class="label text-xs font-semibold">Purpose / Justification *</label>
                <input type="text" id="ed-purpose" maxlength="500" class="input input-sm input-bordered w-full">
            </div>
            <div>
                <label class="label text-xs font-semibold">Remarks</label>
                <input type="text" id="ed-remarks" class="input input-sm input-bordered w-full">
            </div>
        </div>

        <div class="overflow-x-auto border border-base-300">
            <table class="table table-sm w-full">
                <thead>
                    <tr class="bg-primary text-white text-xs uppercase">
                        <th class="w-10 text-center">Use</th>
                        <th>Product</th>
                        <th class="text-right">Unit Price</th>
                        <th class="text-right">MOQ</th>
                        <th class="w-28 text-right">Quantity</th>
                        <th class="w-64">Budget Line *</th>
                        <th class="text-right">Line Total (THB)</th>
                        <th class="w-36">Remarks</th>
                    </tr>
                </thead>
                <tbody id="ed-items-tbody" class="text-sm"></tbody>
            </table>
        </div>

        <div>
            <label class="label text-xs font-semibold">Resubmit Remark</label>
            <input type="text" id="ed-resubmit-remark" placeholder="ระบุรายละเอียดสิ่งที่แก้ไข (ถ้ามี)"
                class="input input-sm input-bordered w-full">
        </div>

        <div class="flex flex-wrap justify-between items-center gap-2 pt-3 border-t border-base-200">
            <button type="button" id="btn-form-cancel-pr" class="btn btn-sm btn-error btn-outline">
                Cancel PR
            </button>
            <div class="flex items-center gap-2">
                <button type="button" id="btn-form-save-only" class="btn btn-sm btn-outline">
                    Save Changes
                </button>
                <button type="button" id="btn-form-resubmit" class="btn btn-sm btn-primary">
                    Save &amp; Resubmit for Approval
                </button>
            </div>
        </div>
    </div>

    {{-- Approver Action Panel (Shown when permissions.canApprove) --}}
    <div id="pr-approver-action-panel" class="hidden card bg-base-200 p-4 space-y-3 border border-base-300">
        <h3 class="font-bold text-primary">Approver Action</h3>
        <textarea id="approver-remark" class="textarea textarea-bordered w-full bg-base-100" rows="2"
            placeholder="Remark (จำเป็นกรณี Return หรือ Reject)"></textarea>
        <div class="flex flex-wrap gap-2 justify-end">
            <button type="button" id="btn-wf-reject" class="btn btn-sm btn-error btn-outline">Reject</button>
            <button type="button" id="btn-wf-return" class="btn btn-sm btn-warning btn-outline">Return to Requester</button>
            <button type="button" id="btn-wf-approve" class="btn btn-sm btn-success text-white">Approve</button>
        </div>
    </div>

    {{-- 3-Group Approval Flow & Revision Diff History --}}
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div class="lg:col-span-7 border border-base-300 p-4 bg-base-100">
            <h3 class="font-bold text-primary border-b border-base-200 pb-2 mb-3">
                3-Group Approval Flow (Requestor → Budget → Purchaser)
            </h3>
            <div id="pr-flow-tree" class="space-y-2 text-sm"></div>
        </div>

        <div class="lg:col-span-5 border border-base-300 p-4 bg-base-100">
            <h3 class="font-bold text-primary border-b border-base-200 pb-2 mb-3">
                Revision &amp; Diff History
            </h3>
            <div id="pr-diff-logs" class="space-y-2 text-sm"></div>
        </div>
    </div>
</div>
@endsection

@section('scripts')
<script src="{{ $_ENV['APP_JS'] }}/purPr.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
