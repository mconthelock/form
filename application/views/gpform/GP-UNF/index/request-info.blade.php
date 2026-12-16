<section class="bg-gray-200 border border-gray-300">
    <header class="flex items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
        <div class="flex items-center gap-3">
            <div class="bg-blue-900 text-white h-8 w-8 flex items-center justify-center">
                <i class="fi fi-rr-badge-check text-lg"></i>
            </div>
            <div>
                <h2 class="font-bold text-base text-gray-800">ขอรับสวัสดิการ / Request Type <span class="text-error">*</span></h2>
                <p class="text-xs text-gray-500">เลือกประเภทการขอเบิกชุดพนักงานที่ต้องการ</p>
            </div>
        </div>
        <span id="unf-selected-type-badge" class="badge badge-primary badge-outline hidden font-semibold"></span>
    </header>

    <div class="bg-white p-4 space-y-4">
        <div id="unf-type-list" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            @for ($i = 0; $i < 4; $i++)
                <div class="skeleton h-20 w-full rounded-lg"></div>
            @endfor
        </div>
        <input type="hidden" id="unf-request-type" name="REQUEST_TYPE" value="" />

        <div id="unf-extra-fields" class="hidden grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-gray-200">
            <div id="unf-job-wrap" class="hidden flex flex-col gap-1.5">
                <label for="unf-job" class="text-sm font-semibold text-gray-700">
                    ตำแหน่ง / งานที่ย้ายไป (New Position / Job) <span class="text-error">*</span>
                </label>
                <input type="text" id="unf-job" name="JOB"
                    class="input input-bordered input-sm w-full bg-white"
                    placeholder="ระบุตำแหน่งหรืองานใหม่ที่ย้ายไป..." />
            </div>

            <div id="unf-address-wrap" class="hidden flex flex-col gap-1.5">
                <label for="unf-address" class="text-sm font-semibold text-gray-700">
                    สถานที่จัดส่ง / หมายเหตุเพิ่มเติม (Delivery / Note)
                </label>
                <input type="text" id="unf-address" name="ADDRESS"
                    class="input input-bordered input-sm w-full bg-white"
                    placeholder="ระบุสถานที่รับชุดหรือรายละเอียดเพิ่มเติม (ถ้ามี)..." />
            </div>
        </div>
    </div>
</section>
