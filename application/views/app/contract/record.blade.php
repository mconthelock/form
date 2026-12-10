@extends('layouts/template')

@section('contents')
    <div id="contract-record-app" class="w-full mx-auto pb-10 flex flex-col gap-5 text-base">
        @include('app/contract/partials/header')

        {{-- Filter & Export Toolbar --}}
        <div
            class="bg-white border border-slate-200 rounded-xl shadow-xs p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2">
                <div class="join">
                    <button type="button" data-status-filter="ALL"
                        class="cnt-status-filter btn btn-sm text-sm join-item btn-neutral">All</button>
                    <button type="button" data-status-filter="ACTIVE"
                        class="cnt-status-filter btn btn-sm text-sm join-item btn-ghost">Active</button>
                    <button type="button" data-status-filter="EXPIRING_SOON"
                        class="cnt-status-filter btn btn-sm text-sm join-item btn-ghost">Expiring Soon (60d)</button>
                    <button type="button" data-status-filter="EXPIRED"
                        class="cnt-status-filter btn btn-sm text-sm join-item btn-ghost">Expired (5Y)</button>
                    <button type="button" data-status-filter="RETURNED"
                        class="cnt-status-filter btn btn-sm text-sm join-item btn-ghost text-rose-600">Returned</button>
                </div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
                <label class="input input-bordered text-sm flex items-center gap-2 w-full sm:w-80">
                    <i class="icofont-search-1 text-slate-400"></i>
                    <input type="text" id="record-search-input" class="grow"
                        placeholder="ค้นหาเลขที่สัญญา / ชื่อสัญญา..." />
                </label>

                <div class="dropdown dropdown-end">
                    <div tabindex="0" role="button" class="btn btn-md text-sm btn-success text-white gap-1.5">
                        <i class="icofont-file-excel"></i>
                        <span>Export Excel</span>
                        <i class="icofont-rounded-down text-xs"></i>
                    </div>
                    <ul tabindex="0"
                        class="dropdown-content menu bg-white rounded-lg z-30 w-64 p-2 shadow-lg border border-slate-200 text-sm">
                        <li><button type="button" id="btn-export-filtered"><i class="icofont-filter"></i> Export
                                ตามตัวกรองที่เลือก</button></li>
                        <li><button type="button" id="btn-export-all"><i class="icofont-download"></i> Export ทั้งหมด
                                (ในสิทธิ์ของฉัน)</button></li>
                    </ul>
                </div>
            </div>
        </div>

        {{-- Status Dashboard (RBAC Scoped) --}}
        <div class="bg-white border border-slate-200 rounded-xl shadow-xs p-5">
            <div class="flex items-center justify-between mb-3">
                <div>
                    <h3 class="text-base font-bold text-slate-800">Dashboard สถานะสัญญา (Contract Status)</h3>
                    <p class="text-sm text-slate-500">แสดงจำนวนและสัดส่วน (%) ตามขอบเขตสิทธิ์การเข้าถึงของคุณ</p>
                </div>
            </div>
            <div id="chart-contract-status"
                class="w-full h-56 flex items-center justify-center text-sm text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                พื้นที่แสดงกราฟสถานะสัญญา (Chart.js / ApexCharts)
            </div>
        </div>

        {{-- Contract Record Table --}}
        <div class="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            <div class="overflow-x-auto">
                <table class="table w-full">
                    <thead class="bg-slate-50 text-slate-700 text-sm">
                        <tr>
                            <th class="py-3.5 pl-4">Action</th>
                            <th class="py-3.5">ชื่อสัญญา / เลขที่สัญญา / ประเภท</th>
                            <th class="py-3.5">คู่สัญญา / ฐานะ</th>
                            <th class="py-3.5">Status</th>
                            <th class="py-3.5">Person in Charge</th>
                            <th class="py-3.5">วันสิ้นสุดสัญญา</th>
                            <th class="py-3.5 text-right">มูลค่า (บาท)</th>
                            <th class="py-3.5 pr-4 text-center">เอกสารแนบ</th>
                        </tr>
                    </thead>
                    <tbody id="contract-record-tbody" class="divide-y divide-slate-100 text-base">
                        <tr>
                            <td colspan="8" class="py-10 text-center text-slate-400 text-base">
                                กำลังโหลดข้อมูลรายการสัญญา...
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>

    @include('app/contract/partials/modals')
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/contract_record.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
