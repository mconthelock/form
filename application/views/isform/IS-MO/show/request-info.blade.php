<header class="flex items-center gap-3 px-4 py-3 border-b border-gray-300">
    <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">01</span>
    <div>
        <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Request Information</h2>
        <div class="text-sm text-gray-500">ประเภทคำขอ ความเร่งด่วน และรายละเอียดอาการเสียหรือปัญหา</div>
    </div>
</header>
<div class="bg-white p-5 flex flex-col gap-5">
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Request Type / ประเภทคำขอ
            </legend>
            <div class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800 flex items-center"
                id="view-req-type">-</div>
        </fieldset>

        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Urgency / ระดับความเร่งด่วน
            </legend>
            <div class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800 flex items-center"
                id="view-priority">-</div>
        </fieldset>

        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Expected Completion Date / วันที่ต้องการให้แล้วเสร็จ
            </legend>
            <div class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800 flex items-center"
                id="view-expected-date">-</div>
        </fieldset>
    </div>

    <fieldset class="fieldset">
        <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
            Subject / หัวข้อเรื่อง
        </legend>
        <div class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-10 text-base text-gray-800 font-medium"
            id="view-title">-</div>
    </fieldset>

    <fieldset class="fieldset">
        <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
            Problem / Request Detail / รายละเอียดอาการหรือปัญหา
        </legend>
        <div class="bg-gray-50 border border-gray-300 px-3 py-2.5 min-h-24 text-base text-gray-800 whitespace-pre-line"
            id="view-detail">-</div>
    </fieldset>

    <fieldset class="fieldset">
        <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
            Attachments / เอกสารหรือรูปภาพประกอบ
        </legend>
        <div class="bg-gray-50 border border-gray-300 px-3 py-2.5 min-h-12 text-base text-gray-800"
            id="attachment-list">
            <ul class="flex flex-col gap-1.5">
                <li class="text-sm text-gray-400">ไม่มีเอกสารแนบ</li>
            </ul>
        </div>
    </fieldset>
</div>
