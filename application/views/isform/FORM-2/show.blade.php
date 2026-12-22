@extends('layouts/webflowTemplate')

@section('contents')
    <main class="webform-theme webform-view flex flex-col gap-4 pb-8 text-base" id="form-data">
        @include('layouts/form-header')
        @include('layouts/form-header-info')

        {{-- Section 01: Reference FORM-1 & Assigned Developers --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/FORM-2/create/reference-form1')
        </section>

        {{-- Section 02: Structured Specification Details (Read-Only) --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/FORM-2/create/spec-details', ['view' => true])
        </section>

        {{-- Section 03: Attachments & Readiness Checklist (Read-Only) --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/FORM-2/create/attachments-checklist', ['view' => true])
        </section>

        {{-- Section 04: Dual Sign-Off Gate (User + IS Technical) & Linked FORM-3 --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/FORM-2/show/signoff-panel')
        </section>

        {{-- Form Action --}}
        @include('layouts/form-action')

        {{-- Form Flow --}}
        <div id="form-flow-wrap" class="hidden">
            @include('layouts/form-flow')
        </div>
    </main>
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/form2View.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
