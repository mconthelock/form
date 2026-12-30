@extends('layouts/webflowTemplate')

@section('contents')
<div class="webform-theme max-w-6xl mx-auto p-6 space-y-6">
    <input type="hidden" id="wf-nfrmno" value="{{ $formKey['NFRMNO'] ?? 28 }}">
    <input type="hidden" id="wf-vorgno" value="{{ $formKey['VORGNO'] ?? '000401' }}">
    <input type="hidden" id="wf-cyear" value="{{ $formKey['CYEAR'] ?? '26' }}">
    <input type="hidden" id="wf-cyear2" value="{{ $formKey['CYEAR2'] ?? '' }}">
    <input type="hidden" id="wf-nrunno" value="{{ $formKey['NRUNNO'] ?? '' }}">
    <input type="hidden" id="wf-empno" value="{{ $empno ?? '' }}">
    <input type="hidden" id="qascl-init-ord-id" value="{{ $ordId ?? '' }}">
    <input type="hidden" id="qascl-init-po-no" value="{{ $poNo ?? '' }}">
    <input type="hidden" id="qascl-init-claim-id" value="{{ $claimId ?? '' }}">
    <input type="hidden" id="qascl-init-mode" value="{{ $mode ?? '' }}">
    <input type="hidden" id="qascl-claim-id" value="">
    <input type="hidden" id="qascl-claim-mode" value="PO">

    @include('qaform/QA-SCL/main/header')
    @include('qaform/QA-SCL/main/po-lookup')
    @include('qaform/QA-SCL/main/items-table')
    @include('qaform/QA-SCL/main/attachments-vendor')
    @include('qaform/QA-SCL/main/actions-flow')
</div>
@endsection

@section('scripts')
<script src="{{ $_ENV['APP_JS'] }}/qaScl.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
