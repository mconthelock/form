@extends('layouts/webflowTemplate')

@section('contents')
    <main class="webform-theme webform-view flex flex-col gap-4 pb-8 text-base" id="form-data">
        @include('layouts/form-header')
        @include('layouts/form-header-info')
    </main>
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/devFormView.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
