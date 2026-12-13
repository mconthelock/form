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
                    class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-20 text-base text-gray-800 whitespace-pre-wrap">-</div>
            @else
                <textarea id="f2-scope-in" rows="4" class="textarea textarea-bordered w-full bg-white text-base"
                    placeholder="ระบุฟีเจอร์/ขอบเขตงานที่จะพัฒนา"></textarea>
            @endif
        </div>
        <div class="flex flex-col gap-1">
            <label for="f2-scope-out" class="font-mono text-sm font-bold uppercase text-gray-700">
                Out-of-Scope
            </label>
            <div class="text-xs text-gray-500">ขอบเขตที่ไม่รวมในเฟสนี้ (ป้องกัน Spec ไหล)</div>
            @if ($isView)
                <div id="f2-scope-out-view"
                    class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-20 text-base text-gray-800 whitespace-pre-wrap">-</div>
            @else
                <textarea id="f2-scope-out" rows="4" class="textarea textarea-bordered w-full bg-white text-base"
                    placeholder="ระบุสิ่งที่ไม่รวมในการพัฒนาครั้งนี้ (ถ้ามี)"></textarea>
            @endif
        </div>
    </div>

    <div class="flex flex-col gap-1">
        <label for="f2-input-spec" class="font-mono text-sm font-bold uppercase text-gray-700">
            1. Input &amp; Data Source <span class="text-error">*</span>
        </label>
        <div class="text-xs text-gray-500">ข้อมูลนำเข้า แหล่งข้อมูล (คีย์หน้าจอ, Import Excel, AS400/Oracle/API) และฟิลด์สำคัญ</div>
        @if ($isView)
            <div id="f2-input-spec-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-20 text-base text-gray-800 whitespace-pre-wrap">-</div>
        @else
            <textarea id="f2-input-spec" rows="3" class="textarea textarea-bordered w-full bg-white text-base"
                placeholder="ระบุแหล่งข้อมูลและฟิลด์ข้อมูลที่ต้องรับเข้า"></textarea>
        @endif
    </div>

    <div class="flex flex-col gap-1">
        <label for="f2-process-spec" class="font-mono text-sm font-bold uppercase text-gray-700">
            2. Process / Business Rules / Approval Flow <span class="text-error">*</span>
        </label>
        <div class="text-xs text-gray-500">เงื่อนไขการทำงาน สูตรคำนวณ Validation และลำดับการอนุมัติ</div>
        @if ($isView)
            <div id="f2-process-spec-view"
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-20 text-base text-gray-800 whitespace-pre-wrap">-</div>
        @else
            <textarea id="f2-process-spec" rows="4" class="textarea textarea-bordered w-full bg-white text-base"
                placeholder="ระบุขั้นตอนการทำงาน เงื่อนไขคำนวณ และ Workflow"></textarea>
        @endif
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="flex flex-col gap-1">
            <label for="f2-output-spec" class="font-mono text-sm font-bold uppercase text-gray-700">
                3. Output / Screen / Report <span class="text-error">*</span>
            </label>
            <div class="text-xs text-gray-500">หน้าจอแสดงผล ไฟล์ Export (Excel/PDF) หรือการแจ้งเตือน</div>
            @if ($isView)
                <div id="f2-output-spec-view"
                    class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-20 text-base text-gray-800 whitespace-pre-wrap">-</div>
            @else
                <textarea id="f2-output-spec" rows="3" class="textarea textarea-bordered w-full bg-white text-base"
                    placeholder="ระบุหน้าจอหรือรายงานผลลัพธ์ที่ต้องการ"></textarea>
            @endif
        </div>
        <div class="flex flex-col gap-1">
            <label for="f2-permission-spec" class="font-mono text-sm font-bold uppercase text-gray-700">
                4. User Roles &amp; Permissions
            </label>
            <div class="text-xs text-gray-500">สิทธิ์การเข้าถึง ดู / เพิ่ม / แก้ไข / ลบ / อนุมัติ ของแต่ละกลุ่มผู้ใช้</div>
            @if ($isView)
                <div id="f2-permission-spec-view"
                    class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-20 text-base text-gray-800 whitespace-pre-wrap">-</div>
            @else
                <textarea id="f2-permission-spec" rows="3" class="textarea textarea-bordered w-full bg-white text-base"
                    placeholder="ระบุสิทธิ์การใช้งานของแต่ละ Role"></textarea>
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
                class="bg-gray-50 border border-gray-300 px-3 py-2 min-h-20 text-base text-gray-800 whitespace-pre-wrap">-</div>
        @else
            <textarea id="f2-acceptance" rows="3" class="textarea textarea-bordered w-full bg-white text-base"
                placeholder="ระบุเกณฑ์การตรวจรับงาน (UAT Scenarios)"></textarea>
        @endif
    </div>
</div>
