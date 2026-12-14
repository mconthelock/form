@php
    $isView = !empty($view);
    $checklistItems = [
        ['id' => 'chk-scope', 'key' => 'CHK_SCOPE', 'label' => 'ระบุขอบเขตงานชัดเจนทั้ง In-Scope และ Out-of-Scope'],
        [
            'id' => 'chk-mockup',
            'key' => 'CHK_MOCKUP',
            'label' => 'มีตัวอย่างหน้าจอ / Mockup / ตัวอย่างไฟล์ Input–Output แนบครบถ้วน',
        ],
        [
            'id' => 'chk-logic',
            'key' => 'CHK_LOGIC',
            'label' => 'เงื่อนไข Business Logic การคำนวณ และสิทธิ์การใช้งานชัดเจนไม่มีจุดคลุมเครือ',
        ],
        ['id' => 'chk-data-source', 'key' => 'CHK_DATA_SOURCE', 'label' => 'ตรวจสอบแหล่งข้อมูลที่ต้องจัดเก็บ'],
        [
            'id' => 'chk-acceptance',
            'key' => 'CHK_ACCEPTANCE',
            'label' => 'ระบุเกณฑ์การตรวจรับ (Acceptance Criteria / UAT) เรียบร้อยแล้ว',
        ],
    ];
@endphp

<header class="flex items-center gap-3 px-4 py-3 border-b border-gray-300">
    <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base font-mono font-bold">03</span>
    <div>
        <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Attachments &amp; Readiness Checklist</h2>
        <div class="text-sm text-gray-500">ไฟล์แนบประกอบ Spec และเกณฑ์ตรวจสอบความพร้อมก่อนนำไปพัฒนา (Definition of Ready)
        </div>
    </div>
</header>
<div class="bg-white p-5 flex flex-col gap-5">
    {{-- Attachments --}}
    <div class="flex flex-col gap-2">
        <label class="font-mono text-sm font-bold uppercase text-gray-700">Spec Attachments (Mockup / Flowchart / Excel
            Sample)</label>
        @if (!$isView)
            <input type="file" id="f2-file-input" multiple
                class="file-input file-input-bordered w-full max-w-lg bg-white text-sm" />
        @endif
        <div id="f2-attachment-list" class="flex flex-wrap gap-2 pt-1 text-sm text-gray-500">
            ยังไม่มีไฟล์แนบ
        </div>
    </div>

    {{-- Readiness Checklist --}}
    <div class="border border-gray-300 bg-gray-50 p-4 flex flex-col gap-3">
        <div class="flex items-center justify-between">
            <h3 class="font-mono text-sm font-bold uppercase text-gray-800">
                Definition of Ready Checklist (เช็คอัตโนมัติจากข้อมูลที่กรอก — ต้องครบทั้ง 5 ข้อก่อนยืนยัน Spec)
            </h3>
            <span id="f2-checklist-progress" class="badge badge-sm badge-ghost font-mono">0 / 5</span>
        </div>
        <div class="flex flex-col gap-2">
            @foreach ($checklistItems as $item)
                <label class="flex items-center gap-3 cursor-default">
                    <input type="checkbox" id="{{ $item['id'] }}" data-chk-key="{{ $item['key'] }}"
                        class="hidden f2-readiness-chk" disabled />
                    <i class="fi fi-rr-square text-xl text-gray-400 f2-readiness-icon leading-none"
                        aria-hidden="true"></i>
                    <span class="text-sm text-gray-800">{{ $item['label'] }}</span>
                </label>
            @endforeach
        </div>
    </div>
</div>
