<header
    class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 bg-base-100 p-5 md:p-6 shadow-sm border border-base-300 border-t-4 border-t-primary">
    <div class="space-y-2 max-w-4xl">
        <div class="flex flex-wrap items-center gap-2">
            <span class="badge badge-primary font-mono text-xs uppercase tracking-wider font-bold">
                IS-DEV &amp; IS-FORM1
            </span>
            <span class="badge badge-outline font-mono text-xs font-bold uppercase" id="scope-badge">
                Loading scope...
            </span>
        </div>
        <h1 class="text-2xl md:text-3xl font-bold tracking-tight text-primary">
            Program Development Request Overview Report
        </h1>
        <p class="text-sm wf-mute leading-relaxed" id="scope-description">
            ภาพรวมคำขอพัฒนาและปรับปรุงโปรแกรมจากระบบ IS-DEV และ FORM-1 แยกตามสิทธิ์การเข้าถึงของหน่วยงาน
        </p>
    </div>

    <div class="flex flex-wrap items-center gap-2 shrink-0">
        <button type="button" id="btn-export-excel" class="btn btn-sm btn-success text-white gap-2" disabled>
            <i class="fi fi-rr-file-excel text-base"></i>
            <span>Export Excel</span>
        </button>
        <a class="btn btn-sm btn-outline btn-primary gap-1.5" href="{{ base_url('webform/report') }}">
            <i class="fi fi-br-arrow-small-left text-base"></i>
            <span>Report Center</span>
        </a>
    </div>
</header>
