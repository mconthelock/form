@extends('layouts/template')

@section('contents')
    <div id="contract-home-app" class="w-full max-w-[1440px] mx-auto pb-10 flex flex-col gap-5 text-base"
        data-register-url="{{ site_url('app/contract/register') }}">
        @include('app/contract/partials/header')

        {{-- 6 KPI Summary Cards --}}
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {{-- 1. Total Contract --}}
            <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
                <div class="flex items-center justify-between">
                    <span class="text-sm font-semibold text-slate-600">Total Contract</span>
                    <span class="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                        <i class="icofont-files-stack text-lg"></i>
                    </span>
                </div>
                <div class="mt-3">
                    <div id="kpi-total" class="text-3xl font-bold text-slate-900">0</div>
                    <p class="text-xs text-slate-500 mt-1">สัญญาทั้งหมดในสิทธิ์</p>
                </div>
            </div>

            {{-- 2. Pending Legal Approve --}}
            <div class="bg-white border border-amber-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
                <div class="flex items-center justify-between">
                    <span class="text-sm font-semibold text-amber-700">Pending Legal</span>
                    <span class="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                        <i class="icofont-clock-time text-lg"></i>
                    </span>
                </div>
                <div class="mt-3">
                    <div id="kpi-pending" class="text-3xl font-bold text-amber-600">0</div>
                    <p class="text-xs text-slate-500 mt-1">รอฝ่ายกฎหมายอนุมัติ</p>
                </div>
            </div>

            {{-- 3. Returned for Revision --}}
            <div class="bg-white border border-rose-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
                <div class="flex items-center justify-between">
                    <span class="text-sm font-semibold text-rose-700">Returned</span>
                    <span class="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                        <i class="icofont-undo text-lg"></i>
                    </span>
                </div>
                <div class="mt-3">
                    <div id="kpi-returned" class="text-3xl font-bold text-rose-600">0</div>
                    <p class="text-xs text-slate-500 mt-1">ส่งกลับให้แก้ไข</p>
                </div>
            </div>

            {{-- 4. Approved --}}
            <div class="bg-white border border-emerald-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
                <div class="flex items-center justify-between">
                    <span class="text-sm font-semibold text-emerald-700">Approved</span>
                    <span class="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <i class="icofont-check-circled text-lg"></i>
                    </span>
                </div>
                <div class="mt-3">
                    <div id="kpi-approved" class="text-3xl font-bold text-emerald-600">0</div>
                    <p class="text-xs text-slate-500 mt-1">อนุมัติและบันทึกแล้ว</p>
                </div>
            </div>

            {{-- 5. Expiring Soon (60 Days) --}}
            <div class="bg-white border border-orange-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
                <div class="flex items-center justify-between">
                    <span class="text-sm font-semibold text-orange-700">Expiring Soon</span>
                    <span class="w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                        <i class="icofont-warning-alt text-lg"></i>
                    </span>
                </div>
                <div class="mt-3">
                    <div id="kpi-expiring" class="text-3xl font-bold text-orange-600">0</div>
                    <p class="text-xs text-slate-500 mt-1">ใกล้หมดอายุ (60 วัน)</p>
                </div>
            </div>

            {{-- 6. Draft (Clickable to open Draft Modal) --}}
            <button type="button" id="btn-open-draft-modal"
                class="text-left bg-white border border-sky-200 hover:border-sky-400 hover:bg-sky-50/40 transition rounded-xl p-4 shadow-xs flex flex-col justify-between cursor-pointer group">
                <div class="flex items-center justify-between w-full">
                    <span class="text-sm font-semibold text-sky-700">Draft</span>
                    <span class="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 group-hover:bg-sky-100 flex items-center justify-center">
                        <i class="icofont-edit text-lg"></i>
                    </span>
                </div>
                <div class="mt-3 w-full">
                    <div id="kpi-draft" class="text-3xl font-bold text-sky-600">0</div>
                    <p class="text-xs text-sky-700 mt-1 flex items-center justify-between">
                        <span>ฉบับร่างที่บันทึกไว้</span>
                        <i class="icofont-rounded-right"></i>
                    </p>
                </div>
            </button>
        </div>

        {{-- Recent Contract Table --}}
        <div class="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                    <h2 class="text-lg font-bold text-slate-800">Recent Contract</h2>
                    <p class="text-sm text-slate-500">รายการสัญญาที่ดำเนินการล่าสุดตามขอบเขตสิทธิ์ของคุณ</p>
                </div>
                <a href="{{ site_url('app/contract/register') }}" class="btn btn-md text-sm btn-primary gap-1.5">
                    <i class="icofont-plus"></i>
                    <span>ลงทะเบียนสัญญาใหม่</span>
                </a>
            </div>

            <div class="overflow-x-auto">
                <table class="table w-full">
                    <thead class="bg-slate-50 text-slate-700 text-sm">
                        <tr>
                            <th class="py-3.5 pl-5">Contract No. / Name</th>
                            <th class="py-3.5">Responsible Section</th>
                            <th class="py-3.5">Status</th>
                            <th class="py-3.5">Last Updated</th>
                            <th class="py-3.5 pr-5 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody id="recent-contracts-tbody" class="divide-y divide-slate-100 text-base">
                        <tr>
                            <td colspan="5" class="py-10 text-center text-slate-400 text-base">
                                กำลังโหลดข้อมูลรายการสัญญา...
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>

    {{-- Draft List Modal --}}
    <dialog id="modal-draft" class="modal">
        <div class="modal-box max-w-2xl bg-white p-0 overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <div>
                    <h3 class="font-bold text-lg text-slate-800">รายการฉบับร่าง (Draft Contracts)</h3>
                    <p class="text-sm text-slate-500">คุณมีฉบับร่างทั้งหมด <span id="draft-modal-count" class="font-bold text-sky-600">0</span> ฉบับ</p>
                </div>
                <form method="dialog">
                    <button class="btn btn-sm btn-circle btn-ghost" aria-label="Close">✕</button>
                </form>
            </div>

            <div id="draft-list-container" class="p-5 flex flex-col gap-3 max-h-96 overflow-y-auto">
                <div class="text-center py-8 text-base text-slate-400">ไม่มีรายการฉบับร่าง</div>
            </div>

            <div class="px-5 py-3 border-t border-slate-200 bg-slate-50 flex justify-between items-center">
                <form method="dialog">
                    <button class="btn btn-sm text-sm btn-ghost gap-1.5">
                        <i class="icofont-arrow-left"></i>
                        <span>กลับหน้า Home</span>
                    </button>
                </form>
            </div>
        </div>
        <form method="dialog" class="modal-backdrop"><button>close</button></form>
    </dialog>

    @include('app/contract/partials/modals')
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/contract.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
