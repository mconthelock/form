<header class="flex items-center gap-3 px-4 py-3 border-b border-gray-300">
    <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">02</span>
    <div>
        <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Release Information &amp; Effort</h2>
        <div class="text-sm text-gray-500">รายละเอียดการปล่อยระบบ ผู้พัฒนา ผู้ปล่อยระบบ และระยะเวลาดำเนินการจริง</div>
    </div>
</header>
<div class="bg-white p-5 flex flex-col gap-5">
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div class="flex flex-col gap-1 lg:col-span-2">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Release Title</label>
            <div id="rls-title-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base font-medium text-gray-800">
                <div class="skeleton h-5 w-72"></div>
            </div>
        </div>
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Release Type</label>
            <div id="rls-type-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800">-</div>
        </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Developer</label>
            <div id="rls-developer-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800">
                <div class="skeleton h-5 w-48"></div>
            </div>
        </div>
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Releaser</label>
            <div id="rls-releaser-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800">
                <div class="skeleton h-5 w-48"></div>
            </div>
        </div>
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Release Date</label>
            <div id="rls-date-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base font-mono text-gray-800">-</div>
        </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Actual Start Date</label>
            <div id="rls-start-date-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base font-mono text-gray-800">-</div>
        </div>
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Actual Finish Date</label>
            <div id="rls-finish-date-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base font-mono text-gray-800">-</div>
        </div>
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Dev. Hours</label>
            <div id="rls-dev-hours-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base font-mono text-gray-800">-</div>
        </div>
    </div>

    <div class="flex flex-col gap-1">
        <label class="font-mono text-sm font-bold uppercase text-gray-700">Release Notes</label>
        <div id="rls-notes-view"
            class="bg-gray-50 border border-gray-300 px-3 py-2.5 min-h-20 text-base text-gray-800 whitespace-pre-wrap">-</div>
    </div>

    <div class="flex flex-col gap-1">
        <label class="font-mono text-sm font-bold uppercase text-gray-700">Remarks</label>
        <div id="rls-remark-view"
            class="bg-gray-50 border border-gray-300 px-3 py-2.5 min-h-14 text-base text-gray-800 whitespace-pre-wrap">-</div>
    </div>
</div>
