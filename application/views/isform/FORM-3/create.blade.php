@extends('layouts/webflowTemplate')

@section('contents')
    <main class="webform-theme flex flex-col gap-4 pb-8 text-base" id="form-data">
        @include('layouts/form-header')
        @include('layouts/form-header-info')

        {{-- Section 01: Reference from FORM-1 & Developer Info --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/FORM-3/create/reference-form1')
        </section>

        {{-- Section 02: Programmer Work Schedule (Date Range + Hours + Task Detail) --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/FORM-3/create/schedule-table', ['view' => false])
        </section>

        {{-- Section 03: Remark & Draft/Submit Actions --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/FORM-3/create/remark-actions')
        </section>
    </main>
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/form3Edit.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
