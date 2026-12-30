<div class="space-y-4">
    {{-- Requester Actions (Draft / Submit) --}}
    <div id="purdbn-requester-actions" class="flex flex-wrap justify-end gap-2 bg-base-200 p-4 border border-base-300">
        <button type="button" id="btn-purdbn-draft" class="btn btn-sm btn-outline">
            Save Draft
        </button>
        <button type="button" id="btn-purdbn-submit" class="btn btn-sm btn-primary">
            Submit PUR-DBN for Approval
        </button>
    </div>

    {{-- Approver Decision Panel (PUR SEM / PUR DEM / ACC) --}}
    <div id="purdbn-approver-panel" class="hidden bg-base-200 p-4 space-y-3 border border-base-300">
        <h3 class="text-base font-bold text-primary">
            Approver Decision (Final Approve adjusts PO Qty, closes QA-SCL &amp; notifies ACC)
        </h3>
        <textarea
            id="purdbn-approver-remark"
            class="textarea textarea-bordered w-full bg-base-100 text-sm"
            rows="2"
            placeholder="Approver remark (required when returning or rejecting)"
        ></textarea>
        <div class="flex flex-wrap gap-2 justify-end">
            <button type="button" id="btn-purdbn-return" class="btn btn-sm btn-warning btn-outline">
                Return to Requester
            </button>
            <button type="button" id="btn-purdbn-reject" class="btn btn-sm btn-error btn-outline">
                Reject
            </button>
            <button type="button" id="btn-purdbn-approve" class="btn btn-sm btn-success text-white">
                Final Approve, Adjust PO &amp; Notify ACC
            </button>
        </div>
    </div>

    {{-- Approval Flow Steps --}}
    <div class="card bg-base-100 border border-base-300">
        <div class="card-body p-4">
            <h3 class="text-base font-bold text-primary border-b border-base-200 pb-2 mb-3">
                Approval Flow (PUR &rarr; PUR SEM [06] &rarr; PUR DEM [04] &rarr; ACC [21])
            </h3>
            <div id="purdbn-flow-list" class="space-y-2 text-sm">
                <div class="opacity-60">Flow steps will appear once the Debit Note is submitted.</div>
            </div>
        </div>
    </div>
</div>
