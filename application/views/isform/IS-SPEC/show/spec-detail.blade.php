<header class="flex items-center gap-3 px-4 py-3 border-b border-gray-300">
    <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">02</span>
    <div>
        <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Specification &amp; Program Detail</h2>
        <div class="text-sm text-gray-500">รายละเอียดโปรแกรม โมดูล และเวอร์ชันของเอกสาร Spec</div>
    </div>
</header>
<div class="bg-white p-5 flex flex-col gap-5">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Spec / Job Title</label>
            <div id="spec-title-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base font-medium text-gray-800">
                <div class="skeleton h-5 w-72"></div>
            </div>
        </div>
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Development Type</label>
            <div id="spec-dev-type-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800">
                <div class="skeleton h-5 w-48"></div>
            </div>
        </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Div. Owner</label>
            <div id="spec-div-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base font-mono text-gray-800">-</div>
        </div>
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Program Name</label>
            <div id="spec-program-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800">-</div>
        </div>
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Module</label>
            <div id="spec-module-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800">-</div>
        </div>
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Module Revision</label>
            <div id="spec-rev-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base font-mono text-gray-800">-</div>
        </div>
    </div>

    <div class="flex flex-col gap-1">
        <label class="font-mono text-sm font-bold uppercase text-gray-700">Revision Message</label>
        <div id="spec-rev-message-view"
            class="bg-gray-50 border border-gray-300 px-3 py-2.5 min-h-20 text-base text-gray-800 whitespace-pre-wrap">-</div>
    </div>

    <div class="flex flex-col gap-1">
        <label class="font-mono text-sm font-bold uppercase text-gray-700">Remark</label>
        <div id="spec-remark-view"
            class="bg-gray-50 border border-gray-300 px-3 py-2.5 min-h-14 text-base text-gray-800 whitespace-pre-wrap">-</div>
    </div>
</div>
