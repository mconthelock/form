@extends('layouts/template')

@section('contents')
    <main class="webform-theme w-full flex flex-col gap-4 pb-12 text-base" id="isdev-report-page">
        <input type="hidden" id="REPORT_EMPNO" value="{{ $EMPNO ?? '' }}">

        @include('isform/IS-DEV/report/header')
        @include('isform/IS-DEV/report/kpi')
        @include('isform/IS-DEV/report/filter')

        {{-- View Mode Tabs: Request List vs Department Summary --}}
        <section class="bg-base-100 border border-base-300 shadow-sm overflow-hidden">
            <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-base-200 bg-base-100">
                <div role="tablist" class="tabs tabs-box bg-base-200/70 p-1" id="report-tabs">
                    <button type="button" role="tab" class="tab tab-active text-sm font-semibold gap-2"
                        data-tab="list" id="tab-btn-list">
                        <i class="fi fi-rr-list text-sm"></i>
                        <span>Request List</span>
                        <span class="badge badge-sm badge-primary font-mono" id="tab-count-list">0</span>
                    </button>
                    <button type="button" role="tab" class="tab text-sm font-semibold gap-2"
                        data-tab="summary" id="tab-btn-summary">
                        <i class="fi fi-rr-chart-histogram text-sm"></i>
                        <span>Department &amp; ROI Summary</span>
                        <span class="badge badge-sm badge-outline font-mono" id="tab-count-summary">0</span>
                    </button>
                </div>

                <div class="flex items-center gap-2 text-sm text-base-content/70" id="report-last-updated">
                    <i class="fi fi-rr-info text-sm"></i>
                    <span>Reference Status: <strong>ISDEV_STATUS</strong></span>
                </div>
            </div>

            <div id="tab-panel-list">
                @include('isform/IS-DEV/report/table')
            </div>

            <div id="tab-panel-summary" class="hidden">
                @include('isform/IS-DEV/report/summary')
            </div>
        </section>

        @include('isform/IS-DEV/report/detail-modal')
    </main>
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/devFormReport.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
