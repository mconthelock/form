<div class="flex flex-col gap-5" id="report-summary-section">
    {{-- Status Breakdown --}}
    <div>
        <div class="flex items-center gap-2 mb-3">
            <i class="fi fi-rr-apps text-primary text-base"></i>
            <h3 class="text-base font-bold text-primary uppercase tracking-wide">
                Summary — Breakdown by IS-DEV Status
            </h3>
        </div>
        <div class="flex flex-wrap gap-2" id="summary-status-badges">
            <span class="text-sm text-base-content/60">No data</span>
        </div>
    </div>

    {{-- Department & ROI Summary Table --}}
    <div>
        <h3 class="text-base font-bold text-primary uppercase tracking-wide mb-3">
            Department Summary
        </h3>
        <div class="overflow-x-auto border border-base-300">
            <table class="table table-sm w-full text-sm" id="summary-dept-table">
                <thead class="bg-base-200 text-base-content">
                    <tr>
                        <th>Division</th>
                        <th>Department</th>
                        <th class="text-right">Total</th>
                        <th class="text-right">FORM-1</th>
                        <th class="text-right">IS-DEV</th>
                        <th class="text-right">Pending</th>
                        <th class="text-right">In Progress</th>
                        <th class="text-right">Completed</th>
                        <th class="text-right">Overdue</th>
                        <th class="text-right">Spec Unconfirmed</th>
                        <th class="text-right">Dev Hours (Plan / Actual)</th>
                        <th class="text-right">Labor Saved (Hrs)</th>
                        <th class="text-right">Total Saving (KBath)</th>
                        <th class="text-right">Investment (KBath)</th>
                        <th class="text-right">Net Benefit (KBath)</th>
                    </tr>
                </thead>
                <tbody id="summary-dept-tbody">
                    <tr>
                        <td colspan="15" class="text-center py-6 text-base-content/60">No summary data available.</td>
                    </tr>
                </tbody>
                <tfoot class="bg-base-200/70 font-bold" id="summary-dept-tfoot"></tfoot>
            </table>
        </div>
    </div>
</div>
