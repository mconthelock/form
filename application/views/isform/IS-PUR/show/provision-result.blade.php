<header class="flex items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
    <div class="flex items-center gap-3">
        <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">03</span>
        <div>
            <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">IT Admin Provisioning Result</h2>
            <div class="text-sm text-gray-500">ผลการเพิ่ม/แก้ไขสิทธิ์ในระบบ IT Admin และการส่งอีเมลแจ้งเตือนผู้ใช้งาน</div>
        </div>
    </div>
    <span id="view-provision-badge" class="badge badge-sm badge-success font-mono">PROVISIONED</span>
</header>
<div class="bg-white p-5">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="border border-gray-300 bg-gray-50 px-4 py-3">
            <div class="font-mono text-xs font-bold uppercase text-gray-500 mb-1">Action / การดำเนินการ</div>
            <div class="text-base font-bold text-gray-800" id="view-provision-action">-</div>
        </div>
        <div class="border border-gray-300 bg-gray-50 px-4 py-3">
            <div class="font-mono text-xs font-bold uppercase text-gray-500 mb-1">Approved By / ผู้อนุมัติ</div>
            <div class="text-base text-gray-800" id="view-provisioned-by">-</div>
        </div>
        <div class="border border-gray-300 bg-gray-50 px-4 py-3">
            <div class="font-mono text-xs font-bold uppercase text-gray-500 mb-1">Provisioned At / วันเวลาดำเนินการ</div>
            <div class="text-base font-mono text-gray-800" id="view-provisioned-at">-</div>
        </div>
        <div class="border border-gray-300 bg-gray-50 px-4 py-3">
            <div class="font-mono text-xs font-bold uppercase text-gray-500 mb-1">Email Notification / แจ้งเตือนอีเมล</div>
            <div class="text-base text-gray-800" id="view-mail-status">-</div>
        </div>
    </div>
</div>
