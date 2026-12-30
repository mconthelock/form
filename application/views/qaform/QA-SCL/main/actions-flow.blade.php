<div class="space-y-4">
    {{-- Requester Actions (Draft / Submit) --}}
    <div id="qascl-requester-actions" class="flex flex-wrap justify-end gap-2 bg-base-200 p-4 border border-base-300">
        <button type="button" id="btn-qascl-draft" class="btn btn-sm btn-outline">
            Save Draft
        </button>
        <button type="button" id="btn-qascl-submit" class="btn btn-sm btn-primary">
            Submit QA-SCL for Approval
        </button>
    </div>

    {{-- Approver Decision Panel (QCI / QCE / QCM / PUR) --}}
    <div id="qascl-approver-panel" class="hidden bg-base-200 p-4 space-y-3 border border-base-300">
        <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-base font-bold text-primary">Approver Decision (Final Approve publishes to SCM)</h3>
            <span id="qascl-approver-pricing-hint" class="hidden badge badge-sm badge-warning font-mono">
                Buyer can fill/edit Unit Price above before approving
            </span>
        </div>
        <textarea
            id="qascl-approver-remark"
            class="textarea textarea-bordered w-full bg-base-100 text-sm"
            rows="2"
            placeholder="Approver remark (required when returning or rejecting)"
        ></textarea>
        <div class="flex flex-wrap gap-2 justify-end">
            <button type="button" id="btn-qascl-return" class="btn btn-sm btn-warning btn-outline">
                Return to Requester
            </button>
            <button type="button" id="btn-qascl-reject" class="btn btn-sm btn-error btn-outline">
                Reject
            </button>
            <button type="button" id="btn-qascl-approve" class="btn btn-sm btn-success text-white">
                Final Approve &amp; Publish to SCM
            </button>
        </div>
    </div>

    {{-- Approval Flow Steps --}}
    <div class="card bg-base-100 border border-base-300">
        <div class="card-body p-4">
            <h3 class="text-base font-bold text-primary border-b border-base-200 pb-2 mb-3">
                Approval Flow (QCR &rarr; QCI/QCE &rarr; QCM &rarr; PUR)
            </h3>
            <div id="qascl-flow-list" class="space-y-2 text-sm">
                <div class="opacity-60">Flow steps will appear once the claim slip is submitted.</div>
            </div>
        </div>
    </div>
</div>
