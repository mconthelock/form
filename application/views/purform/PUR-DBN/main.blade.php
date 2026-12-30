@extends('layouts/webflowTemplate')

@section('contents')
<div class="webform-theme max-w-6xl mx-auto p-6 space-y-6">
    <input type="hidden" id="wf-nfrmno" value="{{ $formKey['NFRMNO'] ?? 29 }}">
    <input type="hidden" id="wf-vorgno" value="{{ $formKey['VORGNO'] ?? '090601' }}">
    <input type="hidden" id="wf-cyear" value="{{ $formKey['CYEAR'] ?? '26' }}">
    <input type="hidden" id="wf-cyear2" value="{{ $formKey['CYEAR2'] ?? '' }}">
    <input type="hidden" id="wf-nrunno" value="{{ $formKey['NRUNNO'] ?? '' }}">
    <input type="hidden" id="wf-empno" value="{{ $empno ?? '' }}">

    <input type="hidden" id="purdbn-init-claim-slip-id" value="{{ $claimSlipId ?? '' }}">
    <input type="hidden" id="purdbn-init-scl-no" value="{{ $sclNo ?? '' }}">
    <input type="hidden" id="purdbn-init-main-csid" value="{{ $mainCsId ?? '' }}">
    <input type="hidden" id="purdbn-init-id" value="{{ $debitNoteId ?? '' }}">
    <input type="hidden" id="purdbn-id" value="">

    @include('purform/PUR-DBN/main/header')
    @include('purform/PUR-DBN/main/claim-reference')
    @include('purform/PUR-DBN/main/items-table')
    @include('purform/PUR-DBN/main/attachments-acc')
    @include('purform/PUR-DBN/main/actions-flow')
</div>
@endsection

@section('scripts')
<script src="{{ $_ENV['APP_JS'] }}/purDbn.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
