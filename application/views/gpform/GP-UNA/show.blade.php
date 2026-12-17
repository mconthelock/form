@extends('layouts/webflowTemplate')

@section('contents')
    <main class="webform-theme webform-view flex flex-col gap-4 pb-8 text-base" id="form-data">
        @include('layouts/form-header')
        @include('layouts/form-header-info')

        {{-- Report Period Header & Draft Update Data Action --}}
        @include('gpform/GP-UNA/show/report-header')

        {{-- Report Sections 1 - 5 (from Sheet "Reports") --}}
        @include('gpform/GP-UNA/show/report-tables')

        {{-- Excel Attachments (Detail Sheets per CATGROUP) --}}
        @include('gpform/GP-UNA/show/attachments')

        @include('layouts/form-action')
        @include('layouts/form-flow')
    </main>
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/gpUNAShow.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
