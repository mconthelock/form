<header class="flex items-center gap-3 px-4 py-3 border-b border-gray-300">
    <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">02</span>
    <div>
        <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Computer &amp; Installation Location</h2>
        <div class="text-sm text-gray-500">ระบุชื่อเครื่องและสถานที่ติดตั้งเพื่อให้ทีม Support เข้าดำเนินการได้อย่างถูกต้อง</div>
    </div>
</header>
<div class="bg-white p-5 flex flex-col gap-5">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Computer Name / ชื่อเครื่อง <span class="text-red-500">*</span>
            </legend>
            <select class="select w-full text-base req-field" id="computer-name" name="computer_name"
                data-map="COMPUTER_NAME">
                <option value="">-- เลือกชื่อเครื่อง (Computer Name) --</option>
            </select>
            <input type="hidden" id="computer-uid" name="computer_uid" data-map="COMPUTER_UID" />
            <div class="text-sm text-gray-500 mt-1" id="computer-uid-hint">
                ดึงรายการจากฐานข้อมูลเครื่องคอมพิวเตอร์ (SWRULE) สามารถพิมพ์ค้นหาได้
            </div>
        </fieldset>

        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Internal Phone / เบอร์ติดต่อภายใน
            </legend>
            <input type="text" class="input w-full text-base" id="contact-tel" name="contact_tel" maxlength="50"
                placeholder="เช่น Ext. 1234 หรือเบอร์มือถือสำหรับติดต่อกลับ" data-map="CONTACT_TEL" />
        </fieldset>
    </div>

    <fieldset class="fieldset">
        <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
            Installation Location / สถานที่ติดตั้งเครื่อง <span class="text-red-500">*</span>
        </legend>
        <input type="text" class="input w-full text-base req-field" id="install-location" name="location"
            maxlength="200"
            placeholder="ระบุสถานที่อย่างชัดเจน เช่น อาคาร Office ชั้น 2 แผนกบัญชี โต๊ะริมหน้าต่าง / โรงงาน 1 Line A"
            data-map="LOCATION" />
    </fieldset>
</div>
