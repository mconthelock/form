<div class="card bg-base-100 border border-base-300">
    <div class="px-4 py-3 bg-primary text-white flex items-center justify-between">
        <h2 class="text-base font-bold uppercase tracking-wide">
            Defective Line Items (Reject Qty &le; Received Qty)
        </h2>
        <span id="qcscl-total-reject-badge" class="badge badge-sm badge-warning font-mono font-bold">
            Selected: 0 lines
        </span>
    </div>
    <div class="overflow-x-auto">
        <table class="table table-sm w-full">
            <thead>
                <tr class="bg-base-200 text-sm text-primary">
                    <th class="w-10 text-center">Sel</th>
                    <th class="w-16">Line</th>
                    <th>Part / Description</th>
                    <th class="text-right w-28">Received</th>
                    <th class="text-right w-32">Reject Qty</th>
                    <th class="w-48">Type of Trouble</th>
                    <th class="w-40">Model</th>
                    <th class="w-52">Defect Detail</th>
                </tr>
            </thead>
            <tbody id="qcscl-items-tbody" class="text-sm">
                <tr>
                    <td colspan="8" class="text-center py-6 opacity-60">
                        Enter a PO Number above and click "Load PO &amp; Receiving" to select defective items.
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</div>
