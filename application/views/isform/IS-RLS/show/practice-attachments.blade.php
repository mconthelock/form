<header class="flex items-center gap-3 px-4 py-3 border-b border-gray-300">
    <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">03</span>
    <div>
        <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Release Practice &amp; Attachments</h2>
        <div class="text-sm text-gray-500">ขั้นตอนก่อนและหลังการปล่อยระบบ รวมถึงเอกสาร Deploy / Rollback</div>
    </div>
</header>
<div class="bg-white p-5 flex flex-col gap-5">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">Before Release (การเตรียมระบบ / Backup)</label>
            <div id="rls-before-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2.5 min-h-28 text-base text-gray-800 whitespace-pre-wrap">-</div>
        </div>
        <div class="flex flex-col gap-1">
            <label class="font-mono text-sm font-bold uppercase text-gray-700">After Release (การตรวจสอบ / Smoke Test)</label>
            <div id="rls-after-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2.5 min-h-28 text-base text-gray-800 whitespace-pre-wrap">-</div>
        </div>
    </div>

    <div class="flex flex-col gap-1">
        <label class="font-mono text-sm font-bold uppercase text-gray-700">Attachments (Deploy Guide / Evidence / Rollback)</label>
        <div id="rls-attachments-view" class="bg-gray-50 border border-gray-300 p-3 min-h-14">
            <span class="text-sm text-gray-400">ไม่มีเอกสารแนบ</span>
        </div>
    </div>
</div>
