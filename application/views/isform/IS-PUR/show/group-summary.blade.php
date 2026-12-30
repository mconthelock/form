<header class="flex items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
    <div class="flex items-center gap-3">
        <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">01</span>
        <div>
            <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Procurement System Registration</h2>
            <div class="text-sm text-gray-500">รายละเอียดกลุ่มผู้ใช้งานที่ขอลงทะเบียนและเหตุผลประกอบ</div>
        </div>
    </div>
    <span id="view-req-type-badge" class="badge badge-sm badge-info font-mono">-</span>
</header>
<div class="bg-white p-5 flex flex-col gap-5">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="border border-gray-300 bg-gray-50 px-4 py-3">
            <div class="font-mono text-xs font-bold uppercase text-gray-500 mb-1">Target Employee / ผู้ใช้งานที่ขอสิทธิ์</div>
            <div class="text-base font-semibold text-gray-800" id="view-target-user">-</div>
        </div>
        <div class="border border-gray-300 bg-gray-50 px-4 py-3">
            <div class="font-mono text-xs font-bold uppercase text-gray-500 mb-1">Current Group / กลุ่มเดิมในระบบ</div>
            <div class="text-base text-gray-800" id="view-current-group">-</div>
        </div>
    </div>

    {{-- Read-only Group Display --}}
    <div id="view-group-readonly" class="border border-gray-300 bg-gray-50 px-4 py-3">
        <div class="font-mono text-xs font-bold uppercase text-gray-500 mb-1">Requested Group / กลุ่มที่ขอลงทะเบียน</div>
        <div class="text-base font-bold text-gray-900" id="view-requested-group">-</div>
    </div>

    {{-- Editable Group Selector for CEXTDATA = 01 Approver --}}
    <div id="view-group-edit-wrap" class="hidden border border-primary/40 bg-primary/5 p-4 flex flex-col gap-2">
        <div class="flex items-center justify-between gap-2">
            <label for="approve-group-id" class="font-mono text-sm font-bold uppercase text-primary">
                กลุ่มที่จะกำหนดให้ผู้ใช้งาน (IT Admin สามารถปรับแก้ก่อนอนุมัติได้)
            </label>
            <span class="badge badge-sm badge-primary font-mono">CEXTDATA 01</span>
        </div>
        <select id="approve-group-id" class="select w-full text-base"></select>
    </div>

    {{-- Group Included Permissions Preview --}}
    <div id="view-group-perms-preview" class="hidden border border-gray-300 bg-gray-50">
        <div class="px-4 py-2.5 bg-gray-100 border-b border-gray-300 flex items-center justify-between gap-2">
            <span class="font-mono text-sm font-bold uppercase text-gray-700">
                สิทธิ์มาตรฐานของกลุ่ม (Group Permissions)
            </span>
            <span id="view-group-perms-count" class="badge badge-sm badge-neutral font-mono">0</span>
        </div>
        <div class="p-3.5 flex flex-wrap gap-2" id="view-group-perms-list"></div>
    </div>

    <div class="border border-gray-300 bg-gray-50 px-4 py-3">
        <div class="font-mono text-xs font-bold uppercase text-gray-500 mb-1">Reason / เหตุผลในการขอใช้งาน</div>
        <div class="text-base text-gray-800 whitespace-pre-line" id="view-reason">-</div>
    </div>
</div>
