@extends('layouts/webflowTemplate')

@section('contents')
    <main class="flex flex-col gap-4">
        @include('layouts/form-header')
        @include('layouts/form-header-info')

        @include('gpform/GP-UNF/show/request-summary')

        @include('layouts/form-action')
        @include('layouts/form-flow')
    </main>
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/gpUNFShow.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
