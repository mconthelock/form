<header class="flex items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
    <div class="flex items-center gap-3">
        <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">02</span>
        <div>
            <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Special Permissions (User Overrides)</h2>
            <div class="text-sm text-gray-500">เลือกสิทธิ์พิเศษเพิ่มเติมเฉพาะบุคคล (ไม่บังคับ — อ้างอิงสิทธิ์จาก Tab 3 ใน IT Admin Permission)</div>
        </div>
    </div>
    <span id="special-perm-count" class="badge badge-sm badge-primary font-mono">0 รายการ</span>
</header>
<div class="bg-white p-5 flex flex-col gap-5">
    {{-- Add Special Permission Row --}}
    <div class="border border-gray-300 bg-gray-50 p-4 flex flex-col gap-4">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
            <div class="lg:col-span-5">
                <label for="sp-perm-key" class="block font-mono text-sm font-bold uppercase text-gray-700 mb-1">
                    Permission Key / สิทธิ์พิเศษ
                </label>
                <select id="sp-perm-key" class="select w-full text-sm">
                    <option value="">-- เลือกสิทธิ์พิเศษที่ต้องการ --</option>
                </select>
            </div>
            <div class="lg:col-span-2">
                <label for="sp-effect" class="block font-mono text-sm font-bold uppercase text-gray-700 mb-1">
                    Effect
                </label>
                <select id="sp-effect" class="select w-full text-sm font-mono">
                    <option value="ALLOW">ALLOW (เพิ่มสิทธิ์)</option>
                    <option value="DENY">DENY (ระงับสิทธิ์)</option>
                </select>
            </div>
            <div class="lg:col-span-2" id="sp-scope-wrap">
                <label for="sp-scope" class="block font-mono text-sm font-bold uppercase text-gray-700 mb-1">
                    Data Scope
                </label>
                <select id="sp-scope" class="select w-full text-sm font-mono">
                    <option value="OWN">OWN</option>
                    <option value="DEPT" selected>DEPT</option>
                    <option value="DIV">DIV</option>
                    <option value="ALL">ALL</option>
                </select>
            </div>
            <div class="lg:col-span-3">
                <button type="button" id="btn-add-special-perm" class="btn btn-primary w-full gap-1.5 text-sm">
                    <i class="fi fi-rr-plus text-sm"></i>
                    <span>เพิ่มสิทธิ์พิเศษ</span>
                </button>
            </div>
        </div>
        <div>
            <label for="sp-remark" class="block font-mono text-sm font-bold uppercase text-gray-700 mb-1">
                Remark / หมายเหตุสิทธิ์พิเศษ
            </label>
            <input type="text" id="sp-remark" class="input w-full text-sm" maxlength="500"
                placeholder="เช่น ขอสิทธิ์สร้าง PR แทนแผนก R&D หรือขอสิทธิ์อนุมัติเอกสารเพิ่มเติม" />
        </div>
    </div>

    {{-- Selected Special Permissions Table --}}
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
                    <th class="w-24 text-center">Action</th>
                </tr>
            </thead>
            <tbody id="special-perm-tbody">
                <tr>
                    <td colspan="7" class="text-center py-6 text-gray-400">
                        ยังไม่ได้เลือกสิทธิ์พิเศษเพิ่มเติม (ใช้สิทธิ์ตามกลุ่มมาตรฐานที่เลือก)
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</div>
