# Codebase Context — `FORM-2` (`IS-FORM2`) Module

เอกสารสรุปสถาปัตยกรรม โครงสร้างไฟล์ การไหลของข้อมูล (Data & Workflow) และ API สำหรับโมดูล **`FORM-2`** (`IS-FORM2` — Specification Confirmation) ในโปรเจกต์ `form` (AMEC Webflow Form)

---

## 1. Overview & Role in the Development Pipeline

`FORM-2` (`IS-FORM2`) คือ **แบบฟอร์มสรุปและยืนยันรายละเอียดความต้องการ (Specification Confirmation)** ทำหน้าที่เป็น **Definition of Ready (DoR) & Dual Sign-Off Gate** คั่นกลางระหว่าง `IS-DEV` / `FORM-1` (คำขอพัฒนาโปรแกรม) และ `FORM-3` (ตารางการทำงานของโปรแกรมเมอร์)

| หัวข้อ | รายละเอียด |
| :--- | :--- |
| **ชื่อฟอร์ม (Form Master)** | `IS-FORM2` — Specification Confirmation |
| **คำอธิบาย** | แบบฟอร์มสรุปและยืนยันรายละเอียดความต้องการ (Spec Confirmation อ้างอิง `FORM-1` / `IS-DEV`) |
| **Controller** | `application/controllers/isform/FORM-2/Form.php` |
| **URL Route** | `/isform/FORM-2/form/main`, `/isform/FORM-2/form/show` |
| **Blade Views** | `application/views/isform/FORM-2/*` |
| **Rspack Entry (Edit Draft)** | `form2Edit` → `assets/script/isform/FORM-2/index.js` |
| **Rspack Entry (View / Sign-Off)** | `form2View` → `assets/script/isform/FORM-2/view.js` |
| **Upstream Trigger** | ถูกสร้างอัตโนมัติแบบ Draft (`POST /form/is/is-form2/auto-create`) จากหน้า `IS-DEV` / `FORM-1` (`assets/script/isform/IS-DEV/developer.js`) เมื่อมีการมอบหมาย Developer ที่ Step `CEXTDATA = '01'` |
| **Downstream Trigger** | เมื่อผ่าน Dual Sign-Off ครบทั้งฝั่ง User และฝั่ง IS (`STATUS = '2'`) ระบบ Backend จะอัปเดตสถานะบน `FORM-1` / `IS-DEV` และสร้าง `FORM-3` (Draft) ให้ Developer ทุกคนโดยอัตโนมัติ |

---

## 2. Directory & File Map

### 2.1 PHP Controller (CodeIgniter — Routing, Session & Blade Rendering Only)
- `application/controllers/isform/FORM-2/Form.php` — ใช้ trait `formmst` (`$formname = 'IS-FORM2'`, `$viewDir = 'isform/FORM-2'`), มีเมธอด:
  - `main()` — ตรวจสอบ `NRUNNO` และสิทธิ์แก้ไข Draft ผ่าน `getForm2()` + `isDraftEditable()` เพื่อเลือกระหว่าง `create` หรือ `show`
  - `show()` — render หน้า `show` โดยตรง (`mode = 2`)
  - `getForm2($condition)` — ยิง `POST ${_ENV['APP_APIPHP']}/form/is/is-form2/search` เพื่อเช็กสถานะฝั่ง Server ก่อนเลือก View
  - `isDraftEditable($form, $empno)` — ตรวจว่าฟอร์มเป็น Draft และผู้เปิดอยู่ในรายชื่อผู้มีสิทธิ์แก้ไข

### 2.2 Blade Views (`application/views/isform/FORM-2/`)
ใช้ `.webform-theme` + Tailwind CSS + DaisyUI และแชร์ partial ระหว่าง `create` กับ `show` ด้วยพารามิเตอร์ `['view' => false|true]`:

```text
application/views/isform/FORM-2/
├── create.blade.php                     # Layout แก้ไข Draft Spec (extends layouts/webflowTemplate, โหลด form2Edit.js)
├── create/
│   ├── reference-form1.blade.php        # Section 01: ข้อมูลอ้างอิง FORM-1 (No., System, Title, Assigned Developers, ปุ่มเปิด FORM-1) — ใช้ร่วมใน show
│   ├── spec-details.blade.php           # Section 02: รายละเอียด Spec 7 ช่อง (In/Out-of-Scope, Input, Process, Output, Permission, Acceptance) — สลับ textarea / div ตาม $view
│   ├── attachments-checklist.blade.php  # Section 03: อัปโหลด/แสดงไฟล์แนบ และ Definition of Ready Checklist 5 ข้อ — ใช้ร่วมใน show
│   └── remark-actions.blade.php         # Section 04 (Edit): ช่อง Remark + ปุ่ม Save Draft และ Submit for Spec Sign-Off
├── show.blade.php                       # Layout ดูรายละเอียดและ Dual Sign-Off (extends layouts/webflowTemplate, โหลด form2View.js)
└── show/
    └── signoff-panel.blade.php          # Section 04 (View): การ์ดสถานะ Dual Sign-Off (User + IS), Remark, ปุ่ม Return/Confirm, และรายการ Linked FORM-3
```

### 2.3 JavaScript Modules (`assets/script/isform/FORM-2/`)
ลงทะเบียน Rspack Entry ที่ `assets/script/isform/entry.js`:
- `form2Edit` → `assets/script/isform/FORM-2/index.js`
- `form2View` → `assets/script/isform/FORM-2/view.js`

โครงสร้างไฟล์ภายใน `assets/script/isform/FORM-2/`:
- `index.js` — Lifecycle หน้า Edit Draft (`initEditPage`, `populateEditForm`, `validateBeforeSubmit`, `saveForm2`): โหลดข้อมูล Spec เดิม, จัดการไฟล์แนบ (เพิ่ม/ลบ), ตรวจ Validation ก่อน Submit, สร้าง `FormData` ส่ง `updateForm2`
- `view.js` — Lifecycle หน้า View & Dual Sign-Off (`initViewPage`, `populateViewFields`, `renderSignOffPanel`, `renderLinkedForm3`, `handleSignOff`): แสดงผลแบบ read-only, ควบคุมปุ่ม User/IS Sign-Off และ Return to Draft, โหลดรายการ `FORM-3` ที่ถูกสร้างเมื่อ `STATUS = '2'`, และ render `formFlowApproval` หากมี flow
- `data.js` — API callers (`searchForm2`, `updateForm2`, `confirmSpecForm2`, `getForm3ByForm1`)
- `shared.js` — Constant (`DEFAULT_FORM2_MST`) และ shared helpers (`escapeHtml`, `formatDateTime`, `getForm2Keys`, `setButtonLoading`, `setFeedback`, `renderForm2Header`, `renderReferenceForm1`, `updateChecklistProgress`, `renderAttachments`)

### 2.4 Cross-Module Consumers
- `assets/script/isform/IS-DEV/developer.js` + `IS-DEV/data.js` — เรียก `autoCreateForm2FromForm1()` และ `getForm2ByForm1()` เพื่อแสดงแบนเนอร์สถานะ `FORM-2` บนหน้า `IS-DEV` / `FORM-1`
- `assets/script/isform/IS-DEV/report/render.js` — แสดงสถานะ Spec Confirmation, Checklist ที่ขาด, ผู้เซ็นฝั่ง User/IS และลิงก์เปิด `FORM-2` ในหน้า Overview Report และ Detail Modal
- `assets/script/isform/FORM-3/shared.js` + `FORM-3/data.js` — เรียก `getForm2ByForm1()` เพื่อแสดงปุ่มลิงก์อ้างอิงกลับมายัง `FORM-2` (`#f3-ref-form2-link`) บนหน้า `FORM-3`

---

## 3. Request Lifecycle & Mode Resolution

`FORM-2/Form.php::main()` ตัดสินใจเลือก View ดังนี้:

1. **ไม่มี `NRUNNO` หรือ `NRUNNO == 0`**: render `isform/FORM-2/create` (`mode = 1`) — หมายเหตุ: `FORM-2` ถูกออกแบบให้สร้างผ่าน auto-create จาก `FORM-1`/`IS-DEV` เป็นหลัก หากเปิดโดยไม่มี `NRUNNO` หน้า JS จะ render เฉพาะ Header แล้วหยุดทำงาน
2. **มี `NRUNNO != 0` และเข้าเงื่อนไข Draft Editable (`mode = 2`)**: render `isform/FORM-2/create` เมื่อเข้าเงื่อนไขใดเงื่อนไขหนึ่ง:
   - `isDraftEditable($form, $EMPNO)` เป็นจริง:
     - สถานะเป็น Draft: `STATUS === '0'` หรือ `form.CST === '0'`
     - **และ** `$EMPNO` ตรงกับอย่างน้อย 1 ในรายชื่อผู้มีสิทธิ์:
       - `APPROVER_EMPNO`
       - `CREATED_BY`
       - `form.VINPUTER` / `form.VREQNO`
       - `form1.REQ_PIC`
       - `form1.developers[].DEV_PIC`
       - `form.flow[].VAPVNO`
   - หรือ `getForm2()` คืนค่าว่าง (`empty($form)`) แต่มี query `?mode=2` (`$forceEditMode`)
3. **กรณีอื่นทั้งหมดที่มี `NRUNNO != 0`**: render `isform/FORM-2/show` (หน้า Dual Sign-Off / Read-only)
4. **`show()`**: render `isform/FORM-2/show` โดยตรง (`mode = 2`)

---

## 4. Form Data Model, Readiness Checklist & Validation

### 4.1 Status Lifecycle (`STATUS`)

| ค่า `STATUS` | Badge Label (ใน `view.js`) | ความหมาย |
| :--- | :--- | :--- |
| `'0'` | `Draft` (`badge-warning`) | กำลังจัดทำ/แก้ไข Spec หรือถูก Return กลับมาจากขั้นตอน Sign-Off |
| `'1'` | `Waiting Dual Sign-Off` (`badge-info`) | ส่ง Spec แล้ว รอการยืนยันจากทั้งฝั่ง User และฝั่ง IS |
| `'2'` | `Spec Confirmed (Ready for Dev)` (`badge-success`) | ยืนยันครบทั้ง 2 ฝั่งแล้ว ล็อกฟอร์มและสร้าง `FORM-3` อัตโนมัติ |
| `'3'` | `Returned / Cancelled` (`badge-error`) | ถูกส่งกลับ / ยกเลิก |

### 4.2 Specification Fields (Section 02)

| Field Key | Input ID (Edit) / View ID | บังคับตอน Submit | คำอธิบาย |
| :--- | :--- | :---: | :--- |
| `SCOPE_IN` | `#f2-scope-in` / `#f2-scope-in-view` | Yes | ขอบเขตงานที่ตกลงพัฒนา (In-Scope) |
| `SCOPE_OUT` | `#f2-scope-out` / `#f2-scope-out-view` | No | ขอบเขตที่ไม่รวมในเฟสนี้ (Out-of-Scope) |
| `INPUT_SPEC` | `#f2-input-spec` / `#f2-input-spec-view` | Yes | แหล่งข้อมูลและฟิลด์นำเข้า |
| `PROCESS_SPEC` | `#f2-process-spec` / `#f2-process-spec-view` | Yes | เงื่อนไขการทำงาน, Business Rules, Approval Flow |
| `OUTPUT_SPEC` | `#f2-output-spec` / `#f2-output-spec-view` | Yes | หน้าจอแสดงผล, รายงาน, ไฟล์ Export |
| `PERMISSION_SPEC` | `#f2-permission-spec` / `#f2-permission-spec-view` | No | สิทธิ์การใช้งานของแต่ละ Role |
| `ACCEPTANCE_CRITERIA` | `#f2-acceptance` / `#f2-acceptance-view` | Yes | เกณฑ์การตรวจรับงาน / UAT Scenarios |
| `REMARK` | `#f2-remark-input` / `#f2-signoff-remark` | No | หมายเหตุเพิ่มเติม / เหตุผลในการ Return |

### 4.3 Definition of Ready Checklist (Section 03)
Checkbox class `.f2-readiness-chk` ผูก `data-chk-key` (ส่งค่า `'1'` หรือ `'0'`) และอัปเดตตัวนับ `#f2-checklist-progress` (`X / 5`):
1. `CHK_SCOPE` (`#chk-scope`) — ระบุขอบเขตงานชัดเจนทั้ง In-Scope และ Out-of-Scope
2. `CHK_MOCKUP` (`#chk-mockup`) — มีตัวอย่างหน้าจอ / Mockup / ตัวอย่างไฟล์ Input–Output แนบครบถ้วน
3. `CHK_LOGIC` (`#chk-logic`) — เงื่อนไข Business Logic การคำนวณ และสิทธิ์การใช้งานชัดเจนไม่มีจุดคลุมเครือ
4. `CHK_DATA_SOURCE` (`#chk-data-source`) — ตรวจสอบแหล่งข้อมูล (Database / Master Data / API) แล้วว่าพร้อมใช้งานจริง
5. `CHK_ACCEPTANCE` (`#chk-acceptance`) — ระบุเกณฑ์การตรวจรับ (Acceptance Criteria / UAT) เรียบร้อยแล้ว

### 4.4 Validation & Submission Payload (`index.js`)
- **Save Draft (`isDraft: true`)**: ข้าม Validation, แนบ `DRAFT = '0'` ใน `FormData`, บันทึกสำเร็จแล้วเติมข้อมูลใหม่เข้าฟอร์มโดยไม่ reload หน้า
- **Submit for Spec Sign-Off (`isDraft: false`)**:
  - เรียก `validateBeforeSubmit()`: ตรวจฟิลด์บังคับ 5 ช่อง (`SCOPE_IN`, `INPUT_SPEC`, `PROCESS_SPEC`, `OUTPUT_SPEC`, `ACCEPTANCE_CRITERIA`) และตรวจว่า `.f2-readiness-chk` ถูกติ๊กครบทั้ง 5 ข้อ
  - ขอ `showConfirm()` ก่อนส่ง (ไม่ส่ง field `DRAFT`), สำเร็จแล้ว `window.location.reload()` (PHP จะ route เข้าหน้า `show` อัตโนมัติ)
- **Payload (`multipart/form-data` → `/form/is/is-form2/update`)**:
  - Keys: `NFRMNO`, `VORGNO`, `CYEAR`, `CYEAR2`, `NRUNNO`, `EMPNO`, (`DRAFT='0'` เฉพาะ Save Draft)
  - Spec & Checklist: 8 ช่องข้อความ + 5 ค่า `CHK_*` (`'1'`/`'0'`)
  - Files: `files` (ไฟล์ใหม่หลายไฟล์ผ่าน `fd.append('files', file)`) และ `DELETE_FILES` (JSON string ของ array `FILE_ID` ที่ถูกลบ เช่น `"[12,15]"`)

---

## 5. Dual Sign-Off Workflow & Downstream Integration (`view.js`)

เมื่อเปิดหน้า `show.blade.php`, `renderSignOffPanel(row, empNo)` จะประเมินสถานะและสิทธิ์การกดปุ่มดังนี้:

1. **สถานะการเซ็น 2 ฝั่ง**:
   - **User Sign-Off**: ดูจาก `USER_SIGN_EMPNO`, `userSignerInfo.SNAME`, `USER_SIGN_AT`
   - **IS Technical Sign-Off**: ดูจาก `IS_SIGN_EMPNO`, `isSignerInfo.SNAME`, `IS_SIGN_AT`
2. **เงื่อนไขการแสดงปุ่ม Action** (ซ่อนทั้งหมดและ disable `#f2-signoff-remark` เมื่อ `STATUS === '2'`):
   - **`#btn-f2-confirm-user` (`ACTION: 'confirm', SIDE: 'USER'`)**: แสดงเมื่อฝั่ง User ยังไม่เซ็น **และ** (`!reqPic || empNo === reqPic`) โดย `reqPic = row.form1?.REQ_PIC || row.form?.VREQNO`
   - **`#btn-f2-confirm-is` (`ACTION: 'confirm', SIDE: 'IS'`)**: แสดงเมื่อฝั่ง IS ยังไม่เซ็น **และ** (`empNo === APPROVER_EMPNO` หรือ `empNo` อยู่ใน `form1.developers[].DEV_PIC` หรือไม่มีทั้ง approver และ developers)
   - **`#btn-f2-return` (`ACTION: 'return'`)**: ส่งกลับเป็น Draft เพื่อให้แก้ไข Spec ใหม่ (เมื่อ API คืน `res.returned = true` จะ `window.location.reload()`)
3. **ผลลัพธ์หลังกด Confirm (`POST /form/is/is-form2/confirm-spec`)**:
   - หากเพิ่งเซ็นครบ 1 ฝั่ง (`!res.specConfirmed`): อัปเดต UI การ์ด Sign-Off ทันทีและแจ้งให้รออีกฝั่ง
   - หากเซ็นครบทั้ง 2 ฝั่ง (`res.specConfirmed === true`): Backend อัปเดต `STATUS = '2'`, อัปเดตสถานะ `FORM-1` และสร้าง `FORM-3` (Draft) จำนวน `res.form3Result.createdCount` รายการอัตโนมัติ จากนั้น `renderLinkedForm3()` จะดึงรายการ `FORM-3` มาแสดงใน `#f2-linked-form3-wrap` พร้อมลิงก์เปิดแต่ละใบ
4. **Webflow Approval History**: หาก `row.form?.flow` มีรายการ ระบบจะเปิด `#form-flow-wrap` และเรียก `formFlowApproval(row.form)` จาก `assets/script/service`

---

## 6. External API Endpoints Reference

| Endpoint | Method | Consumer | หน้าที่ |
| :--- | :--- | :--- | :--- |
| `${APP_APIPHP}/form/is/is-form2/search` | `POST` | `FORM-2/Form.php` (`getForm2`) | ดึงข้อมูลฟอร์มฝั่ง Server เพื่อตรวจ `isDraftEditable()` ก่อนเลือก View |
| `${APP_API}/form/is/is-form2/search` | `POST` | `FORM-2/data.js` (`searchForm2`) | ดึงข้อมูล `FORM-2` พร้อม relations (`form`, `form1`, `form1.developers`, `files`, `userSignerInfo`, `isSignerInfo`) |
| `${APP_API}/form/is/is-form2/update` | `POST` | `FORM-2/data.js` (`updateForm2`) | บันทึก Draft หรือ Submit Spec (`multipart/form-data`) |
| `${APP_API}/form/is/is-form2/confirm-spec` | `POST` | `FORM-2/data.js` (`confirmSpecForm2`) | ดำเนินการ `confirm` (`SIDE: 'USER' \| 'IS'`) หรือ `return` พร้อม `REMARK` |
| `${APP_API}/form/is/is-form3/by-form1` | `POST` | `FORM-2/data.js` (`getForm3ByForm1`) | ดึงรายการ `FORM-3` ที่ถูกสร้างหลัง Spec Confirmed เพื่อแสดงลิงก์ |
| `${APP_API}/form/is/is-form2/auto-create` | `POST` | `IS-DEV/data.js` | (Upstream) สร้าง `FORM-2` Draft อัตโนมัติจาก `FORM-1` / `IS-DEV` |
| `${APP_API}/form/is/is-form2/by-form1` | `POST` | `IS-DEV/data.js`, `FORM-3/data.js` | (Cross-module) ดึง `FORM-2` ที่ผูกกับ `FORM-1` / `IS-DEV` |

นอกจากนี้ยังใช้ shared helpers จาก `@amec/webasset/utils` (`showConfirm`, `showMessage`), `dayjs`, และ `assets/script/service` (`formHeader`, `formHeaderInfo`, `formFlowApproval`)

---

## 7. Build, Verification & Key Gotchas

### Build Commands
```bash
npm run build:js     # Compile Rspack bundles (form2Edit, form2View)
npm run build:css    # Compile Tailwind / webform.css
npm run build        # Build ทั้ง CSS และ JS
```

### Key Gotchas for Contributors & AI Agents
1. **No Standalone Create Flow**: `FORM-2` ไม่มี endpoint `/create` แบบกรอกใหม่จากศูนย์ — ฟอร์มต้องถูก auto-create จาก `IS-DEV` / `FORM-1` ก่อนเสมอ หน้า Edit จึงใช้ `updateForm2` เท่านั้น และจะหยุดทำงานหาก `NRUNNO == 0`
2. **Draft Flag Convention (`DRAFT = '0'`)**: ต่างจาก `IS-DEV` (ที่ส่ง `DRAFT='1'`), `FORM-2/index.js` ส่ง `fd.append('DRAFT', '0')` สำหรับ Save Draft และไม่ส่ง `DRAFT` เมื่อกด Submit
3. **File Upload / Delete Payload**: `updateForm2` แนบไฟล์ใหม่ด้วย key ชื่อ `files` (ไม่ใช่ `files[]`) และส่งรายการลบเป็น JSON string ใน `DELETE_FILES`
4. **Known Caveat — Deleting Multiple Attachments in One Edit**: ใน `FORM-2/index.js` (`populateEditForm`), callback `onDelete` เรียก `renderAttachments(existingFiles, { editable: true, onDelete: () => {} })` ด้วยฟังก์ชันว่าง ทำให้หากผู้ใช้กดลบไฟล์ที่ 2 ต่อเนื่องก่อนกด Save Draft จะไม่ลบออกจาก state จนกว่าจะบันทึกและโหลดใหม่ (และปัจจุบัน `renderAttachments` แสดงเฉพาะชื่อไฟล์ ยังไม่ได้ผูกลิงก์ดาวน์โหลด)
5. **Direct `$.ajax` in `data.js`**: ปัจจุบัน `FORM-2/data.js` ใช้ local `postJson` / `$.ajax` แทน `@amec/webasset/api/fetch-utils`
6. **Test Coverage Gap**: ยังไม่มีไฟล์ Playwright E2E test เฉพาะสำหรับ `FORM-2` (เช่น `tests/isform/FORM-2/form.spec.js`) หากมีการแก้ไขหลักควรเพิ่ม spec ครอบคลุม Save Draft, Validation Checklist 5 ข้อ, Dual Sign-Off (User + IS), Return to Draft, และการแสดง Linked `FORM-3`
