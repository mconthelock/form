@extends('layouts/webflowTemplate')

@section('contents')
    <main class="webform-theme webform-view flex flex-col gap-4 pb-8 text-base" id="form-data">
        @include('layouts/form-header')
        @include('layouts/form-header-info')

        <div id="gate-load-error" class="hidden alert alert-error">
            <i class="fi fi-rr-exclamation"></i>
            <span class="gate-load-error-msg"></span>
        </div>

        {{-- Section 01: Project & Spec Reference --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/IS-UAT/show/reference')
        </section>

        {{-- Section 02: UAT General Information & Testers --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/IS-UAT/show/uat-info')
        </section>

        {{-- Section 03: UAT Checksheet Execution & Progress --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/IS-UAT/show/checksheet-execution')
        </section>

        {{-- Form Action Bar & Approval Flow --}}
        @include('layouts/form-action')
        <div id="form-flow-wrap" class="hidden">
            @include('layouts/form-flow')
        </div>
    </main>
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/uatFormView.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
