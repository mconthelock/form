<div class="border-t border-base-200 pt-5 flex flex-col gap-4" id="report-schedule-section">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
            <i class="fi fi-rr-calendar-clock text-primary text-base"></i>
            <h3 class="text-base font-bold text-primary uppercase tracking-wide">
                Time Schedule (Plan vs Actual)
            </h3>
        </div>

        {{-- Legend --}}
        <div class="flex flex-wrap items-center gap-4 text-xs text-base-content/75">
            <span class="inline-flex items-center gap-1.5">
                <span class="inline-block w-3.5 h-2.5 rounded-sm bg-primary/75"></span>
                <span>Plan</span>
            </span>
            <span class="inline-flex items-center gap-1.5">
                <span class="inline-block w-3.5 h-2.5 rounded-sm bg-success"></span>
                <span>Actual (On-Track / Done)</span>
            </span>
            <span class="inline-flex items-center gap-1.5">
                <span class="inline-block w-3.5 h-2.5 rounded-sm bg-error"></span>
                <span>Actual (Overdue)</span>
            </span>
            <span class="inline-flex items-center gap-1.5">
                <span class="inline-block w-0.5 h-3.5 bg-error"></span>
                <span>Today</span>
            </span>
        </div>
    </div>

    {{-- Schedule Health & Hours Summary Strip --}}
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="bg-base-200/40 border border-base-300 px-4 py-3">
            <div class="text-xs font-semibold text-base-content/70 uppercase">Dev Hours (Plan / Actual)</div>
            <div class="mt-1 text-lg font-bold font-mono text-base-content" id="schedule-hours-summary">
                0.0 / 0.0 Hrs
            </div>
            <div class="text-xs text-base-content/60 font-mono" id="schedule-hours-ratio">Utilization: -</div>
        </div>
        <div class="bg-base-200/40 border border-base-300 px-4 py-3">
            <div class="text-xs font-semibold text-base-content/70 uppercase">On-Track / Scheduled</div>
            <div class="mt-1 text-lg font-bold font-mono text-info" id="schedule-ontrack-count">0</div>
            <div class="text-xs text-base-content/60">อยู่ในกำหนดแผน</div>
        </div>
        <div class="bg-base-200/40 border border-base-300 px-4 py-3">
            <div class="text-xs font-semibold text-base-content/70 uppercase">Overdue / Delayed</div>
            <div class="mt-1 text-lg font-bold font-mono text-error" id="schedule-overdue-count">0</div>
            <div class="text-xs text-base-content/60">เกินกำหนด Dev End Plan</div>
        </div>
        <div class="bg-base-200/40 border border-base-300 px-4 py-3">
            <div class="text-xs font-semibold text-base-content/70 uppercase">Schedule Window</div>
            <div class="mt-1 text-base font-bold font-mono text-base-content" id="schedule-window-range">-</div>
            <div class="text-xs text-base-content/60" id="schedule-unscheduled-note">Unscheduled: 0</div>
        </div>
    </div>

    {{-- Timeline Table --}}
    <div class="overflow-x-auto border border-base-300 max-h-[540px] overflow-y-auto">
        <table class="table table-sm w-full text-sm border-collapse" id="schedule-timeline-table">
            <thead class="bg-base-200 text-base-content sticky top-0 z-10">
                <tr>
                    <th class="min-w-[230px]">Request / System</th>
                    <th class="min-w-[140px]">Department / Dev</th>
                    <th class="min-w-[175px]">Plan / Actual Dates</th>
                    <th class="min-w-[340px]" id="schedule-scale-header">Timeline</th>
                    <th class="text-center w-[90px]">Action</th>
                </tr>
            </thead>
            <tbody id="schedule-timeline-tbody">
                <tr>
                    <td colspan="5" class="text-center py-6 text-base-content/60">
                        ไม่มีข้อมูลแผนเวลาตามเงื่อนไขที่เลือก
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</div>
