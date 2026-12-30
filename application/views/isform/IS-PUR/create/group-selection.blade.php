<header class="flex items-center gap-3 px-4 py-3 border-b border-gray-300">
    <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">01</span>
    <div>
        <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Procurement System Registration</h2>
        <div class="text-sm text-gray-500">เลือกประเภทคำขอ กลุ่มผู้ใช้งานที่ต้องการลงทะเบียน และเหตุผลประกอบ</div>
    </div>
</header>
<div class="bg-white p-5 flex flex-col gap-5">
    {{-- Current Procurement Access Status Banner --}}
    <div id="current-access-banner" class="hidden border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-700">
        <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
                <i class="fi fi-rr-info text-primary text-base"></i>
                <span class="font-semibold" id="current-access-title">สถานะสิทธิ์ปัจจุบันในระบบ Procurement:</span>
                <span id="current-access-summary" class="text-gray-800">-</span>
            </div>
            <span id="current-access-badge" class="badge badge-sm badge-neutral font-mono">NEW</span>
        </div>
        <div id="current-access-overrides" class="hidden mt-2 pt-2 border-t border-gray-200 text-sm text-gray-600"></div>
    </div>

    {{-- Request Type --}}
    <fieldset class="fieldset">
        <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
            Request Type / ประเภทคำขอ <span class="text-red-500">*</span>
        </legend>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <label
                class="flex items-start gap-3 p-3.5 border border-gray-300 bg-gray-50 cursor-pointer hover:border-primary transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <input type="radio" name="req_type" class="radio radio-primary req-type mt-0.5" value="1" checked />
                <div>
                    <div class="font-semibold text-gray-800">ลงทะเบียนขอใช้งานใหม่ (New Registration)</div>
                    <div class="text-sm text-gray-500">สำหรับผู้ใช้งานที่ยังไม่มีสิทธิ์เข้าใช้งานระบบ Procurement</div>
                </div>
            </label>
            <label
                class="flex items-start gap-3 p-3.5 border border-gray-300 bg-gray-50 cursor-pointer hover:border-primary transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <input type="radio" name="req_type" class="radio radio-primary req-type mt-0.5" value="2" />
                <div>
                    <div class="font-semibold text-gray-800">ขอเปลี่ยนแปลงกลุ่ม / เพิ่มเติมสิทธิ์พิเศษ (Modify Access)</div>
                    <div class="text-sm text-gray-500">สำหรับผู้ใช้งานเดิมที่ต้องการเปลี่ยนกลุ่ม หรือขอสิทธิ์พิเศษเพิ่มเติม</div>
                </div>
            </label>
        </div>
    </fieldset>

    {{-- Group Selection --}}
    <fieldset class="fieldset">
        <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
            User Group / กลุ่มที่ต้องการลงทะเบียน <span class="text-red-500">*</span>
        </legend>
        <select id="group-id" name="group_id" class="select w-full text-base" data-map="GROUP_ID">
            <option value="">-- เลือกกลุ่มผู้ใช้งานระบบ Procurement --</option>
        </select>
        <p id="group-remark-hint" class="hidden text-sm text-gray-500 mt-1"></p>
    </fieldset>

    {{-- Group Included Permissions Preview --}}
    <div id="group-perms-preview" class="hidden border border-gray-300 bg-gray-50">
        <div class="px-4 py-2.5 bg-gray-100 border-b border-gray-300 flex items-center justify-between gap-2">
            <span class="font-mono text-sm font-bold uppercase text-gray-700">
                สิทธิ์มาตรฐานที่ได้รับจากกลุ่มที่เลือก (Group Permissions)
            </span>
            <span id="group-perms-count" class="badge badge-sm badge-neutral font-mono">0</span>
        </div>
        <div class="p-3.5 flex flex-wrap gap-2" id="group-perms-list"></div>
    </div>

    {{-- Reason --}}
    <fieldset class="fieldset">
        <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
            Reason / เหตุผลในการขอใช้งานหรือขอสิทธิ์เพิ่มเติม <span class="text-red-500">*</span>
        </legend>
        <textarea class="textarea w-full h-28 text-base" id="req-reason" name="reason" maxlength="1000"
            placeholder="ระบุหน้าที่ความรับผิดชอบหรือเหตุผลความจำเป็นในการใช้งานระบบ Procurement"
            data-map="REASON"></textarea>
        <div class="flex items-center justify-end mt-1">
            <div class="label text-sm justify-end p-0 text-gray-500 font-mono">
                <span id="reason-count">0</span>/1000
            </div>
        </div>
    </fieldset>
</div>
