@extends('layouts/template')

@section('contents')
    <div id="contract-register-app" class="w-full mx-auto pb-10 flex flex-col gap-5 text-base"
        data-home-url="{{ site_url('app/contract') }}">
        @include('app/contract/partials/header')

        <form id="contract-register-form" class="flex flex-col gap-5" enctype="multipart/form-data">
            <input type="hidden" id="reg-draft-id" name="draft_id" value="{{ $draft_id ?? '' }}">

            {{-- 01: General Information --}}
            <div class="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                <div class="bg-slate-50 px-5 py-3.5 border-b border-slate-200 flex items-center gap-3">
                    <span
                        class="bg-slate-900 text-white text-sm font-mono font-bold w-8 h-8 rounded-md flex items-center justify-center">01</span>
                    <div>
                        <h2 class="text-base font-bold text-slate-800 uppercase">General Information</h2>
                        <p class="text-sm text-slate-500">ข้อมูลทั่วไปของสัญญา</p>
                    </div>
                </div>
                <div class="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    <div class="form-control">
                        <label class="label py-1"><span class="label-text text-sm font-semibold text-slate-700">Contract
                                Number (เลขที่สัญญา)</span></label>
                        <input type="text" id="reg-contract-no" name="contract_no" readonly
                            placeholder="Auto-generated หลัง Legal อนุมัติ"
                            class="input input-bordered text-base bg-slate-100 text-slate-500 cursor-not-allowed w-full" />
                    </div>

                    <div class="form-control md:col-span-2">
                        <label class="label py-1"><span class="label-text text-sm font-semibold text-slate-700">Contract
                                Name (ชื่อสัญญา) <span class="text-rose-500">*</span></span></label>
                        <input type="text" id="reg-contract-name" name="contract_name" required
                            placeholder="ระบุชื่อสัญญา..." class="input input-bordered text-base w-full" />
                    </div>

                    <div class="form-control">
                        <label class="label py-1"><span class="label-text text-sm font-semibold text-slate-700">Type of
                                Contract (ประเภทของสัญญา) <span class="text-rose-500">*</span></span></label>
                        <select id="reg-contract-type" name="contract_type_id" required
                            class="select select-bordered text-base w-full s2"></select>
                    </div>

                    <div class="form-control">
                        <label class="label py-1">
                            <span class="label-text text-sm font-semibold text-slate-700">Parties (คู่สัญญา) <span
                                    class="text-rose-500">*</span></span>
                            <span class="label-text-alt text-xs text-slate-500">ไม่มีรายชื่อติดต่อ Admin</span>
                        </label>
                        <select id="reg-party" name="party_id" required
                            class="select select-bordered text-base w-full s2"></select>
                    </div>

                    <div class="form-control">
                        <label class="label py-1"><span class="label-text text-sm font-semibold text-slate-700">Company Role
                                (สถานะบริษัทในสัญญา) <span class="text-rose-500">*</span></span></label>
                        <select id="reg-company-role" name="company_role_id" required
                            class="select select-bordered text-base w-full s2"></select>
                    </div>

                    <div class="form-control">
                        <label class="label py-1"><span class="label-text text-sm font-semibold text-slate-700">Signed
                                Status (สถานะสัญญา) <span class="text-rose-500">*</span></span></label>
                        <select id="reg-signed-status" name="signed_status" required
                            class="select select-bordered text-base w-full s2">
                            <option value="ACTIVE">มีผลบังคับใช้ (Active)</option>
                            <option value="EXPIRING_SOON">ใกล้หมดอายุ (Expiring Soon)</option>
                            <option value="EXPIRED">หมดอายุ (Expired)</option>
                        </select>
                    </div>

                    <div class="form-control md:col-span-2">
                        <label class="label py-1"><span
                                class="label-text text-sm font-semibold text-slate-700">Confidentiality Level <span
                                    class="text-rose-500">*</span></span></label>
                        <div class="flex flex-wrap items-center gap-6 h-10">
                            <label class="flex items-center gap-2 cursor-pointer text-base">
                                <input type="radio" name="confidentiality_level" value="CONFIDENTIAL"
                                    class="radio radio-primary" checked />
                                <span>Confidential</span>
                            </label>
                            <label class="flex items-center gap-2 cursor-pointer text-base">
                                <input type="radio" name="confidentiality_level" value="SECRET"
                                    class="radio radio-warning" />
                                <span>Secret</span>
                            </label>
                            <label class="flex items-center gap-2 cursor-pointer text-base">
                                <input type="radio" name="confidentiality_level" value="TOP_SECRET"
                                    class="radio radio-error" />
                                <span>Top Secret</span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            {{-- 02: Approval and Execution Information --}}
            <div class="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                <div class="bg-slate-50 px-5 py-3.5 border-b border-slate-200 flex items-center gap-3">
                    <span
                        class="bg-slate-900 text-white text-sm font-mono font-bold w-8 h-8 rounded-md flex items-center justify-center">02</span>
                    <div>
                        <h2 class="text-base font-bold text-slate-800 uppercase">Approval &amp; Execution Information</h2>
                        <p class="text-sm text-slate-500">ข้อมูลการอนุมัติและการลงนาม</p>
                    </div>
                </div>
                <div class="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    <div class="form-control">
                        <label class="label py-1"><span class="label-text text-sm font-semibold text-slate-700">Authorized
                                Person Sign <span class="text-rose-500">*</span></span></label>
                        <select id="reg-auth-sign" name="auth_sign_type" required
                            class="select select-bordered text-base w-full s2">
                            <option value="PRESIDENT">President</option>
                            <option value="DELEGATION">Delegation of Authority (มอบอำนาจ)</option>
                        </select>
                    </div>

                    <div class="form-control delegate-field hidden">
                        <label class="label py-1"><span
                                class="label-text text-sm font-semibold text-slate-700">ชื่อผู้รับมอบอำนาจ</span></label>
                        <input type="text" id="reg-delegate-name" name="delegate_name"
                            class="input input-bordered text-base w-full" />
                    </div>

                    <div class="form-control delegate-field hidden">
                        <label class="label py-1"><span class="label-text text-sm font-semibold text-slate-700">ตำแหน่ง
                                (Position)</span></label>
                        <input type="text" id="reg-delegate-pos" name="delegate_position"
                            class="input input-bordered text-base w-full" />
                    </div>

                    <div class="form-control delegate-field hidden">
                        <label class="label py-1"><span
                                class="label-text text-sm font-semibold text-slate-700">วันที่มอบอำนาจ</span></label>
                        <input type="text" id="reg-delegate-date" name="delegate_date" placeholder="DD/MM/YYYY"
                            class="input input-bordered text-base w-full fdate" />
                    </div>
                </div>
            </div>

            {{-- 03: Contract Term Information --}}
            <div class="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                <div class="bg-slate-50 px-5 py-3.5 border-b border-slate-200 flex items-center gap-3">
                    <span
                        class="bg-slate-900 text-white text-sm font-mono font-bold w-8 h-8 rounded-md flex items-center justify-center">03</span>
                    <div>
                        <h2 class="text-base font-bold text-slate-800 uppercase">Contract Term Information</h2>
                        <p class="text-sm text-slate-500">ข้อมูลระยะเวลาสัญญาและการต่ออายุ</p>
                    </div>
                </div>
                <div class="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    <div class="form-control">
                        <label class="label py-1"><span class="label-text text-sm font-semibold text-slate-700">Date of
                                Signing (วันที่ทำสัญญา)</span></label>
                        <input type="text" id="reg-signing-date" name="signing_date" placeholder="DD/MM/YYYY"
                            class="input input-bordered text-base w-full fdate" />
                    </div>

                    <div class="form-control">
                        <label class="label py-1"><span class="label-text text-sm font-semibold text-slate-700">Starting
                                Date (วันที่เริ่มมีผล) <span class="text-rose-500">*</span></span></label>
                        <input type="text" id="reg-start-date" name="start_date" required placeholder="DD/MM/YYYY"
                            class="input input-bordered text-base w-full fdate" />
                    </div>

                    <div class="form-control">
                        <label class="label py-1">
                            <span class="label-text text-sm font-semibold text-slate-700">End Date (วันสิ้นสุดสัญญา)</span>
                            <label class="flex items-center gap-1.5 cursor-pointer text-sm text-slate-700">
                                <input type="checkbox" id="reg-no-end-date" name="is_no_end_date" value="Y"
                                    class="checkbox checkbox-sm checkbox-primary" />
                                <span>ไม่มีวันสิ้นสุด</span>
                            </label>
                        </label>
                        <input type="text" id="reg-end-date" name="end_date" placeholder="DD/MM/YYYY"
                            class="input input-bordered text-base w-full fdate" />
                    </div>

                    <div class="form-control">
                        <label class="label py-1"><span class="label-text text-sm font-semibold text-slate-700">Contract
                                Term (ระยะเวลาสัญญา)</span></label>
                        <input type="text" id="reg-contract-term" name="contract_term_text" readonly
                            placeholder="คำนวณอัตโนมัติ"
                            class="input input-bordered text-base bg-slate-100 text-slate-600 w-full" />
                    </div>

                    <div class="form-control md:col-span-2">
                        <label class="label py-1"><span class="label-text text-sm font-semibold text-slate-700">Contract
                                Renewal (การต่ออายุสัญญา)</span></label>
                        <select id="reg-renewal" name="renewal_type" class="select select-bordered text-base w-full s2">
                            <option value="NON_RENEWABLE">ไม่มีการต่ออายุ (Non-Renewable)</option>
                            <option value="AUTO_RENEWAL">ต่ออายุอัตโนมัติ (Auto Renewal)</option>
                        </select>
                    </div>
                </div>
            </div>

            {{-- 04 & 05: Financial & Administration --}}
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div class="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                    <div class="bg-slate-50 px-5 py-3.5 border-b border-slate-200 flex items-center gap-3">
                        <span
                            class="bg-slate-900 text-white text-sm font-mono font-bold w-8 h-8 rounded-md flex items-center justify-center">04</span>
                        <div>
                            <h2 class="text-base font-bold text-slate-800 uppercase">Financial Information</h2>
                            <p class="text-sm text-slate-500">ข้อมูลทางการเงิน</p>
                        </div>
                    </div>
                    <div class="p-5 flex flex-col gap-4">
                        <div class="form-control">
                            <label class="label py-1"><span
                                    class="label-text text-sm font-semibold text-slate-700">Contract Value มูลค่าของสัญญา
                                    (บาท)</span></label>
                            <input type="number" step="0.01" min="0" id="reg-value" name="contract_value"
                                placeholder="0.00" class="input input-bordered text-base w-full text-right font-mono" />
                        </div>
                        <div class="form-control">
                            <label class="label py-1"><span
                                    class="label-text text-sm font-semibold text-slate-700">Payment Terms
                                    (เงื่อนไขการชำระเงิน)</span></label>
                            <textarea id="reg-payment-terms" name="payment_terms" rows="3" placeholder="ระบุเงื่อนไขการชำระเงิน..."
                                class="textarea textarea-bordered text-base w-full"></textarea>
                        </div>
                    </div>
                </div>

                <div class="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                    <div class="bg-slate-50 px-5 py-3.5 border-b border-slate-200 flex items-center gap-3">
                        <span
                            class="bg-slate-900 text-white text-sm font-mono font-bold w-8 h-8 rounded-md flex items-center justify-center">05</span>
                        <div>
                            <h2 class="text-base font-bold text-slate-800 uppercase">Contract Administration</h2>
                            <p class="text-sm text-slate-500">ข้อมูลการบริหารสัญญา</p>
                        </div>
                    </div>
                    <div class="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div class="form-control">
                            <label class="label py-1"><span
                                    class="label-text text-sm font-semibold text-slate-700">Contract Owner
                                    (ผู้รับผิดชอบสัญญา)</span></label>
                            <input type="text" id="reg-owner-name" name="owner_name"
                                class="input input-bordered text-base w-full" />
                        </div>
                        <div class="form-control">
                            <label class="label py-1"><span class="label-text text-sm font-semibold text-slate-700">Owner
                                    Department (แผนกเจ้าของสัญญา)</span></label>
                            <input type="text" id="reg-owner-org" name="owner_org_name"
                                class="input input-bordered text-base w-full" />
                        </div>
                        <div class="form-control sm:col-span-2">
                            <label class="label py-1"><span
                                    class="label-text text-sm font-semibold text-slate-700">Location of Original Contract
                                    Storage (สถานที่จัดเก็บต้นฉบับ)</span></label>
                            <input type="text" id="reg-storage" name="storage_location"
                                class="input input-bordered text-base w-full" />
                        </div>
                        <div class="form-control">
                            <label class="label py-1"><span
                                    class="label-text text-sm font-semibold text-slate-700">Electronic Copy Available
                                    (Y/N)</span></label>
                            <select id="reg-elec-copy" name="has_elec_copy"
                                class="select select-bordered text-base w-full s2">
                                <option value="Y">YES</option>
                                <option value="N">NO</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {{-- 06: Upload Documents & Description --}}
            <div class="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                <div class="bg-slate-50 px-5 py-3.5 border-b border-slate-200 flex items-center gap-3">
                    <span
                        class="bg-slate-900 text-white text-sm font-mono font-bold w-8 h-8 rounded-md flex items-center justify-center">06</span>
                    <div>
                        <h2 class="text-base font-bold text-slate-800 uppercase">Upload Document (PDF) &amp; Description
                        </h2>
                        <p class="text-sm text-slate-500">อัปโหลดเอกสารประกอบสัญญา (รองรับไฟล์ .pdf)</p>
                    </div>
                </div>
                <div class="p-5 flex flex-col gap-4">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div class="form-control">
                            <label class="label py-1"><span class="label-text text-sm font-semibold text-slate-700">1.
                                    Preliminary Contract Checklist (PDF)</span></label>
                            <input type="file" name="file_checklist" accept="application/pdf"
                                class="file-input file-input-bordered text-sm w-full" />
                        </div>
                        <div class="form-control">
                            <label class="label py-1"><span class="label-text text-sm font-semibold text-slate-700">2.
                                    Contract Review Form (PDF)</span></label>
                            <input type="file" name="file_review_form" accept="application/pdf"
                                class="file-input file-input-bordered text-sm w-full" />
                        </div>
                        <div class="form-control">
                            <label class="label py-1"><span class="label-text text-sm font-semibold text-slate-700">3.
                                    Contract / สัญญา (PDF) <span class="text-rose-500">*</span></span></label>
                            <input type="file" name="file_contract" accept="application/pdf"
                                class="file-input file-input-bordered text-sm w-full" />
                        </div>
                        <div class="form-control">
                            <label class="label py-1"><span class="label-text text-sm font-semibold text-slate-700">4.
                                    Supporting Documents (if any)</span></label>
                            <input type="file" name="file_supporting[]" accept="application/pdf" multiple
                                class="file-input file-input-bordered text-sm w-full" />
                        </div>
                    </div>

                    <div class="form-control">
                        <label class="label py-1"><span
                                class="label-text text-sm font-semibold text-slate-700">Description Details
                                (รายละเอียด/หมายเหตุอื่นของสัญญา)</span></label>
                        <textarea id="reg-description" name="description" rows="3" placeholder="ระบุรายละเอียดเพิ่มเติม (ถ้ามี)..."
                            class="textarea textarea-bordered text-base w-full"></textarea>
                    </div>
                </div>
            </div>

            {{-- Form Actions --}}
            <div class="flex flex-wrap items-center justify-end gap-3">
                <button type="button" id="btn-save-draft" class="btn btn-outline btn-md text-sm gap-2">
                    <i class="icofont-save"></i>
                    <span>Save Draft</span>
                </button>
                <button type="submit" id="btn-submit-contract" class="btn btn-primary btn-md text-sm gap-2">
                    <i class="icofont-paper-plane"></i>
                    <span>Submit for Legal Review</span>
                </button>
            </div>
        </form>
    </div>
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/contract_register.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection
