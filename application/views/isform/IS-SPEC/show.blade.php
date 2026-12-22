@extends('layouts/webflowTemplate')

@section('contents')
    <main class="webform-theme webform-view flex flex-col gap-4 pb-8 text-base" id="form-data">
        @include('layouts/form-header')
        @include('layouts/form-header-info')

        <div id="gate-load-error" class="hidden alert alert-error">
            <i class="fi fi-rr-exclamation"></i>
            <span class="gate-load-error-msg"></span>
        </div>

        <div id="spec-draft-alert" class="hidden alert alert-info">
            <i class="fi fi-rr-info"></i>
            <span>เอกสารฉบับนี้ยังอยู่ในสถานะ Draft ยังไม่ถูกส่งเข้าสู่ขั้นตอนการอนุมัติ</span>
        </div>

        {{-- Section 01: Reference FORM-1 & Developer Context --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/IS-SPEC/show/reference')
        </section>

        {{-- Section 02: Specification & Program Detail --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/IS-SPEC/show/spec-detail')
        </section>

        {{-- Section 03: Attachments --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/IS-SPEC/show/attachments')
        </section>

        {{-- Form Action Bar & Approval Flow --}}
        @include('layouts/form-action')
        <div id="form-flow-wrap" class="hidden">
            @include('layouts/form-flow')
        </div>
    </main>
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/specFormView.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
