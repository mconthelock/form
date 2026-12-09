{{-- Top Header & 3-Page Route Navigation --}}
<header class="bg-white border border-slate-200 rounded-xl shadow-xs px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
    <div class="flex items-center gap-3">
        <div class="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs shrink-0">
            <i class="icofont-law-document text-2xl"></i>
        </div>
        <div>
            <h1 class="text-2xl font-bold text-slate-900 leading-tight">Contract Control System</h1>
            <p class="text-sm text-slate-500">ระบบบริหารจัดการสัญญา — MITSUBISHI ELEVATOR ASIA</p>
        </div>
    </div>

    <nav class="flex flex-wrap items-center gap-2" aria-label="Contract Pages">
        <a href="{{ site_url('app/contract') }}"
            class="cnt-route-link btn btn-md text-sm font-semibold gap-2 {{ ($active_page ?? '') === 'home' ? 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800 pointer-events-none' : 'btn-ghost text-slate-600 hover:bg-slate-100' }}">
            <i class="icofont-home"></i>
            <span>1. Home Screen</span>
        </a>
        <a href="{{ site_url('app/contract/register') }}"
            class="cnt-route-link btn btn-md text-sm font-semibold gap-2 {{ ($active_page ?? '') === 'register' ? 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800 pointer-events-none' : 'btn-ghost text-slate-600 hover:bg-slate-100' }}">
            <i class="icofont-ui-add"></i>
            <span>2. Contract Registration</span>
        </a>
        <a href="{{ site_url('app/contract/record') }}"
            class="cnt-route-link btn btn-md text-sm font-semibold gap-2 {{ ($active_page ?? '') === 'record' ? 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800 pointer-events-none' : 'btn-ghost text-slate-600 hover:bg-slate-100' }}">
            <i class="icofont-listing-box"></i>
            <span>3. Contract Status &amp; Record</span>
        </a>
    </nav>
</header>
