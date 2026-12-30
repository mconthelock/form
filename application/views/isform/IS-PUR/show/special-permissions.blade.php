<header class="flex items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
    <div class="flex items-center gap-3">
        <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">02</span>
        <div>
            <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Special Permissions (User Overrides)</h2>
            <div class="text-sm text-gray-500">รายการสิทธิ์พิเศษเพิ่มเติมเฉพาะบุคคล (Tab 3 ใน IT Admin Permission)</div>
        </div>
    </div>
    <span id="view-special-perm-count" class="badge badge-sm badge-primary font-mono">0 รายการ</span>
</header>
<div class="bg-white p-5 flex flex-col gap-4">
    {{-- Notice shown only to CEXTDATA = 01 approver --}}
    <div id="cext01-provision-notice" class="hidden border border-primary/40 bg-primary/5 px-4 py-3 text-sm text-gray-800">
        <div class="flex items-start gap-2.5">
            <i class="fi fi-rr-shield-check text-primary text-lg mt-0.5"></i>
            <div>
                <div class="font-bold text-primary">สิทธิ์อนุมัติและกำหนดสิทธิ์อัตโนมัติ (Step CEXTDATA = 01)</div>
                <div class="text-gray-700 mt-0.5">
                    เมื่อกด <strong>Approve</strong> ระบบจะทำการเพิ่มหรืออัปเดตกลุ่มและสิทธิ์พิเศษใน <strong>IT Admin (Procurement)</strong> ให้อัตโนมัติ พร้อมส่งอีเมลแจ้งเตือนผู้ใช้งาน
                </div>
            </div>
        </div>
    </div>

    {{-- Optional Add Special Permission bar for CEXTDATA = 01 Approver --}}
    <div id="view-sp-editor" class="hidden border border-gray-300 bg-gray-50 p-4 flex flex-col gap-3">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
            <div class="lg:col-span-5">
                <label for="view-sp-perm-key" class="block font-mono text-sm font-bold uppercase text-gray-700 mb-1">
                    เพิ่ม/แก้ไขสิทธิ์พิเศษ (Permission Key)
                </label>
                <select id="view-sp-perm-key" class="select w-full text-sm">
                    <option value="">-- เลือกสิทธิ์พิเศษ --</option>
                </select>
            </div>
            <div class="lg:col-span-2">
                <label for="view-sp-effect" class="block font-mono text-sm font-bold uppercase text-gray-700 mb-1">
                    Effect
                </label>
                <select id="view-sp-effect" class="select w-full text-sm font-mono">
                    <option value="ALLOW">ALLOW</option>
                    <option value="DENY">DENY</option>
                </select>
            </div>
            <div class="lg:col-span-2" id="view-sp-scope-wrap">
                <label for="view-sp-scope" class="block font-mono text-sm font-bold uppercase text-gray-700 mb-1">
                    Data Scope
                </label>
                <select id="view-sp-scope" class="select w-full text-sm font-mono">
                    <option value="OWN">OWN</option>
                    <option value="DEPT" selected>DEPT</option>
                    <option value="DIV">DIV</option>
                    <option value="ALL">ALL</option>
                </select>
            </div>
            <div class="lg:col-span-3">
                <button type="button" id="btn-view-add-perm" class="btn btn-primary w-full gap-1.5 text-sm">
                    <i class="fi fi-rr-plus text-sm"></i>
                    <span>เพิ่มสิทธิ์พิเศษ</span>
                </button>
            </div>
        </div>
        <div>
            <input type="text" id="view-sp-remark" class="input w-full text-sm" maxlength="500"
                placeholder="หมายเหตุ (Remark)" />
        </div>
    </div>

    <div class="overflow-x-auto border border-gray-300">
        <table class="table w-full text-sm">
            <thead>
                <tr class="bg-gray-100 border-b border-gray-300 text-gray-700 font-mono uppercase">
                    <th class="w-12 text-center">#</th>
                    <th>Permission Key</th>
                    <th>Module / Description</th>
                    <th class="w-28 text-center">Effect</th>
                    <th class="w-28 text-center">Scope</th>
                    <th>Remark</th>
                    <th id="view-sp-action-col" class="hidden w-24 text-center">Action</th>
                </tr>
            </thead>
            <tbody id="view-special-perm-tbody">
                <tr>
                    <td colspan="7" class="text-center py-6 text-gray-400">
                        ไม่มีรายการสิทธิ์พิเศษเพิ่มเติม
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</div>
