<section class="bg-gray-200 border border-gray-300">
    <header class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
        <div class="flex items-center gap-3">
            <div class="bg-blue-900 text-white h-8 w-8 flex items-center justify-center">
                <i class="fi fi-rr-shirt-long-sleeve text-lg"></i>
            </div>
            <div>
                <h2 class="font-bold text-base text-gray-800">รายละเอียดการขอเบิกชุดพนักงาน / Uniform Requisition Detail</h2>
                <p class="text-xs text-gray-500">สรุปประเภทสวัสดิการและรายการยูนิฟอร์มที่ขอเบิก</p>
            </div>
        </div>
        <span id="unf-show-type-badge" class="badge badge-primary font-semibold text-sm px-3 py-3">Loading...</span>
    </header>

    <div class="bg-white p-4 space-y-4">
        <div id="unf-show-meta" class="grid grid-cols-1 md:grid-cols-3 gap-3 hidden">
            <div id="unf-show-job-box" class="hidden p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <div class="text-xs text-gray-500">ตำแหน่ง / งานที่ย้ายไป (New Position / Job)</div>
                <div class="text-sm font-semibold text-gray-800 mt-0.5" id="unf-show-job">-</div>
            </div>
            <div id="unf-show-address-box" class="hidden p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <div class="text-xs text-gray-500">สถานที่จัดส่ง / หมายเหตุเพิ่มเติม</div>
                <div class="text-sm font-semibold text-gray-800 mt-0.5" id="unf-show-address">-</div>
            </div>
            <div id="unf-show-salary-box" class="hidden p-3 bg-amber-50 border border-amber-300 rounded-lg">
                <div class="text-xs text-amber-800">การยินยอมหักค่าชุดจากเงินเดือน</div>
                <div class="text-sm font-semibold text-amber-900 mt-0.5" id="unf-show-salary">-</div>
            </div>
        </div>

        <div class="overflow-x-auto border border-gray-300">
            <table class="table w-full text-sm">
                <thead>
                    <tr class="bg-blue-900 text-white">
                        <th class="w-12 text-center">#</th>
                        <th>รายการยูนิฟอร์ม</th>
                        <th class="text-center w-28">ขนาดที่ขอ</th>
                        <th class="text-center w-32 unf-col-old hidden">ขนาดเดิม</th>
                        <th class="text-center w-24">จำนวน</th>
                        <th class="text-right w-32 unf-col-price hidden">ราคา/หน่วย</th>
                        <th class="text-right w-36 unf-col-price hidden">รวม (บาท)</th>
                    </tr>
                </thead>
                <tbody id="unf-show-tbody">
                    <tr>
                        <td colspan="7" class="text-center py-10 text-gray-400">
                            <span class="loading loading-spinner loading-md text-primary"></span>
                            <span class="ml-2 font-medium text-gray-600">กำลังโหลดรายละเอียดคำขอ...</span>
                        </td>
                    </tr>
                </tbody>
                <tfoot id="unf-show-tfoot" class="hidden bg-gray-100 font-bold text-sm"></tfoot>
            </table>
        </div>
    </div>
</section>
