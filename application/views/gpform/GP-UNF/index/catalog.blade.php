<section class="bg-gray-200 border border-gray-300">
    <header class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
        <div class="flex items-center gap-3">
            <div class="bg-blue-900 text-white h-8 w-8 flex items-center justify-center">
                <i class="fi fi-rr-shirt-long-sleeve text-lg"></i>
            </div>
            <div>
                <h2 class="font-bold text-base text-gray-800">รายการยูนิฟอร์ม / Uniform Catalog <span class="text-error">*</span></h2>
                <p class="text-xs text-gray-500">เลือกขนาดที่ต้องการเพื่อเพิ่มลงตะกร้าสินค้า</p>
            </div>
        </div>

        <label class="input input-bordered input-sm bg-white flex items-center gap-2 w-full sm:w-64">
            <i class="fi fi-rr-search text-gray-400"></i>
            <input type="text" id="unf-catalog-search" class="grow text-sm" placeholder="ค้นหาชุดพนักงาน..." />
        </label>
    </header>

    <div id="unf-user-right-bar" class="hidden bg-blue-50 px-4 py-2 border-b border-blue-200 flex flex-wrap items-center justify-between gap-2 text-xs text-blue-900">
        <div class="flex items-center gap-2">
            <i class="fi fi-rr-user-check text-sm text-blue-700"></i>
            <span id="unf-user-right-text" class="font-semibold"></span>
        </div>
        <div id="unf-user-right-badges" class="flex flex-wrap gap-1.5"></div>
    </div>

    <div class="bg-gray-100 px-4 py-2.5 border-b border-gray-300 flex flex-wrap gap-2" id="unf-category-tabs">
        <button type="button" class="btn btn-sm btn-primary unf-cat-tab" data-group="ALL">ทั้งหมด</button>
    </div>

    <div class="bg-white p-4">
        <div id="unf-catalog-grid" class="grid grid-cols-1 md:grid-cols-2 gap-4">
            @for ($i = 0; $i < 4; $i++)
                <div class="skeleton h-72 w-full rounded-lg"></div>
            @endfor
        </div>
    </div>
</section>
