<dialog id="unf-size-modal" class="modal">
    <div class="modal-box max-w-2xl">
        <div class="flex items-center justify-between pb-3 border-b border-gray-200">
            <div>
                <h3 class="font-bold text-lg text-gray-800" id="unf-size-modal-title">ตารางขนาดยูนิฟอร์ม</h3>
                <p class="text-xs text-gray-500">Uniform Size Guide</p>
            </div>
            <form method="dialog">
                <button class="btn btn-sm btn-circle btn-ghost">✕</button>
            </form>
        </div>

        <div class="overflow-x-auto mt-4">
            <table class="table table-sm w-full border border-gray-200">
                <thead>
                    <tr class="bg-blue-900 text-white text-sm">
                        <th class="text-center">ขนาด (Size)</th>
                        <th class="text-center">รอบอก / เอว (Width)</th>
                        <th class="text-center">ความยาว (Height)</th>
                        <th class="text-right">ราคา (บาท)</th>
                    </tr>
                </thead>
                <tbody id="unf-size-modal-tbody" class="text-sm"></tbody>
            </table>
        </div>

        <div class="modal-action">
            <form method="dialog">
                <button class="btn btn-sm btn-primary">ปิดหน้าต่าง</button>
            </form>
        </div>
    </div>
    <form method="dialog" class="modal-backdrop">
        <button>close</button>
    </form>
</dialog>
