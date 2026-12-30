@extends('layouts/webflowTemplate')

@section('contents')
<div class="webform-theme max-w-6xl mx-auto p-6 space-y-6">
    <input type="hidden" id="wf-nfrmno" value="{{ $formKey['NFRMNO'] ?? 28 }}">
    <input type="hidden" id="wf-vorgno" value="{{ $formKey['VORGNO'] ?? '000401' }}">
    <input type="hidden" id="wf-cyear" value="{{ $formKey['CYEAR'] ?? '26' }}">
    <input type="hidden" id="wf-cyear2" value="{{ $formKey['CYEAR2'] ?? '' }}">
    <input type="hidden" id="wf-nrunno" value="{{ $formKey['NRUNNO'] ?? '' }}">
    <input type="hidden" id="wf-empno" value="{{ $empno ?? '' }}">
    <input type="hidden" id="qcscl-init-ord-id" value="{{ $ordId ?? '' }}">
    <input type="hidden" id="qcscl-init-po-no" value="{{ $poNo ?? '' }}">
    <input type="hidden" id="qcscl-init-claim-id" value="{{ $claimId ?? '' }}">
    <input type="hidden" id="qcscl-claim-id" value="">

    @include('qaform/QC-SCL/main/header')
    @include('qaform/QC-SCL/main/po-lookup')
    @include('qaform/QC-SCL/main/items-table')
    @include('qaform/QC-SCL/main/attachments-vendor')
    @include('qaform/QC-SCL/main/actions-flow')
</div>
@endsection

@section('scripts')
<script src="{{ $_ENV['APP_JS'] }}/qcScl.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
