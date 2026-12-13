<section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3" id="report-kpi-cards">
    <button type="button" data-kpi-filter="all"
        class="kpi-card text-left bg-base-100 border border-base-300 border-l-4 border-l-primary p-4 shadow-sm hover:shadow transition cursor-pointer">
        <div class="flex items-center justify-between text-sm font-semibold text-base-content/70">
            <span>Total Requests</span>
            <i class="fi fi-rr-apps text-primary text-lg"></i>
        </div>
        <div class="mt-2 text-2xl font-bold font-mono text-primary" id="kpi-total">0</div>
        <div class="mt-1 text-xs text-base-content/60 font-mono" id="kpi-source-split">
            FORM-1: 0 &nbsp;|&nbsp; IS-DEV: 0
        </div>
    </button>

    <button type="button" data-kpi-filter="pending"
        class="kpi-card text-left bg-base-100 border border-base-300 border-l-4 border-l-warning p-4 shadow-sm hover:shadow transition cursor-pointer">
        <div class="flex items-center justify-between text-sm font-semibold text-base-content/70">
            <span>Waiting / Pending</span>
            <i class="fi fi-rr-hourglass-end text-warning text-lg"></i>
        </div>
        <div class="mt-2 text-2xl font-bold font-mono text-warning" id="kpi-pending">0</div>
        <div class="mt-1 text-xs text-base-content/60">รอดำเนินการ / รออนุมัติ</div>
    </button>

    <button type="button" data-kpi-filter="inProgress"
        class="kpi-card text-left bg-base-100 border border-base-300 border-l-4 border-l-info p-4 shadow-sm hover:shadow transition cursor-pointer">
        <div class="flex items-center justify-between text-sm font-semibold text-base-content/70">
            <span>In Progress</span>
            <i class="fi fi-rr-settings-sliders text-info text-lg"></i>
        </div>
        <div class="mt-2 text-2xl font-bold font-mono text-info" id="kpi-in-progress">0</div>
        <div class="mt-1 text-xs text-base-content/60">กำลังพัฒนา / ทดสอบ</div>
    </button>

    <button type="button" data-kpi-filter="completed"
        class="kpi-card text-left bg-base-100 border border-base-300 border-l-4 border-l-success p-4 shadow-sm hover:shadow transition cursor-pointer">
        <div class="flex items-center justify-between text-sm font-semibold text-base-content/70">
            <span>Completed</span>
            <i class="fi fi-rr-check-circle text-success text-lg"></i>
        </div>
        <div class="mt-2 text-2xl font-bold font-mono text-success" id="kpi-completed">0</div>
        <div class="mt-1 text-xs text-base-content/60">พัฒนาเสร็จสิ้น</div>
    </button>

    <button type="button" data-kpi-filter="overdue"
        class="kpi-card text-left bg-base-100 border border-base-300 border-l-4 border-l-error p-4 shadow-sm hover:shadow transition cursor-pointer">
        <div class="flex items-center justify-between text-sm font-semibold text-base-content/70">
            <span>Overdue / Delayed</span>
            <i class="fi fi-rr-alarm-exclamation text-error text-lg"></i>
        </div>
        <div class="mt-2 text-2xl font-bold font-mono text-error" id="kpi-overdue">0</div>
        <div class="mt-1 text-xs text-base-content/60">เกินกำหนดแผน (Dev End Plan)</div>
    </button>

    <button type="button" data-kpi-filter="specUnconfirmed"
        class="kpi-card text-left bg-base-100 border border-base-300 border-l-4 border-l-secondary p-4 shadow-sm hover:shadow transition cursor-pointer">
        <div class="flex items-center justify-between text-sm font-semibold text-base-content/70">
            <span>Spec Unconfirmed</span>
            <i class="fi fi-rr-document-signed text-secondary text-lg"></i>
        </div>
        <div class="mt-2 text-2xl font-bold font-mono text-secondary" id="kpi-spec-unconfirmed">0</div>
        <div class="mt-1 text-xs text-base-content/60 font-mono" id="kpi-spec-overdue-split">
            Form 2 ยังไม่ Confirm &nbsp;|&nbsp; Overdue: 0
        </div>
    </button>
</section>
