<header class="flex items-center gap-3 px-4 py-3 border-b border-gray-300">
    <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">01</span>
    <div>
        <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Request Information</h2>
        <div class="text-sm text-gray-500">ประเภทคำขอ ความเร่งด่วน และรายละเอียดอาการเสียหรือปัญหา</div>
    </div>
</header>
<div class="bg-white p-5 flex flex-col gap-5">
    <fieldset class="fieldset">
        <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
            Request Type / ประเภทคำขอ <span class="text-red-500">*</span>
        </legend>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            <label
                class="flex items-start gap-3 p-3.5 border border-gray-300 bg-gray-50 cursor-pointer hover:border-primary transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <input type="radio" name="req_type" class="radio radio-primary req-type mt-0.5" value="1" checked />
                <div>
                    <div class="font-semibold text-gray-800">แจ้งซ่อม Hardware</div>
                    <div class="text-sm text-gray-500">เครื่องคอมพิวเตอร์, จอภาพ, เครื่องพิมพ์, อุปกรณ์ต่อพ่วงเสีย</div>
                </div>
            </label>
            <label
                class="flex items-start gap-3 p-3.5 border border-gray-300 bg-gray-50 cursor-pointer hover:border-primary transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <input type="radio" name="req_type" class="radio radio-primary req-type mt-0.5" value="2" />
                <div>
                    <div class="font-semibold text-gray-800">แจ้งปัญหาการใช้งาน Software</div>
                    <div class="text-sm text-gray-500">โปรแกรมค้าง, Error, ใช้งานไม่ได้, ปัญหา OS/Office</div>
                </div>
            </label>
            <label
                class="flex items-start gap-3 p-3.5 border border-gray-300 bg-gray-50 cursor-pointer hover:border-primary transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <input type="radio" name="req_type" class="radio radio-primary req-type mt-0.5" value="3" />
                <div>
                    <div class="font-semibold text-gray-800">ขอติดตั้ง Software เพิ่มเติม</div>
                    <div class="text-sm text-gray-500">ขอติดตั้งโปรแกรมใหม่หรืออัปเดตเวอร์ชันเพิ่มเติม</div>
                </div>
            </label>
        </div>
    </fieldset>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Urgency / ระดับความเร่งด่วน <span class="text-red-500">*</span>
            </legend>
            <ul class="flex flex-wrap gap-6 pt-2">
                <li class="flex items-center gap-2.5 text-base">
                    <input type="radio" name="priority" class="radio radio-primary req-priority" value="1" checked />
                    <span>ปกติ (Normal)</span>
                </li>
                <li class="flex items-center gap-2.5 text-base">
                    <input type="radio" name="priority" class="radio radio-warning req-priority" value="2" />
                    <span>ด่วน (High)</span>
                </li>
                <li class="flex items-center gap-2.5 text-base">
                    <input type="radio" name="priority" class="radio radio-error req-priority" value="3" />
                    <span>ด่วนมาก (Urgent)</span>
                </li>
            </ul>
        </fieldset>

        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Expected Completion Date / วันที่ต้องการให้แล้วเสร็จ
            </legend>
            <input type="text" class="input w-full text-base" id="expected-date" name="expected_date"
                placeholder="เลือกวันที่ต้องการให้แล้วเสร็จ (YYYY-MM-DD)" data-map="EXPECTED_DATE" />
        </fieldset>
    </div>

    <fieldset class="fieldset">
        <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
            Subject / หัวข้อเรื่อง <span class="text-red-500">*</span>
        </legend>
        <input type="text" class="input w-full text-base req-field" id="req-title" name="title" maxlength="200"
            placeholder="ระบุหัวข้อสั้นๆ เช่น เครื่องเปิดไม่ติด, Excel เปิดไฟล์ไม่ได้, ขอติดตั้ง AutoCAD"
            data-map="TITLE" />
    </fieldset>

    <fieldset class="fieldset">
        <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
            Problem / Request Detail / รายละเอียดอาการหรือปัญหา <span class="text-red-500">*</span>
        </legend>
        <textarea class="textarea w-full h-40 text-base req-field" id="req-detail" name="detail" maxlength="2000"
            placeholder="อธิบายอาการเสีย, ข้อความ Error ที่พบ หรือรายละเอียดสิ่งที่ต้องการให้ทีม Support ดำเนินการ"
            data-map="DETAIL"></textarea>
        <div class="flex items-center justify-end mt-1">
            <div class="label text-sm justify-end p-0 text-gray-500 font-mono">
                <span id="detail-count">0</span>/2000
            </div>
        </div>
    </fieldset>

    <fieldset class="fieldset">
        <div class="flex items-center justify-between mb-1">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700 p-0">
                Attachments / เอกสารหรือรูปภาพประกอบ
            </legend>
            <button class="btn btn-sm btn-outline btn-primary gap-1" id="add-file" type="button">
                <i class="fi fi-rr-plus-small text-base"></i>
                <span>Add File</span>
            </button>
        </div>
        <p class="text-sm text-gray-500 mb-2">แนบรูปหน้าจอ Error, รูปอุปกรณ์ที่ชำรุด หรือเอกสารประกอบอื่นๆ</p>
        <div class="flex flex-col gap-2 items-center file-input-wrap">
            <input type="file" class="file-input w-full attachments border-gray-300 text-sm" name="attachments[]" />
        </div>
        <div class="bg-gray-50 border border-gray-300 px-3 py-2.5 min-h-12 text-base text-gray-800 hidden mt-2"
            id="attachment-list">
            <ul class="flex flex-col gap-1.5">
                <li class="text-sm text-gray-400">ไม่มีเอกสารแนบ</li>
            </ul>
        </div>
    </fieldset>
</div>
