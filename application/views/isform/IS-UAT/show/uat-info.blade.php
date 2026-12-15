<header class="flex items-center gap-3 px-4 py-3 border-b border-gray-300">
    <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">02</span>
    <div>
        <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">UAT Information &amp; Testers</h2>
        <div class="text-sm text-gray-500">ขอบเขตการทดสอบ สภาพแวดล้อม ช่วงเวลา และรายชื่อผู้ทดสอบ (Requester / User Testers)</div>
    </div>
</header>
<div class="bg-white p-5 flex flex-col gap-5">
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div class="flex flex-col gap-1 lg:col-span-2">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">UAT Title / Scope</label>
            <div id="uat-title-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base font-medium text-gray-800">
                <div class="skeleton h-5 w-72"></div>
            </div>
        </div>
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">UAT Period</label>
            <div id="uat-period-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base font-mono text-gray-800">-</div>
        </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Test Environment / URL</label>
            <div id="uat-env-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800 break-all">-</div>
        </div>
        <div class="flex flex-col gap-1">
            <div class="flex items-center justify-between gap-2">
                <label class="font-mono text-sm font-bold uppercase text-gray-700">Requester / User Testers</label>
                <span id="uat-tester-count-badge" class="badge badge-sm badge-ghost font-mono">0 Testers</span>
            </div>
            <div id="uat-testers-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800">-</div>
        </div>
    </div>

    <div id="uat-extra-details" class="grid grid-cols-1 lg:grid-cols-2 gap-4 hidden">
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Objective &amp; Test Scope</label>
            <div id="uat-objective-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-16 text-base text-gray-800 whitespace-pre-wrap">-</div>
        </div>
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Prerequisite / Test Account</label>
            <div id="uat-prerequisite-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-16 text-base text-gray-800 whitespace-pre-wrap">-</div>
        </div>
    </div>

    <div class="flex flex-col gap-1">
        <label class="font-mono text-sm font-bold uppercase text-gray-700">Remark</label>
        <div id="uat-remark-view"
            class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-12 text-base text-gray-800 whitespace-pre-wrap">-</div>
    </div>

    <div class="flex flex-col gap-1">
        <label class="font-mono text-sm font-bold uppercase text-gray-700">Attachments (UAT Guide / Test Template / Evidence)</label>
        <div id="uat-attachments-view" class="bg-gray-50 border border-gray-300 p-3 min-h-14">
            <span class="text-sm text-gray-400">ไม่มีเอกสารแนบ</span>
        </div>
    </div>
</div>
