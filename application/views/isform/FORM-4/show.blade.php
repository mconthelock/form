@extends('layouts/webflowTemplate')

@section('contents')
    <main class="webform-theme flex flex-col gap-4 pb-8 text-base" id="form-data">
        @include('layouts/form-header')
        @include('layouts/form-header-info')

        {{-- Section 01: Reference FORM-1 / IS-DEV Project --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/FORM-4/show/reference-project')
        </section>

        {{-- Section 02: Project Cost (Dev Hours x Labor Cost + Investment) vs Estimated Benefit --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/FORM-4/show/project-cost-summary')
        </section>

        {{-- Section 03: Post-Implementation Actual Benefit Evaluation --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/FORM-4/show/actual-benefit')
        </section>

        {{-- Form Flow --}}
        <div id="form-flow-wrap" class="hidden">
            @include('layouts/form-flow')
        </div>
    </main>
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/form4View.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
