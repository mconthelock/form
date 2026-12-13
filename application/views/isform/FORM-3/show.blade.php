@extends('layouts/webflowTemplate')

@section('contents')
    <main class="webform-theme webform-view flex flex-col gap-4 pb-8 text-base" id="form-data">
        @include('layouts/form-header')
        @include('layouts/form-header-info')

        {{-- Section 01: Reference from FORM-1 & Developer Info --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/FORM-3/create/reference-form1')
        </section>

        {{-- Section 02: Programmer Work Schedule (Read-Only) --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/FORM-3/create/schedule-table', ['view' => true])
        </section>

        {{-- Remark (Read-Only) --}}
        <section class="bg-gray-200 border border-gray-300">
            <header class="flex items-center gap-3 px-4 py-3 border-b border-gray-300">
                <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">03</span>
                <div>
                    <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Remark</h2>
                    <div class="text-sm text-gray-500">หมายเหตุเพิ่มเติม</div>
                </div>
            </header>
            <div class="bg-white p-5">
                <div id="f3-remark-view"
                    class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-12 text-base text-gray-800 whitespace-pre-wrap">-</div>
            </div>
        </section>

        {{-- Form Action Bar & Approval Flow --}}
        @include('layouts/form-action')
        <div id="form-flow-wrap" class="hidden">
            @include('layouts/form-flow')
        </div>
    </main>
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/form3View.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
