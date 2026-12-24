@extends('layouts/webflowTemplate')

@section('contents')
    <main class="webform-theme webform-view flex flex-col gap-4 pb-8 text-base" id="form-data">
        <input type="hidden" id="req-roi-years" value="1" />
        @include('layouts/form-header')
        @include('layouts/form-header-info')

        {{-- Section 01: Request Detail --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/IS-DEV/show/request-detail')
        </section>

        {{-- Section 02: Expected Outcome --}}
        <section class="bg-gray-200 border border-gray-300 form-roi">
            @include('isform/IS-DEV/show/expected-outcome')
        </section>

        {{-- Section 03: Efficiency Gains --}}
        <section class="bg-gray-200 border border-gray-300 form-roi">
            @include('isform/IS-DEV/create/efficiency-gains', ['view' => true])
        </section>

        {{-- Section 04: Investment in Equipment --}}
        <section class="bg-gray-200 border border-gray-300 form-roi">
            @include('isform/IS-DEV/create/investment', ['view' => true])
        </section>

        {{-- Change Step Approver (CEXTDATA = 03 -> edit CEXTDATA = 01) --}}
        <section id="step01-approver-section" class="hidden print:hidden bg-gray-200 border border-gray-300">
            @include('isform/IS-DEV/show/sem-approver')
        </section>

        {{-- IS-Developer Assignment & Schedule (CEXTDATA = 01) --}}
        <section id="step01-developer-section" class="hidden print:hidden bg-gray-200 border border-gray-300">
            @include('isform/IS-DEV/show/developer')
        </section>

        {{-- ROI Summary --}}
        @include('isform/IS-DEV/roi')

        {{-- Developer Approval Restriction Notice --}}
        <div id="developer-approve-notice" role="alert"
            class="hidden print:hidden flex items-center gap-3 px-4 py-3 bg-amber-50 border border-amber-300 text-amber-800 text-sm">
            <i class="fi fi-rr-info text-lg shrink-0"></i>
            <span>ผู้รับผิดชอบ (Developer) ไม่สามารถอนุมัติแบบฟอร์มจากหน้านี้ได้ กรุณาไปปิดงานที่ระบบ <strong>ITAdmin</strong> เท่านั้น</span>
        </div>

        {{-- Form Action Bar (View / Print Only) --}}
        @include('layouts/form-action')
        @include('layouts/form-flow')
    </main>
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/{{ $viewScript ?? 'devFormView' }}.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
