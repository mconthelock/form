@extends('layouts/webflowTemplate')

@section('contents')
    <form action="#" id="form-is-pur">
        <input type="text" class="hidden" id="MODE" value="{{ $mode ?? 1 }}" />
        <input type="text" class="hidden" id="STATUS" value="1" data-map="STATUS" />

        <main class="webform-theme flex flex-col gap-4 pb-8 text-base">
            @include('layouts/form-header')
            @include('layouts/form-header-info')

            {{-- Section 01: Group Registration --}}
            <section class="bg-gray-200 border border-gray-300">
                @include('isform/IS-PUR/create/group-selection')
            </section>

            {{-- Section 02: Special Permissions (Tab 3 User Overrides) --}}
            <section class="bg-gray-200 border border-gray-300">
                @include('isform/IS-PUR/create/special-permissions')
            </section>

            {{-- Form Action Bar --}}
            @include('layouts/form-action')

            {{-- Form Flow --}}
            <div id="form-flow-wrap" class="hidden">
                @include('layouts/form-flow')
            </div>
        </main>
    </form>
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/isPur.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
