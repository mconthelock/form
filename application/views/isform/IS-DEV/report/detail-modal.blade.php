<dialog id="isdev-detail-modal" class="modal">
    <div class="modal-box max-w-4xl w-11/12 p-0 border border-base-300 rounded-none">
        <div class="flex items-center justify-between px-5 py-4 bg-base-200 border-b border-base-300">
            <div>
                <div class="flex items-center gap-2">
                    <span class="badge badge-sm badge-primary font-mono" id="modal-form-source">IS-DEV</span>
                    <span class="font-mono text-sm font-bold text-primary" id="modal-form-no">-</span>
                    <span id="modal-status-badge"></span>
                </div>
                <h3 class="text-lg font-bold text-base-content mt-1" id="modal-system-title">-</h3>
            </div>
            <form method="dialog">
                <button class="btn btn-sm btn-ghost btn-circle" aria-label="Close">
                    <i class="fi fi-rr-cross-small text-lg"></i>
                </button>
            </form>
        </div>

        <div class="p-5 flex flex-col gap-5 max-h-[75vh] overflow-y-auto text-sm">
            {{-- Basic Info --}}
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 bg-base-100 border border-base-200 p-4">
                <div>
                    <span class="text-xs font-semibold uppercase text-base-content/60">Department / Division</span>
                    <div class="font-semibold text-base-content mt-0.5" id="modal-org">-</div>
                </div>
                <div>
                    <span class="text-xs font-semibold uppercase text-base-content/60">Requester</span>
                    <div class="font-semibold text-base-content mt-0.5" id="modal-requester">-</div>
                </div>
                <div>
                    <span class="text-xs font-semibold uppercase text-base-content/60">Job Type &amp; Objective</span>
                    <div class="text-base-content mt-0.5" id="modal-type-obj">-</div>
                </div>
                <div>
                    <span class="text-xs font-semibold uppercase text-base-content/60">Plan Year / Request Date</span>
                    <div class="text-base-content mt-0.5" id="modal-dates">-</div>
                </div>
                <div class="md:col-span-2">
                    <span class="text-xs font-semibold uppercase text-base-content/60">Purpose</span>
                    <div class="text-base-content mt-0.5 whitespace-pre-line" id="modal-purpose">-</div>
                </div>
            </div>

            {{-- Schedule --}}
            <div>
                <h4 class="text-base font-bold text-primary mb-2">Development Schedule (Plan vs Actual)</h4>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div class="border border-base-300 p-3 bg-base-100">
                        <div class="text-xs font-semibold uppercase text-base-content/60">Spec Confirm</div>
                        <div class="mt-1 font-mono" id="modal-spec-dates">-</div>
                    </div>
                    <div class="border border-base-300 p-3 bg-base-100">
                        <div class="text-xs font-semibold uppercase text-base-content/60">Dev Plan</div>
                        <div class="mt-1 font-mono" id="modal-dev-plan">-</div>
                    </div>
                    <div class="border border-base-300 p-3 bg-base-100">
                        <div class="text-xs font-semibold uppercase text-base-content/60">Dev Actual</div>
                        <div class="mt-1 font-mono" id="modal-dev-actual">-</div>
                    </div>
                </div>
            </div>

            {{-- Form 2 Spec Confirmation --}}
            <div>
                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h4 class="text-base font-bold text-primary">Form 2 — Spec Confirmation</h4>
                    <a id="modal-open-form2-link" href="#" target="_blank" rel="noopener"
                        class="btn btn-sm btn-outline btn-secondary gap-1.5 hidden">
                        <i class="fi fi-rr-document-signed text-sm"></i>
                        <span id="modal-form2-no">Open Form 2</span>
                    </a>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3 border border-base-300 p-4 bg-base-100">
                    <div>
                        <div class="text-xs font-semibold uppercase text-base-content/60">Spec Confirm State</div>
                        <div class="mt-1" id="modal-spec-state">-</div>
                        <div class="mt-1 text-xs text-error" id="modal-spec-missing"></div>
                    </div>
                    <div>
                        <div class="text-xs font-semibold uppercase text-base-content/60">User Sign-Off</div>
                        <div class="mt-1 font-medium" id="modal-spec-user-sign">-</div>
                    </div>
                    <div>
                        <div class="text-xs font-semibold uppercase text-base-content/60">IS Technical Sign-Off</div>
                        <div class="mt-1 font-medium" id="modal-spec-is-sign">-</div>
                    </div>
                    <div class="md:col-span-3 hidden" id="modal-spec-remark-wrap">
                        <div class="text-xs font-semibold uppercase text-base-content/60">Form 2 Remark / Return Reason</div>
                        <div class="mt-0.5 text-base-content whitespace-pre-line" id="modal-spec-remark">-</div>
                    </div>
                </div>
            </div>

            {{-- Developers --}}
            <div>
                <h4 class="text-base font-bold text-primary mb-2">Assigned Developer(s)</h4>
                <div class="overflow-x-auto border border-base-300">
                    <table class="table table-sm w-full text-sm">
                        <thead class="bg-base-200">
                            <tr>
                                <th>Developer</th>
                                <th>Task / Title</th>
                                <th class="text-right">Plan (Hrs)</th>
                                <th class="text-right">Actual (Hrs)</th>
                                <th>Plan Period</th>
                                <th>Actual Period</th>
                            </tr>
                        </thead>
                        <tbody id="modal-dev-tbody"></tbody>
                    </table>
                </div>
            </div>

            {{-- ROI Summary --}}
            <div>
                <h4 class="text-base font-bold text-primary mb-2">ROI &amp; Efficiency Summary</h4>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div class="border border-base-300 p-3 bg-base-100">
                        <div class="text-xs font-semibold uppercase text-base-content/60">Labor Saved</div>
                        <div class="text-lg font-bold font-mono text-primary mt-1" id="modal-roi-hours">0.00 Hrs</div>
                    </div>
                    <div class="border border-base-300 p-3 bg-base-100">
                        <div class="text-xs font-semibold uppercase text-base-content/60">Total Saving</div>
                        <div class="text-lg font-bold font-mono text-success mt-1" id="modal-roi-saving">0.00 KBath</div>
                    </div>
                    <div class="border border-base-300 p-3 bg-base-100">
                        <div class="text-xs font-semibold uppercase text-base-content/60">Investment</div>
                        <div class="text-lg font-bold font-mono text-warning mt-1" id="modal-roi-invest">0.00 KBath</div>
                    </div>
                    <div class="border border-base-300 p-3 bg-base-100">
                        <div class="text-xs font-semibold uppercase text-base-content/60">Net Benefit</div>
                        <div class="text-lg font-bold font-mono text-info mt-1" id="modal-roi-net">0.00 KBath</div>
                    </div>
                </div>
            </div>
        </div>

        <div class="flex items-center justify-between px-5 py-3 bg-base-200/70 border-t border-base-300">
            <a id="modal-open-form-link" href="#" target="_blank" rel="noopener"
                class="btn btn-sm btn-primary gap-1.5">
                <i class="fi fi-rr-arrow-up-right-from-square text-sm"></i>
                <span>Open Full Form</span>
            </a>
            <form method="dialog">
                <button class="btn btn-sm btn-outline">Close</button>
            </form>
        </div>
    </div>
    <form method="dialog" class="modal-backdrop">
        <button>close</button>
    </form>
</dialog>
