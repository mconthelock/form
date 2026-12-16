<section class="bg-gray-200 border border-gray-300">
    <header class="flex items-center justify-between gap-2 px-4 py-3 border-b border-gray-300">
        <div class="flex items-center gap-2.5">
            <div class="bg-blue-900 text-white h-8 w-8 flex items-center justify-center">
                <i class="fi fi-rr-shopping-cart text-lg"></i>
            </div>
            <div>
                <h2 class="font-bold text-base text-gray-800 flex items-center gap-2">
                    <span>ตะกร้ายูนิฟอร์ม</span>
                    <span id="unf-cart-count" class="badge badge-primary font-mono">0</span>
                </h2>
                <p class="text-xs text-gray-500">Shopping Cart</p>
            </div>
        </div>
        <button type="button" id="unf-cart-clear" class="btn btn-sm btn-ghost text-error hidden">
            <i class="fi fi-rr-trash"></i>
            <span>ล้างตะกร้า</span>
        </button>
    </header>

    <div class="bg-white p-4 flex flex-col gap-3">
        <div id="unf-cart-items" class="flex flex-col gap-3 max-h-[520px] overflow-y-auto pr-1">
            <div
                class="flex flex-col items-center justify-center py-10 text-gray-400 border border-dashed border-gray-300 rounded-lg">
                <i class="fi fi-rr-shopping-cart text-4xl mb-2"></i>
                <p class="text-sm font-semibold text-gray-500">ยังไม่มีรายการในตะกร้า</p>
                <p class="text-xs text-gray-400">กรุณาเลือกขนาดยูนิฟอร์มจากรายการด้านซ้าย</p>
            </div>
        </div>

        <div id="unf-cart-summary" class="hidden border-t border-gray-200 pt-3 space-y-2 text-sm">
            <div class="flex items-center justify-between text-gray-700">
                <span>จำนวนรายการ</span>
                <span class="font-mono font-bold"><span id="unf-summary-lines">0</span> รายการ</span>
            </div>
            <div class="flex items-center justify-between text-gray-700">
                <span>จำนวนรวมทั้งหมด</span>
                <span class="font-mono font-bold text-blue-900"><span id="unf-summary-qty">0</span> ชิ้น</span>
            </div>

            <div id="unf-price-summary" class="hidden pt-2 border-t border-dashed border-gray-300 space-y-1.5">
                <div class="flex items-center justify-between text-gray-600">
                    <span>ยอดรวมค่าชุด</span>
                    <span class="font-mono"><span id="unf-summary-subtotal">0.00</span> บาท</span>
                </div>
                <div class="flex items-center justify-between text-gray-600">
                    <span>ภาษีมูลค่าเพิ่ม (7%)</span>
                    <span class="font-mono"><span id="unf-summary-vat">0.00</span> บาท</span>
                </div>
                <div
                    class="flex items-center justify-between text-base font-bold text-blue-900 pt-1 border-t border-gray-200">
                    <span>ยอดรวมสุทธิ</span>
                    <span class="font-mono"><span id="unf-summary-grand">0.00</span> บาท</span>
                </div>
            </div>

            <div id="unf-salary-agree-wrap" class="hidden pt-2">
                <label
                    class="flex items-start gap-2.5 p-3 rounded-lg bg-amber-50 border border-amber-300 cursor-pointer">
                    <input type="checkbox" id="unf-agree-salary" class="checkbox checkbox-sm checkbox-primary mt-0.5" />
                    <span class="text-sm text-gray-700 leading-snug">
                        ข้าพเจ้ายินยอมให้บริษัท มิตซูบิชิ เอลเลเวเตอร์ เอเซีย จำกัด
                        หักค่าชุดเครื่องแบบพนักงานจากเงินเดือน/ค่าจ้าง ตามยอดรวมสุทธิข้างต้น <span
                            class="text-error">*</span>
                    </span>
                </label>
            </div>
        </div>
    </div>
</section>
