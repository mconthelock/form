@php
    $isView = !empty($view);
@endphp

<header class="flex items-center gap-3 px-4 py-3 border-b border-gray-300">
    <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">02</span>
    <div>
        <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Finalized Specification Details</h2>
        <div class="text-sm text-gray-500">รายละเอียด Spec ที่สรุปร่วมกันระหว่าง User และ IS เพื่อใช้พัฒนาโปรแกรม</div>
    </div>
</header>
<div class="bg-white p-5 flex flex-col gap-4">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="flex flex-col gap-1">
            <label for="f2-scope-in" class="font-mono text-sm font-bold uppercase text-gray-700">
                In-Scope <span class="text-error">*</span>
            </label>
            <div class="text-xs text-gray-500">ขอบเขตงานที่ตกลงพัฒนาในครั้งนี้</div>
            @if ($isView)
                <div id="f2-scope-in-view"
                    class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-20 text-base text-gray-800 whitespace-pre-wrap">
                    -</div>
            @else
                <textarea id="f2-scope-in" rows="5" class="textarea textarea-bordered w-full bg-white text-base"
                    placeholder="ระบุฟีเจอร์/ขอบเขตงานที่จะพัฒนา ระบบนี้ 'ต้องทำอะไรได้บ้าง' ระบุฟังก์ชันหรือหน้าจอที่ตกลงกันว่าจะพัฒนาในรอบนี้ เช่น&#10;- สร้างหน้าจอสำหรับพนักงานกรอกใบขอเบิกอุปกรณ์ IT&#10;- ระบบส่งอีเมลแจ้งเตือนหัวหน้างานเพื่อกดอนุมัติ (Approve/Reject)&#10;- หน้าจอสำหรับทีม IT บันทึกการจ่ายของและตัดสต็อก&#10;- หน้าจอดูประวัติการขอเบิกของตัวเองได้"></textarea>
            @endif
        </div>
        <div class="flex flex-col gap-1">
            <label for="f2-scope-out" class="font-mono text-sm font-bold uppercase text-gray-700">
                Out-of-Scope
            </label>
            <div class="text-xs text-gray-500">ขอบเขตที่ไม่รวมในเฟสนี้ (ป้องกัน Spec ไหล)</div>
            @if ($isView)
                <div id="f2-scope-out-view"
                    class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-20 text-base text-gray-800 whitespace-pre-wrap">
                    -</div>
            @else
                <textarea id="f2-scope-out" rows="5" class="textarea textarea-bordered w-full bg-white text-base"
                    placeholder="ระบุสิ่งที่ไม่รวมในการพัฒนาครั้งนี้ (ถ้ามี) เช่น&#10;- ยังไม่เชื่อมต่อการตัดงบประมาณกับระบบบัญชี (AS400/Oracle)&#10;- ยังไม่รองรับการใช้งานผ่านแอปมือถือ (ใช้ผ่านเว็บเบราว์เซอร์เท่านั้น)&#10;- ไม่รวมการนำเข้าข้อมูลประวัติการเบิกย้อนหลังก่อนปี 2026"></textarea>
            @endif
        </div>
    </div>

    <div class="flex flex-col gap-1">
        <label for="f2-input-spec" class="font-mono text-sm font-bold uppercase text-gray-700">
            1. Input &amp; Data Source <span class="text-error">*</span>
        </label>
        <div class="text-xs text-gray-500">รายการข้อมูลที่ต้องการบันทึกหรือส่งออกจากระบบ</div>
        @if ($isView)
            <div id="f2-input-spec-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-20 text-base text-gray-800 whitespace-pre-wrap">
                -</div>
        @else
            <textarea id="f2-input-spec" rows="3" class="textarea textarea-bordered w-full bg-white text-base"
                placeholder="ระบุแหล่งฟิลด์ข้อมูลที่ต้องกรอกหรือให้ Show (ดึงจากระบบเดิมที่มีอยู่แล้ว) เช่น ประเภทอุปกรณ์, จำนวน, วันที่ต้องการใช้, เหตุผลการขอเบิก, ไฟล์แนบ"></textarea>
        @endif
    </div>

    <div class="flex flex-col gap-1">
        <label for="f2-process-spec" class="font-mono text-sm font-bold uppercase text-gray-700">
            2. Process / Business Rules / Approval Flow <span class="text-error">*</span>
        </label>
        <div class="text-xs text-gray-500">เงื่อนไขการทำงาน สูตรคำนวณ Validation หรือลำดับการอนุมัติ</div>
        @if ($isView)
            <div id="f2-process-spec-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-20 text-base text-gray-800 whitespace-pre-wrap">
                -</div>
        @else
            <textarea id="f2-process-spec" rows="4" class="textarea textarea-bordered w-full bg-white text-base"
                placeholder="ระบุขั้นตอนการทำงาน เงื่อนไขคำนวณ (ถ้ามี) และ Approve Flow (ถ้ามี)"></textarea>
        @endif
    </div>

    <div class="flex flex-col gap-1">
        <label for="f2-output-spec" class="font-mono text-sm font-bold uppercase text-gray-700">
            3. Output / Screen / Report <span class="text-error">*</span>
        </label>
        <div class="text-xs text-gray-500">หน้าจอแสดงผล ไฟล์ Export (Excel/PDF) หรือการแจ้งเตือน</div>
        @if ($isView)
            <div id="f2-output-spec-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-20 text-base text-gray-800 whitespace-pre-wrap">
                -</div>
        @else
            <textarea id="f2-output-spec" rows="3" class="textarea textarea-bordered w-full bg-white text-base"
                placeholder="ระบุหน้าจอหรือรายงานผลลัพธ์ที่ต้องการ"></textarea>
        @endif
    </div>

    <div class="flex flex-col gap-2">
        <div class="flex flex-col gap-1">
            <label for="f2-permission-spec" class="font-mono text-sm font-bold uppercase text-gray-700">
                4. User Roles &amp; Permissions
            </label>
            <div class="text-xs text-gray-500">เลือกตำแหน่งที่สามารถเข้าใช้งานระบบได้ และระบุรายละเอียดสิทธิ์เพิ่มเติม
                (ดู / เพิ่ม / แก้ไข / ลบ / อนุมัติ)</div>
        </div>

        <div class="border border-gray-300 bg-gray-50 p-4 flex flex-col gap-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                    <span class="font-mono text-sm font-bold uppercase text-gray-800">ตำแหน่งที่เข้าใช้งานระบบได้</span>
                    <span id="f2-permission-pos-count" class="badge badge-sm badge-ghost font-mono">0 / 0 ตำแหน่ง</span>
                </div>
                @if (!$isView)
                    <div class="flex items-center gap-2">
                        <button type="button" id="btn-f2-pos-select-all" class="btn btn-sm btn-outline">
                            Select All
                        </button>
                        <button type="button" id="btn-f2-pos-unselect-all" class="btn btn-sm btn-ghost">
                            Unselect All
                        </button>
                    </div>
                @endif
            </div>
            <div id="f2-permission-positions"
                class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 text-sm text-gray-500">
                กำลังโหลดรายการตำแหน่ง...
            </div>
        </div>

        <div class="flex flex-col gap-1">
            <label for="f2-permission-spec" class="text-sm font-semibold text-gray-700">
                รายละเอียดสิทธิ์เพิ่มเติม (ถ้ามี)
            </label>
            @if ($isView)
                <div id="f2-permission-spec-view"
                    class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-16 text-base text-gray-800 whitespace-pre-wrap">
                    -</div>
            @else
                <textarea id="f2-permission-spec" rows="3" class="textarea textarea-bordered w-full bg-white text-base"
                    placeholder="ระบุสิทธิ์การใช้งานเพิ่มเติมของแต่ละตำแหน่ง เช่น ดู / เพิ่ม / แก้ไข / ลบ / อนุมัติ"></textarea>
            @endif
        </div>
    </div>

    <div class="flex flex-col gap-1">
        <label for="f2-acceptance" class="font-mono text-sm font-bold uppercase text-gray-700">
            5. Acceptance Criteria (เกณฑ์การตรวจรับ / UAT) <span class="text-error">*</span>
        </label>
        <div class="text-xs text-gray-500">เงื่อนไขที่ต้องทดสอบผ่านจึงจะถือว่างานพัฒนาเสร็จสมบูรณ์</div>
        @if ($isView)
            <div id="f2-acceptance-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-20 text-base text-gray-800 whitespace-pre-wrap">
                -</div>
        @else
            <textarea id="f2-acceptance" rows="5" class="textarea textarea-bordered w-full bg-white text-base"
                placeholder="ระบุเกณฑ์การตรวจรับงาน (UAT Scenarios) เช่น&#10;1. พนักงานสามารถสร้างคำขอและแนบไฟล์ PDF/รูปภาพได้สำเร็จ&#10;2. เคสยอดเกิน 5,000 บาท ระบบส่งต่อไปหา Dept. Manager ได้ถูกต้อง&#10;3. เมื่อ IT กดปิดงาน ยอดสต็อกคงเหลือลดลงตรงตามจำนวนที่เบิก&#10;4. Export ไฟล์ Excel ออกมาแล้วข้อมูลตรงกับหน้าจอและภาษาไทยไม่เพี้ยน"></textarea>
        @endif
    </div>
</div>
