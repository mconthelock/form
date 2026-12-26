@extends('layouts/webflowTemplate')

@section('contents')
    <main class="webform-theme webform-view flex flex-col gap-4 pb-8 text-base" id="form-data">
        @include('layouts/form-header')
        @include('layouts/form-header-info')

        {{-- Section 01: Request Information --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/IS-MO/show/request-info')
        </section>

        {{-- Section 02: Computer & Installation Location --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/IS-MO/show/asset-location')
        </section>

        {{-- Section 03: Software Installation Details (shown when REQ_TYPE = 3) --}}
        <section id="software-install-section" class="hidden bg-gray-200 border border-gray-300">
            @include('isform/IS-MO/show/software-install')
        </section>

        {{-- Section 04: Assignment & Work Schedule (Shown only at CEXTDATA = 01, 02) --}}
        <section id="plan-assignment-section" class="hidden bg-gray-200 border border-gray-300">
            @include('isform/IS-MO/show/plan-assignment')
        </section>

        {{-- Section 05: Support Team Operation & Resolution (Shown only at CEXTDATA = 02) --}}
        <section id="support-action-section" class="hidden bg-gray-200 border border-gray-300">
            @include('isform/IS-MO/show/support-action')
        </section>

        {{-- Form Action Bar --}}
        @include('layouts/form-action')

        {{-- Form Flow --}}
        <div id="form-flow-wrap" class="hidden">
            @include('layouts/form-flow')
        </div>
    </main>
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/isMoView.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
