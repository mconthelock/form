<header class="flex items-center gap-3 px-4 py-3 border-b border-gray-300">
    <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">03</span>
    <div>
        <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Software Installation Details</h2>
        <div class="text-sm text-gray-500">รายละเอียดโปรแกรมที่ต้องการขอติดตั้งเพิ่มเติม</div>
    </div>
</header>
<div class="bg-white p-5 flex flex-col gap-5">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Software Name / ชื่อ Software <span class="text-red-500">*</span>
            </legend>
            <input type="text" class="input w-full text-base req-sw" id="sw-name" name="sw_name" maxlength="200"
                placeholder="เช่น Adobe Acrobat, AutoCAD, VS Code, Power BI Desktop" data-map="SW_NAME" />
        </fieldset>

        <fieldset class="fieldset">
            <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
                Version / เวอร์ชัน
            </legend>
            <input type="text" class="input w-full text-base" id="sw-version" name="sw_version" maxlength="100"
                placeholder="เช่น 2024, Latest หรือระบุเวอร์ชันที่ต้องการ" data-map="SW_VERSION" />
        </fieldset>
    </div>

    <fieldset class="fieldset">
        <legend class="fieldset-legend font-mono text-sm font-bold uppercase text-gray-700">
            Justification / เหตุผลและความจำเป็นในการขอติดตั้ง <span class="text-red-500">*</span>
        </legend>
        <textarea class="textarea w-full h-32 text-base req-sw" id="sw-reason" name="sw_reason" maxlength="1000"
            placeholder="ระบุเหตุผลในการใช้งาน เช่น ใช้เปิดแบบ Drawing จากลูกค้า, ใช้พัฒนาระบบภายในแผนก"
            data-map="SW_REASON"></textarea>
    </fieldset>
</div>
