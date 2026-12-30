<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    {{-- Defect Photos / Evidence Attachments --}}
    <div class="card bg-base-100 border border-base-300">
        <div class="card-body p-4 space-y-3">
            <h3 class="text-base font-bold text-primary border-b border-base-200 pb-2">
                Defect Evidence &amp; Photos
            </h3>
            <input
                type="file"
                id="qcscl-evidence-files"
                class="file-input file-input-bordered file-input-sm w-full"
                multiple
                accept="image/*,.pdf,.xlsx,.xls"
            />
            <p class="text-xs opacity-70">
                Attach defect photos or QC inspection sheets (JPG, PNG, PDF, XLSX).
            </p>
            <div id="qcscl-file-list" class="space-y-1 text-sm"></div>
        </div>
    </div>

    {{-- Read-Only Vendor 8D Response from SCM --}}
    <div class="card bg-base-100 border border-base-300">
        <div class="card-body p-4 space-y-3">
            <div class="flex items-center justify-between border-b border-base-200 pb-2">
                <h3 class="text-base font-bold text-primary">
                    Vendor 8D Response (SCM Portal — Read-Only)
                </h3>
                <span id="qcscl-vendor-status-badge" class="badge badge-sm badge-ghost font-mono">
                    Not Issued
                </span>
            </div>
            <div id="qcscl-vendor-response-body" class="space-y-2 text-sm">
                <div class="grid grid-cols-2 gap-2 bg-base-200 p-3 border border-base-300">
                    <div>
                        <span class="text-xs uppercase font-bold opacity-70 block">Resolution Type</span>
                        <span id="qcscl-vr-resolution" class="font-mono font-bold text-primary">-</span>
                    </div>
                    <div>
                        <span class="text-xs uppercase font-bold opacity-70 block">Replacement Due Date</span>
                        <span id="qcscl-vr-repl-date" class="font-mono text-primary">-</span>
                    </div>
                </div>
                <div>
                    <span class="text-xs uppercase font-bold opacity-70 block">Cause of Trouble (8D Root Cause)</span>
                    <div id="qcscl-vr-cause" class="p-2 bg-base-200/50 border border-base-200 min-h-10 text-sm">-</div>
                </div>
                <div>
                    <span class="text-xs uppercase font-bold opacity-70 block">Preventive Measures (8D Corrective Action)</span>
                    <div id="qcscl-vr-preventive" class="p-2 bg-base-200/50 border border-base-200 min-h-10 text-sm">-</div>
                </div>
            </div>
        </div>
    </div>
</div>
