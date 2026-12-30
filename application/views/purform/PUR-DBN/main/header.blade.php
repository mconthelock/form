<div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-base-300 pb-4">
    <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
            <span class="badge badge-primary font-mono font-bold">PUR-DBN</span>
            <span id="purdbn-status-badge"></span>
            <span id="purdbn-scl-badge" class="hidden"></span>
        </div>
        <h1 class="text-2xl font-bold text-primary">
            Purchase Debit Note: <span id="purdbn-doc-no" class="font-mono">New Debit Note</span>
        </h1>
        <p class="text-sm opacity-75 font-mono mt-0.5">
            Form #{{ $formKey['NFRMNO'] }}-{{ $formKey['VORGNO'] }}-{{ $formKey['CYEAR'] }}-{{ $formKey['CYEAR2'] }}-{{ $formKey['NRUNNO'] ?: 'NEW' }}
        </p>
    </div>
    <div id="purdbn-alert-box" class="hidden"></div>
</div>
