@extends('layouts/webflowTemplate')

@section('contents')
<div class="max-w-5xl mx-auto p-6 space-y-6">
    <input type="hidden" id="wf-nfrmno" value="{{ $formKey['NFRMNO'] ?? '' }}">
    <input type="hidden" id="wf-vorgno" value="{{ $formKey['VORGNO'] ?? '' }}">
    <input type="hidden" id="wf-cyear" value="{{ $formKey['CYEAR'] ?? '' }}">
    <input type="hidden" id="wf-cyear2" value="{{ $formKey['CYEAR2'] ?? '' }}">
    <input type="hidden" id="wf-nrunno" value="{{ $formKey['NRUNNO'] ?? '' }}">
    <input type="hidden" id="wf-empno" value="{{ $empno ?? '' }}">

    {{-- Header --}}
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-base-300 pb-4">
        <div>
            <div class="flex flex-wrap items-center gap-2 mb-1">
                <span class="badge badge-primary font-mono font-bold">PUR-VUSR</span>
                <span id="vusr-action-badge"></span>
                <span id="vusr-status-badge"></span>
            </div>
            <h1 class="text-2xl font-bold text-primary">
                Vendor User Change Approval: <span id="vusr-form-no" class="font-mono">Loading...</span>
            </h1>
            <p class="text-sm opacity-75 font-mono mt-0.5">
                Form #{{ $formKey['NFRMNO'] }}-{{ $formKey['VORGNO'] }}-{{ $formKey['CYEAR'] }}-{{ $formKey['CYEAR2'] }}-{{ $formKey['NRUNNO'] }}
            </p>
        </div>
    </div>

    {{-- Sync Error / Info Alert --}}
    <div id="vusr-alert-box" class="hidden"></div>

    {{-- Request Summary --}}
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 bg-base-200 p-4 border border-base-300 text-sm">
        <div>
            <span class="text-xs uppercase font-bold opacity-70 block">Requester (Emp No)</span>
            <span id="vusr-requester" class="font-mono font-semibold text-primary">-</span>
        </div>
        <div>
            <span class="text-xs uppercase font-bold opacity-70 block">Vendor Code / Name</span>
            <span id="vusr-vendor" class="font-semibold text-primary">-</span>
        </div>
        <div>
            <span class="text-xs uppercase font-bold opacity-70 block">Target Master User ID</span>
            <span id="vusr-target-id" class="font-mono font-semibold text-primary">-</span>
        </div>
        <div class="md:col-span-3">
            <span class="text-xs uppercase font-bold opacity-70 block">Request Remark / Reason</span>
            <span id="vusr-remark" class="text-primary">-</span>
        </div>
    </div>

    {{-- Before vs After Diff Table --}}
    <div class="border border-base-300 bg-base-100">
        <div class="px-4 py-3 bg-primary text-white flex items-center justify-between">
            <h2 class="text-base font-bold uppercase tracking-wide">
                SCM Master User Comparison (Before vs Proposed)
            </h2>
            <span class="text-xs font-mono opacity-80">TARGET: SCM.USERS</span>
        </div>
        <div class="overflow-x-auto">
            <table class="table table-sm w-full">
                <thead>
                    <tr class="bg-base-200 text-xs uppercase text-primary">
                        <th class="w-48">Field</th>
                        <th>Current Value (SCM Master)</th>
                        <th>Proposed Value (After Approval)</th>
                    </tr>
                </thead>
                <tbody id="vusr-diff-tbody" class="text-sm"></tbody>
            </table>
        </div>
    </div>

    {{-- Approver Action Panel --}}
    <div id="vusr-approver-panel" class="hidden bg-base-200 p-4 space-y-3 border border-base-300">
        <h3 class="font-bold text-primary">Approver Decision</h3>
        <textarea id="vusr-approver-remark" class="textarea textarea-bordered w-full bg-base-100 text-sm" rows="2"
            placeholder="Remark (จำเป็นกรณี Reject)"></textarea>
        <div class="flex flex-wrap gap-2 justify-end">
            <button type="button" id="btn-vusr-reject" class="btn btn-sm btn-error btn-outline">Reject</button>
            <button type="button" id="btn-vusr-approve" class="btn btn-sm btn-success text-white">Approve &amp; Sync to SCM</button>
        </div>
    </div>

    {{-- Approval Flow Steps --}}
    <div class="border border-base-300 p-4 bg-base-100">
        <h3 class="font-bold text-primary border-b border-base-200 pb-2 mb-3">
            Approval Flow
        </h3>
        <div id="vusr-flow-list" class="space-y-2 text-sm"></div>
    </div>
</div>
@endsection

@section('scripts')
<script src="{{ $_ENV['APP_JS'] }}/purVusr.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
