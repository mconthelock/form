@extends('layouts/webflowTemplate')

@section('contents')
    <main class="webform-theme webform-view flex flex-col gap-4 pb-8 text-base" id="form-data">
        <input type="hidden" id="req-roi-years" value="1" />
        @include('layouts/form-header')
        @include('layouts/form-header-info')

        {{-- Section 01: Request Detail --}}
        <section class="bg-gray-200 border border-gray-300">
            @include('isform/IS-DEV/show/request-detail')
        </section>

        {{-- Section 02: Expected Outcome --}}
        <section class="bg-gray-200 border border-gray-300 form-roi">
            @include('isform/IS-DEV/show/expected-outcome')
        </section>

        {{-- Section 03: Efficiency Gains --}}
        <section class="bg-gray-200 border border-gray-300 form-roi">
            @include('isform/IS-DEV/create/efficiency-gains', ['view' => true])
        </section>

        {{-- Section 04: Investment in Equipment --}}
        <section class="bg-gray-200 border border-gray-300 form-roi">
            @include('isform/IS-DEV/create/investment', ['view' => true])
        </section>


        {{-- ROI Summary --}}
        @include('isform/IS-DEV/roi')

        {{-- Change Step Approver (CEXTDATA = 03 -> edit CEXTDATA = 01) --}}
        <section id="step01-approver-section" class="hidden print:hidden bg-gray-200 border border-gray-300">
            <header class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
                <div class="flex items-center gap-3">
                    <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base">
                        <i class="fi fi-rr-user-pen"></i>
                    </span>
                    <div>
                        <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">Change Step Approver</h2>
                        <div class="text-sm text-gray-500">
                            เปลี่ยนผู้อนุมัติขั้นตอน (<span id="step01-approver-step-name">CEXTDATA 01</span>)
                        </div>
                    </div>
                </div>
                <div class="text-xs text-gray-600 bg-white border border-gray-300 px-3 py-1.5">
                    ผู้อนุมัติปัจจุบัน: <span id="step01-approver-current" class="font-semibold text-gray-800">-</span>
                </div>
            </header>
            <div class="bg-white p-5 flex flex-col gap-3">
                <label for="step01-approver-select" class="font-mono text-sm font-bold uppercase text-gray-700">
                    เลือกผู้อนุมัติใหม่ (ตำแหน่ง 30 — แผนก 050601)
                </label>
                <div class="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                    <select id="step01-approver-select" name="step01_approver" aria-describedby="step01-approver-feedback" class="select select-bordered flex-1 bg-white text-base">
                        <option value="">-- เลือกผู้อนุมัติ --</option>
                    </select>
                    <button type="button" id="btn-change-step01-approver" class="btn btn-primary gap-2">
                        <span class="loading loading-spinner loading-sm hidden"></span>
                        <i class="fi fi-rr-disk"></i>
                        <span>เปลี่ยนผู้อนุมัติ</span>
                    </button>
                </div>
                <div id="step01-approver-feedback" role="status" aria-live="polite" class="hidden text-sm"></div>
            </div>
        </section>

        {{-- IS-Developer Assignment & Schedule (CEXTDATA = 01) --}}
        <section id="step01-developer-section" class="hidden print:hidden bg-gray-200 border border-gray-300">
            <header class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-gray-300">
                <div class="flex items-center gap-3">
                    <span class="bg-black text-white h-8 w-8 flex items-center justify-center text-base">
                        <i class="fi fi-rr-laptop-code"></i>
                    </span>
                    <div>
                        <h2 class="font-mono font-bold text-lg text-gray-700 uppercase">IS-Developer Assignment &amp; Schedule</h2>
                        <div class="text-sm text-gray-500">กำหนดผู้รับผิดชอบ (Person in Charge) และแผนเวลาการทำงาน</div>
                    </div>
                </div>
                <div class="text-xs text-gray-600 bg-white border border-gray-300 px-3 py-1.5">
                    ผู้รับผิดชอบ: <span id="step01-dev-count" class="font-semibold text-gray-800">0 คน</span>
                </div>
            </header>
            <div class="bg-white p-5 flex flex-col gap-4">
                <div id="step01-dev-form" class="hidden grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3 items-end p-4 bg-gray-50 border border-gray-300">
                    <div class="lg:col-span-2 flex flex-col gap-1">
                        <label for="dev-pic-select" class="font-mono text-xs font-bold uppercase text-gray-700">IS-Developer (PIC)</label>
                        <select id="dev-pic-select" name="DEV_PIC" class="select select-bordered w-full bg-white text-sm">
                            <option value="">-- เลือก IS-Developer --</option>
                        </select>
                    </div>
                    <div class="lg:col-span-2 flex flex-col gap-1">
                        <label for="dev-title-input" class="font-mono text-xs font-bold uppercase text-gray-700">Task / Title</label>
                        <input type="text" id="dev-title-input" name="DEV_TITLE" class="input input-bordered w-full bg-white text-sm" placeholder="ระบุงาน/หน้าที่รับผิดชอบ">
                    </div>
                    <div class="lg:col-span-2 flex flex-col gap-1">
                        <label for="dev-plantime-input" class="font-mono text-xs font-bold uppercase text-gray-700">Plan Time (Hrs)</label>
                        <input type="number" id="dev-plantime-input" name="DEV_PLANTIME" min="0.5" step="0.5" class="input input-bordered w-full bg-white text-sm" placeholder="ชั่วโมงทำงาน เช่น 16">
                    </div>
                    <div class="lg:col-span-2 flex flex-col gap-1">
                        <label for="dev-planstart-input" class="font-mono text-xs font-bold uppercase text-gray-700">Plan Start</label>
                        <input type="date" id="dev-planstart-input" name="DEV_PLANSTART" class="input input-bordered w-full bg-white text-sm">
                    </div>
                    <div class="lg:col-span-2 flex flex-col gap-1">
                        <label for="dev-planend-input" class="font-mono text-xs font-bold uppercase text-gray-700">Plan End</label>
                        <input type="date" id="dev-planend-input" name="DEV_PLANEND" class="input input-bordered w-full bg-white text-sm">
                    </div>
                    <div class="lg:col-span-2">
                        <button type="button" id="btn-add-developer" class="btn btn-primary w-full gap-2">
                            <span class="loading loading-spinner loading-sm hidden"></span>
                            <i class="fi fi-rr-user-add"></i>
                            <span>เพิ่มผู้รับผิดชอบ</span>
                        </button>
                    </div>
                </div>

                <div id="step01-dev-feedback" role="status" aria-live="polite" class="hidden text-sm"></div>

                <div class="overflow-x-auto border border-gray-300">
                    <table id="table-dev-assignment" class="table table-sm w-full text-sm">
                        <thead class="bg-gray-100 text-gray-700 font-mono text-xs uppercase">
                            <tr>
                                <th class="w-16 text-center">SEQ</th>
                                <th>IS-Developer (PIC)</th>
                                <th>Task / Title</th>
                                <th class="w-32 text-center">Plan Start</th>
                                <th class="w-32 text-center">Plan End</th>
                                <th class="w-32 text-right">Plan Time (Hrs)</th>
                                <th class="dev-action-col hidden w-20 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>
        </section>

        {{-- Form Action Bar (View / Print Only) --}}
        @include('layouts/form-action')
        @include('layouts/form-flow')
    </main>
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/annualFormView.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
