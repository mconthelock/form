@extends('layouts/webflowTemplate')

@section('contents')
    <form action="#" id="form-is-mo">
        <input type="text" class="hidden" id="MODE" value="{{ $mode ?? 1 }}" />
        <input type="text" class="hidden" id="STATUS" value="1" data-map="STATUS" />

        <main class="webform-theme flex flex-col gap-4 pb-8 text-base">
            @include('layouts/form-header')
            @include('layouts/form-header-info')

            {{-- Section 01: Request Information --}}
            <section class="bg-gray-200 border border-gray-300">
                @include('isform/IS-MO/create/request-info')
            </section>

            {{-- Section 02: Computer & Installation Location --}}
            <section class="bg-gray-200 border border-gray-300">
                @include('isform/IS-MO/create/asset-location')
            </section>

            {{-- Section 03: Software Installation Details (shown when REQ_TYPE = 3) --}}
            <section id="software-install-section" class="hidden bg-gray-200 border border-gray-300">
                @include('isform/IS-MO/create/software-install')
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
    <script src="{{ $_ENV['APP_JS'] }}/isMo.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
