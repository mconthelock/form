@extends('layouts/webflowTemplate')

@section('contents')
    <main class="webform-theme webform-view flex flex-col gap-4 pb-8 text-base" id="form-data">
        @include('layouts/form-header')
        @include('layouts/form-header-info')

        {{-- Section 01: Group Registration Summary --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/IS-PUR/show/group-summary')
        </section>

        {{-- Section 02: Special Permissions (Tab 3 User Overrides) --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/IS-PUR/show/special-permissions')
        </section>

        {{-- Section 03: IT Admin Provisioning & Notification Result --}}
        <section id="provision-result-section" class="hidden bg-gray-200 border border-gray-300">
            @include('isform/IS-PUR/show/provision-result')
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
    <script src="{{ $_ENV['APP_JS'] }}/isPurView.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
