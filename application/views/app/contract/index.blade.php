@extends('layouts/template')

@section('contents')
    <div id="contract-home-app" class="w-full mx-auto pb-10 flex flex-col gap-5 text-base"
        data-register-url="{{ site_url('app/contract/register') }}">
        @include('app/contract/partials/header')
        @include('app/contract/index/kpi')


        {{-- Recent Contract Table --}}
        <div class="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            <div
                class="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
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
                <table id="table"></table>
            </div>
        </div>
    </div>

    {{-- Draft List Modal --}}
    <dialog id="modal-draft" class="modal">
        <div class="modal-box max-w-2xl bg-white p-0 overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <div>
                    <h3 class="font-bold text-lg text-slate-800">รายการฉบับร่าง (Draft Contracts)</h3>
                    <p class="text-sm text-slate-500">คุณมีฉบับร่างทั้งหมด <span id="draft-modal-count"
                            class="font-bold text-sky-600">0</span> ฉบับ</p>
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
