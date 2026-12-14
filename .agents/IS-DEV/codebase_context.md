# Codebase Context — `IS-DEV` & `FORM-1` Modules

เอกสารสรุปสถาปัตยกรรม โครงสร้างไฟล์ การไหลของข้อมูล (Data & Workflow) และ API สำหรับโมดูล **`IS-DEV`** (Computer Program Requisition Form) และ **`FORM-1`** (Annual Development Outline Sheet / `IS-FORM1`) ในโปรเจกต์ `form` (AMEC Webflow Form)

---

## 1. Overview & Relationship (`IS-DEV` vs `FORM-1`)

`IS-DEV` และ `FORM-1` **ใช้สถาปัตยกรรมร่วมกันทั้งหมด** โดยแชร์ PHP Trait, Blade Views, JS Core Logic, API Backend และ Report เดียวกัน แยกความแตกต่างด้วย Configuration ที่ส่งเข้า Controller และ Rspack Entry:

| หัวข้อ | `IS-DEV` | `FORM-1` (`IS-FORM1`) |
| :--- | :--- | :--- |
| **ชื่อฟอร์ม (Form Master)** | `IS-DEV` — Computer Program Requisition Form | `IS-FORM1` — Development Outline Sheet |
| **คำอธิบาย** | แบบฟอร์มขอพัฒนา / ปรับปรุงโปรแกรมคอมพิวเตอร์ | แบบฟอร์มขอพัฒนา / ปรับปรุงโปรแกรมคอมพิวเตอร์ประจำปี |
| **Controller** | `application/controllers/isform/IS-DEV/Form.php` | `application/controllers/isform/FORM-1/Form.php` |
| **URL Route** | `/isform/IS-DEV/form/main`, `/isform/IS-DEV/form/show` | `/isform/FORM-1/form/main`, `/isform/FORM-1/form/show` |
| **`CATEGORY` Value** | `2` (Ad-hoc / Requisition) | `1` (Annual Plan — บังคับ `fixedCategory: 1`) |
| **Request Types (`JOBTYPE`)** | `1`–`5` (ทั้งหมด) | `1`–`2` เท่านั้น (`maxRequestType: 2`, ซ่อนและ disable `3`–`5`) |
| **Blade Views** | `application/views/isform/IS-DEV/*` | ใช้ `application/views/isform/IS-DEV/*` ร่วมกัน |
| **Rspack Entry (Create/Edit)** | `devForm` → `assets/script/isform/IS-DEV/index.js` | `annualForm` → `assets/script/isform/FORM-1/index.js` |
| **Rspack Entry (View/Approve)** | `devFormView` → `assets/script/isform/IS-DEV/view.js` | `annualFormView` → `assets/script/isform/FORM-1/view.js` |
| **Overview Report** | `/isform/IS-DEV/report/main` (`devFormReport`) — รวมข้อมูลทั้ง `IS-DEV` และ `IS-FORM1` | ดูรวมใน Report ของ `IS-DEV` |

> **ข้อควรระวัง:** เนื่องจาก `FORM-1` แชร์ View และ JS Core ของ `IS-DEV` การแก้ไขไฟล์ภายใต้ `application/views/isform/IS-DEV/` หรือ `assets/script/isform/IS-DEV/` จะส่งผลกับทั้ง 2 โมดูลพร้อมกัน

---

## 2. Directory & File Map

### 2.1 PHP Controllers (CodeIgniter — Routing, Session & Blade Rendering Only)
- `application/controllers/isform/IS-DEV/IsDevFormTrait.php` — Trait กลางสำหรับ `main()`, `show()`, `getFormIsDev()`, และ `isDraftEditable()`
- `application/controllers/isform/IS-DEV/Form.php` — Controller ของ `IS-DEV` (`formname = 'IS-DEV'`, `category = 2`, `debug = true`)
- `application/controllers/isform/FORM-1/Form.php` — Controller ของ `FORM-1` (`formname = 'IS-FORM1'`, `category = 1`, `createScript = 'annualForm'`, `viewScript = 'annualFormView'`)
- `application/controllers/isform/IS-DEV/Report.php` — Controller หน้า Overview Report (`index()`, `main()`) ส่ง `EMPNO` จาก Session หรือ `?empno=` ไปยัง view `isform/IS-DEV/report`

### 2.2 Blade Views (`application/views/isform/IS-DEV/`)
ใช้ `.webform-theme` + Tailwind CSS + DaisyUI และแบ่งเป็น Partial ตามหลัก Modular Views:

```text
application/views/isform/IS-DEV/
├── create.blade.php                 # Layout สร้าง/แก้ไข (extends layouts/webflowTemplate)
├── create/
│   ├── request-detail.blade.php     # Section 01: System, Request Type, Program Name, Title, Detail, Attachments
│   ├── expected-outcome.blade.php   # Section 02: Objective, ROI Payback Years, Spec Confirm Plan, Workflows, Benefit Table
│   ├── table-benefit.blade.php      # โครงตาราง Benefit (#table-benefit) ที่ render แถวผ่าน JS
│   ├── efficiency-gains.blade.php   # Section 03: Labor Table (#table-labor) — ใช้ร่วมใน show.blade.php (ส่ง ['view' => true])
│   └── investment.blade.php         # Section 04: Investment Table (#table-investment) — ใช้ร่วมใน show.blade.php (ส่ง ['view' => true])
├── show.blade.php                   # Layout ดู/อนุมัติ (extends layouts/webflowTemplate)
├── show/
│   ├── request-detail.blade.php     # Section 01 แบบ read-only (.map-data)
│   ├── expected-outcome.blade.php   # Section 02 แบบ read-only (.map-data + #table-benefit)
│   ├── sem-approver.blade.php       # Section เปลี่ยนผู้อนุมัติ Step 01 (แสดงเฉพาะ CEXTDATA=03)
│   └── developer.blade.php          # Section มอบหมาย IS-Developer + แบนเนอร์ FORM-2 + ลิงก์ FORM-3 (แก้ไขได้เฉพาะ CEXTDATA=01)
├── roi.blade.php                    # แถบสรุป ROI (#roi-total-kb, #roi-total-full, #roi-total-year)
├── report.blade.php                 # Layout หน้า Overview Report (extends layouts/template)
└── report/
    ├── header.blade.php             # หัวหน้า Report + Scope Badge + ปุ่ม Export Excel
    ├── kpi.blade.php                # การ์ด KPI 6 ใบ (คลิกกรอง client-side)
    ├── filter.blade.php             # ฟอร์มกรองข้อมูล (Keyword, Plan Year, Source, Type, Status, Spec Status, Div/Dept, Dev, Date, CST)
    ├── table.blade.php              # Tab 1: DataTable รายการคำขอ (#isdev-report-table)
    ├── summary.blade.php            # Tab 2: Status Badges + ตารางสรุปตาม Department & ROI
    └── detail-modal.blade.php       # Modal แสดงรายละเอียดเต็ม (#isdev-detail-modal) รวมสถานะ FORM-2, Developer, ROI
```

### 2.3 JavaScript Modules (`assets/script/isform/`)
ลงทะเบียน Rspack Entry ที่ `assets/script/isform/entry.js`:
- `devForm` → `assets/script/isform/IS-DEV/index.js`
- `devFormView` → `assets/script/isform/IS-DEV/view.js`
- `devFormReport` → `assets/script/isform/IS-DEV/report/index.js`
- `annualForm` → `assets/script/isform/FORM-1/index.js`
- `annualFormView` → `assets/script/isform/FORM-1/view.js`

โครงสร้างโมดูลภายใน `assets/script/isform/IS-DEV/`:
- `index.js` / `view.js` — Thin entry points เรียก `initDevCreateForm()` / `initDevViewForm()` พร้อม `defaultFormMst`
- `FORM-1/index.js` / `FORM-1/view.js` — Thin entry points เรียก `initDevCreateForm({ defaultFormMst, fixedCategory: 1, maxRequestType: 2 })` และ `initDevViewForm({ defaultFormMst })`
- `form-create.js` — Lifecycle หน้า Create/Edit: init header/select2/flatpickr/tables, event handlers, validation (`verifyForm`, `verifyROI`), build `FormData`, Save Draft / Submit, และ `redirectAfterSave()`
- `form-view.js` — Lifecycle หน้า View/Approve: โหลดข้อมูลฟอร์ม, redirect draft owner, render header/flow/approval buttons, populate `.map-data`, init `step01-approver` & `developer`, และ `handleFormAction()`
- `data.js` — API callers (`getObjectiveMst`, `getDeviceMst`, `getPositionMst`, `getLaborcost`, `getFormIsDev`, `createFormIsDev`, `updateFormIsDev`, `addDeveloperIsDev`, `deleteDeveloperIsDev`, `autoCreateForm2FromForm1`, `getForm2ByForm1`, `autoCreateForm3FromForm1`, `getForm3ByForm1`) และฟังก์ชันคำนวณ/render ตาราง Benefit (`renderBenefitTable`, `fillBenefitTable`, `collectBenefitData`, `totalBenefit`, `totalLabor`, `totalInvestment`)
- `shared.js` — Constants (`DEFAULT_FORM_MST`, `REQUEST_TYPE_LABELS`, `TARGET_APPROVER_DEPT='050601'`, `TARGET_APPROVER_POS='30'`, `ACTIVE_APPROVER_CEXTDATA='03'`, `TARGET_STEP_CEXTDATA='01'`), helpers (`getFormKeys`, `getFormQueryPayload`, `renderFormHeaderAndInfo`, `toggleRoiSection`, `recalculateTotals`, `getActiveApprovalContext`, `loadDepartmentUsers`, `renderAttachments`)
- `benefit.js` — `DEFAULT_BENEFIT_MASTER` (8 รายการมาตรฐาน, `BENEFIT_ID: 3` เป็น `IS_AUTO: 1` สำหรับ Labor Cost)
- `labor.js` — DataTable + Select2 สำหรับ `#table-labor` (กรองตำแหน่ง `30 < SPOSCODE < 80`)
- `investment.js` — DataTable + Select2 สำหรับ `#table-investment` (ดึงอุปกรณ์และ `STANDARD_COST`)
- `step01-approver.js` — เปลี่ยนผู้อนุมัติขั้นตอน `CEXTDATA = '01'` เมื่อผู้อนุมัติปัจจุบันอยู่ที่ `CEXTDATA = '03'`
- `developer.js` — จัดการตาราง IS-Developer Assignment (`CEXTDATA = '01'`), auto-create `FORM-2` / `FORM-3`, และแสดงสถานะลิงก์
- `report/index.js`, `report/data.js`, `report/render.js`, `report/export.js` — State, API fetch, UI rendering (Scope, KPI, DataTable, Summary Tab, Detail Modal), และ Export Excel

### 2.4 Playwright E2E Tests
- `tests/isform/IS-DEV/form.spec.js` — ครอบคลุม Create, Edit Draft, ROI/Benefit/Labor/Investment calculation, Negative benefit, Show, Step 03 approver change, Step 01 developer assignment, และ Real API integration
- `tests/isform/IS-DEV/report.spec.js` — ครอบคลุม KPI, DataTable, Summary Tab, Detail Modal, และ Scope-based filter visibility (`ALL` vs `DEPARTMENT`)
- `tests/isform/FORM-1/form.spec.js` — ครอบคลุม `CATEGORY=1`, `maxRequestType=2`, Create Submit, และ Save Draft

---

## 3. Request Lifecycle & Mode Resolution

`IsDevFormTrait::main()` ตัดสินใจเลือก View และ Mode ดังนี้:
1. **Create Mode (`mode = 1`)**: ไม่มี `NRUNNO` หรือ `NRUNNO == 0` → render `isform/IS-DEV/create`
2. **Draft Edit Mode (`mode = 2`)**: มี `NRUNNO != 0` และเข้าเงื่อนไขใดเงื่อนไขหนึ่ง:
   - `isDraftEditable($form, $EMPNO)` เป็นจริง: (`STATUS === '0'` หรือ `'draft'` หรือ `CST === '0'`) **และ** `EMPNO === INPUTBY` (หรือ `VINPUTER`)
   - หรือ backend search คืนค่าว่าง (`empty($form)`) แต่มี query `?mode=2` (`$forceEditMode`)
   → render `isform/IS-DEV/create` (`initEditForm()` จะโหลดข้อมูลเดิมมาเติม)
3. **View / Approval Mode**: กรณีอื่นทั้งหมดที่มี `NRUNNO != 0` → render `isform/IS-DEV/show`
   - ฝั่ง JS (`form-view.js`) มี `redirectDraftOwnerToEdit()` เป็น safety net เพิ่มเติม หากพบว่าเป็น Draft ของเจ้าของบน `/main` และยังไม่มี `mode=2` จะ redirect ไป `?mode=2` ให้อัตโนมัติ
4. **`show()`**: render `isform/IS-DEV/show` โดยตรง (`mode = 2`)

หลัง Save Draft หรือ Submit สำเร็จ `redirectAfterSave()` จะอัปเดต query params (`no`, `orgNo`, `y`, `y2`, `runno`, `empno`, และ `mode=2` เฉพาะ Draft) แล้ว `window.location.replace()`

---

## 4. Form Data Model, ROI Logic & Validation

### 4.1 Request Types (`JOBTYPE`) & ROI Visibility
- `1`: New Program/Additional Request
- `2`: Modify Program
- `3`: Fixed Error Program
- `4`: Data Change
- `5`: Search Data

**Rule:** `toggleRoiSection(jobType)` จะซ่อน `.form-roi` (Section 02, 03, 04 และ ROI Summary) เมื่อ `String(jobType) >= '3'` และข้าม `verifyROI()` ตอน Submit ส่วน `FORM-1` กำหนด `maxRequestType: 2` จึงแสดง ROI เสมอ

### 4.2 Calculation Formulas
- **Labor Table (`#table-labor`)**:
  - เลือก `POSITION` → ค้นหา `COST` จาก `/form/is/is-dev/laborcost/all` โดยเทียบ `FYEAR == ปีปัจจุบัน` และ `POSITION`
  - `totalTime = present - future`, `totalCost = totalTime * cost`
  - ซิงก์ผลรวมอัตโนมัติเข้าแถว `Labor Cost` (`BENEFIT_ID = 3`, `IS_AUTO = 1`) ในตาราง Benefit โดยหาร `1000` (แปลงเป็น KBath): `#labor-present-benefit`, `#labor-future-benefit`, `#labor-total-benefit`
- **Investment Table (`#table-investment`)**:
  - เลือก `DEVICE` → ดึง `STANDARD_COST`, `deviceTotal = qty * price`
- **Benefit Table (`#table-benefit`) & ROI**:
  - แต่ละแถว: `subtotal = presentCost - futureCost` (หน่วย KBath)
  - `investKB = totalInvestment() / 1000`
  - `roi = (totalBenefit - investKB) / roiYears` (หน่วย `KBath/Year`)

### 4.3 Validation Rules (Submit Only — Draft Skips Validation)
- **`verifyForm()`**: ตรวจ `.req-1` (`SYSTEMNAME`, `TITLE`, `PURPOSE`) และ `#detail-count` ต้องมากกว่า 0
- **`verifyROI()`** (เมื่อ `JOBTYPE < 3`):
  - หาก `OBJECTIVE == '8'` (Other) จะปลด `readonly` และเพิ่ม `.req-2` ให้ `#req-objective-other`
  - ตรวจ `.req-2` (`OBJECTIVE`, `ROI_RETURN`, `SPEC_CONFIRM_PLAN`, `CURRENT_WORKFLOW`, `EXPECTED_WORKFLOW`)
  - ตรวจ `#current-workflow-count` และ `#expected-workflow-count` > 0 และ `#roi-total-full` != 0
  - ตัวนับอักขระ `.text-comment` จะเน้นสีแดงเมื่อความยาว `< 250` หรือ `> 1000` (ไม่บล็อกการ submit แต่เตือนสายตา)

### 4.4 Submission Payload (`FormData`)
ส่งแบบ `multipart/form-data` ไปยัง `/form/is/is-dev/create` (สร้างใหม่) หรือ `/form/is/is-dev/update` (แก้ไขเมื่อ `MODE == '2'` หรือ `NRUNNO > 0`):
- Keys: `NFRMNO`, `VORGNO`, `CYEAR`, (`CYEAR2`, `NRUNNO` ตอน update), `INPUTBY`, `REQBY`, `REQ_PIC`, `REQ_ORG` (เลือก `SSECCODE` → `SDEPCODE` → `SDIVCODE` ที่ไม่ใช่ `'00'`), `REQ_DATE`, `JOBTYPE`, `VREMARK`, `DRAFT='1'` (เฉพาะ Draft)
- Mapped fields (`[data-map]`): `CATEGORY`, `PLANYEAR`, `STATUS` (`'0'` Draft / `'1'` Submit), `SYSTEMNAME`, `TITLE`, `PURPOSE`, `OBJECTIVE`, `OBJECTIVE_OTHER`, `ROI_RETURN`, `SPEC_CONFIRM_PLAN`, `CURRENT_WORKFLOW`, `EXPECTED_WORKFLOW`
- System flags: `SYSTEM_TYPE` (`'1'` ถ้าเลือก AS400 มิฉะนั้น `'2'`), `AS400='1'`, `WINDOWS='1'`
- Nested arrays: `benefit[i][BENEFIT_TYPE|BENEFIT_CURRENT|BENEFIT_AFTER]`, `manhours[i][POSITION|COST|HOURS_PRESENT|HOURS_AFTER]`, `invest[i][DEVICE|QTY|PRICE]` (ส่งเฉพาะเมื่อ total > 0)
- Files: `files[]` (ไฟล์ใหม่) และ `DELETE_FILES[]` (รายการ `FILE_ID` ที่ผู้ใช้กดลบในโหมด Edit)

---

## 5. Approval Workflow & Downstream Integration (`FORM-2` / `FORM-3`)

หน้า `show.blade.php` ใช้ `getActiveApprovalContext(form, empNo)` ตรวจสอบสถานะการอนุมัติ (`CST === '1'`, step ที่ `CSTEPST === '3'`, และ `EMPNO` ตรงกับ `VAPVNO` หรือ `VREPNO`):

1. **Step `CEXTDATA = '03'` — Change Step 01 Approver (`step01-approver.js`)**:
   - แสดง `#step01-approver-section` ให้เปลี่ยนผู้อนุมัติของ step ที่มี `CEXTDATA = '01'`
   - โหลดรายชื่อผู้มีสิทธิ์จากแผนก `050601` ตำแหน่ง `30` (`loadDepartmentUsers({ dept: '050601', pos: '30' })`)
   - หาผู้รักษาการผ่าน `getRepresent()` แล้วอัปเดตผ่าน `updateFlow()`
   - ก่อนกด Approve จะเรียก `syncStep01ApproverBeforeApprove()` เพื่อบันทึกค่าที่เลือกค้างไว้ให้อัตโนมัติ

2. **Step `CEXTDATA = '01'` — IS-Developer Assignment (`developer.js`)**:
   - แสดง `#step01-developer-section` (แก้ไขได้เฉพาะ approver ที่ `CEXTDATA = '01'`; กรณีอื่นแสดงแบบ read-only หากมี developer แล้ว)
   - โหลดรายชื่อ candidate จากแผนก `050601` ทุกตำแหน่ง
   - **Validation ก่อน Approve**: `validateDeveloperAssignmentBeforeApprove()` บังคับต้องมีผู้รับผิดชอบอย่างน้อย 1 คน
   - **Auto-create Downstream Forms เมื่อเพิ่ม Developer (`#btn-add-developer`)**:
     - บันทึก developer ด้วย `POST /form/is/is-dev/assignment/add` (รัน `DEV_SEQ = maxSeq + 1`)
     - หากยังไม่มี `FORM-2` หรือ `FORM-2.STATUS !== '2'` → เรียก `POST /form/is/is-form2/auto-create` เพื่อสร้าง **FORM-2 (Specification Confirmation)** แบบ Draft (idempotent) และแสดงแบนเนอร์ `#form1-form2-banner`
     - หาก `FORM-2` ยืนยัน Spec แล้ว (`STATUS === '2'`) → เรียก `POST /form/is/is-form3/auto-create` (ส่ง `REF_DEV_SEQ`) เพื่อสร้าง **FORM-3 (Programmer Work Schedule)** แบบ Draft ให้ developer คนใหม่ทันที
     - แสดงสถานะและลิงก์ `FORM-3` รายคนในคอลัมน์ `FORM-3 Schedule` ของ `#table-dev-assignment`

3. **Standard Approve / Reject**:
   - เรียก `doaction({ ...getFormQueryPayload(), ACTION, REMARK })` จาก `@amec/webasset/api/webform` → สำเร็จแล้วเรียก `redirectWebflow()`

---

## 6. Overview Report (`IS-DEV/Report`)

หน้า `/isform/IS-DEV/report/main` (`assets/script/isform/IS-DEV/report/*`) แสดงภาพรวมทั้ง `IS-DEV` (`CATEGORY=2`) และ `IS-FORM1` (`CATEGORY=1`) ผ่าน `POST /form/is/is-dev/report`:

- **Scope-Based Access Control** (คำนวณจาก Backend ตาม `EMPNO`):
  - `ALL` (IS Developer): เห็นทุก Division/Department, Dropdown Division → Department cascade กันได้
  - `DIVISION` (ผู้บริหารระดับสายงาน): แสดง Division แบบ disabled (ล็อกตามสายงาน), กรอง Department ภายในสายงานได้
  - `DEPARTMENT` (ผู้ใช้ทั่วไป): ซ่อนและ disable ทั้ง Division และ Department filter
- **KPI Quick Filter Cards**: `all`, `pending`, `inProgress`, `completed`, `overdue`, `specUnconfirmed` — คลิกเพื่อกรอง `state.allRows` ฝั่ง client ทันทีโดยไม่ต้องยิง API ใหม่
- **2 View Tabs**:
  - **Request List**: DataTable (`#isdev-report-table`, 15 แถว/หน้า) แสดง Form No. (ลิงก์เปิด `FORM-1` หรือ `IS-DEV` ตาม `CATEGORY`), Source Badge, System & Subject, Job Type, Dept/Requester, Developers, Dev Schedule (Plan/Actual), IS-DEV Status (+ `OVERDUE`), Spec Confirm (Form 2 + ลิงก์เปิด `FORM-2`), Form Flow (`CST`), และปุ่ม `Detail`
  - **Department & ROI Summary**: สรุปจำนวนตาม `ISDEV_STATUS` และตารางสรุปตามแผนก (จำนวนฟอร์ม, Plan/Actual Hours, Labor Saved, Saving/Investment/Net Benefit หน่วย KBath + Grand Total)
- **Detail Modal (`#isdev-detail-modal`)**: แสดงรายละเอียดคำขอ, สถานะ Spec Confirmation (Form 2) พร้อม Checklist ที่ขาดและผู้เซ็นฝั่ง User/IS, ตาราง Developer, และสรุป ROI
- **Excel Export (`export.js`)**: ใช้ `defaultExcel` + `exportExcel` จาก `@amec/webasset/excel` ส่งออก 29 คอลัมน์ ชื่อไฟล์ `IS_DEV_FORM1_Report_YYYYMMDD_HHmm`

---

## 7. External API Endpoints Reference

| Endpoint | Method | Consumer | หน้าที่ |
| :--- | :--- | :--- | :--- |
| `${APP_APIPHP}/form/is/is-dev/search` | `POST` | `IsDevFormTrait.php` | เช็กสถานะ Draft ฝั่ง Server เพื่อเลือก Create/Edit หรือ Show |
| `${APP_API}/form/is/is-dev/search` | `POST` | `data.js` (`getFormIsDev`) | ดึงข้อมูลฟอร์ม `IS-DEV` / `FORM-1` พร้อม relations (`form`, `benefit`, `manhours`, `invest`, `files`, `developers`) |
| `${APP_API}/form/is/is-dev/create` | `POST` | `data.js` (`createFormIsDev`) | สร้างฟอร์มใหม่ (Draft หรือ Submit, `multipart/form-data`) |
| `${APP_API}/form/is/is-dev/update` | `POST` | `data.js` (`updateFormIsDev`) | อัปเดตฟอร์ม Draft / ส่ง Submit (`multipart/form-data`) |
| `${APP_API}/form/is/is-dev/objective/all` | `GET` | `data.js` (`getObjectiveMst`) | Master Objective dropdown |
| `${APP_API}/form/is/is-dev/device/all` | `GET` | `data.js` (`getDeviceMst`) | Master อุปกรณ์และ `STANDARD_COST` |
| `${APP_API}/form/is/is-dev/laborcost/all` | `GET` | `data.js` (`getLaborcost`) | อัตราค่าแรงต่อชั่วโมงตาม `FYEAR` และ `POSITION` |
| `${APP_API}/amec/pposition/all` | `GET` | `data.js` (`getPositionMst`) | Master ตำแหน่งงาน (กรอง `30 < SPOSCODE < 80` ใน `labor.js`) |
| `${APP_API}/form/is/is-dev/assignment/add` | `POST` | `data.js` (`addDeveloperIsDev`) | เพิ่มผู้รับผิดชอบ (`DEV_SEQ`, `DEV_PIC`, แผนเวลา) |
| `${APP_API}/form/is/is-dev/assignment/delete` | `POST` | `data.js` (`deleteDeveloperIsDev`) | ลบผู้รับผิดชอบตาม `DEV_SEQ` |
| `${APP_API}/form/is/is-form2/auto-create` | `POST` | `data.js` (`autoCreateForm2FromForm1`) | สร้าง FORM-2 (Draft Spec Confirmation) อัตโนมัติ |
| `${APP_API}/form/is/is-form2/by-form1` | `POST` | `data.js` (`getForm2ByForm1`) | ดึง FORM-2 ที่ผูกกับฟอร์มนี้ |
| `${APP_API}/form/is/is-form3/auto-create` | `POST` | `data.js` (`autoCreateForm3FromForm1`) | สร้าง FORM-3 (Draft Work Schedule) อัตโนมัติเมื่อ FORM-2 Confirmed |
| `${APP_API}/form/is/is-form3/by-form1` | `POST` | `data.js` (`getForm3ByForm1`) | ดึงรายการ FORM-3 ที่ผูกกับแต่ละ `REF_DEV_SEQ` |
| `${APP_API}/form/is/is-dev/report` | `POST` | `report/data.js` (`fetchIsDevReport`) | ดึงข้อมูล Overview Report (`scope`, `kpi`, `byStatus`, `byDepartment`, `rows`, `filterOptions`) |

นอกจากนี้ยังใช้ shared helpers จาก `@amec/webasset`: `searchUser` (`api/amec`), `doaction` / `updateFlow` (`api/webform`), `getRepresent` (`api/rep`), `downloadOrOpenFile` (`api/file`), และ `displayEmpInfo` (`indexDB`)

---

## 8. Build, Test & Development Guidelines

### Build Commands
```bash
npm run build:js     # Compile Rspack bundles (devForm, devFormView, devFormReport, annualForm, annualFormView)
npm run build:css    # Compile Tailwind / webform.css
npm run build        # Build ทั้ง CSS และ JS
```

### Verification Commands (Playwright)
```bash
npx playwright test tests/isform/IS-DEV/form.spec.js
npx playwright test tests/isform/IS-DEV/report.spec.js
npx playwright test tests/isform/FORM-1/form.spec.js
```

### Key Gotchas for Contributors & AI Agents
1. **Shared Core**: `FORM-1` ไม่มี view folder ของตัวเอง — ใช้ `application/views/isform/IS-DEV/` และ `assets/script/isform/IS-DEV/` ร่วมกันทั้งหมด ควรรัน test ทั้ง `IS-DEV` และ `FORM-1` หลังแก้ไขทุกครั้ง
2. **UI Widgets**: ใช้ `@amec/webasset` (`setSelect2`, `setDatePicker`, `createTable`, `showMessage`, `defaultExcel`/`exportExcel`) ห้ามสร้าง widget ซ้ำเอง
3. **Hardcoded Org/Step Constants** (`shared.js`):
   - `TARGET_APPROVER_DEPT = '050601'` (IS Development Dept.)
   - `TARGET_APPROVER_POS = '30'` (Section Manager)
   - `ACTIVE_APPROVER_CEXTDATA = '03'` (สิทธิ์เปลี่ยนผู้อนุมัติ Step 01)
   - `TARGET_STEP_CEXTDATA = '01'` (สิทธิ์มอบหมาย Developer + Auto-create FORM-2/3)
4. **No PHP Data APIs**: ฝั่ง PHP (`Form.php`, `IsDevFormTrait.php`, `Report.php`) ทำหน้าที่ render view และ routing เท่านั้น (ยกเว้น `getFormIsDev` ใน Trait ที่ใช้เช็ก Draft mode ก่อน render) การดึง/บันทึกข้อมูลทั้งหมดต้องทำผ่าน JS เรียก External API (`process.env.APP_API`)
