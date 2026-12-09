# แผนการออกแบบระบบ Contract Control System (ระบบบริหารจัดการสัญญา)

อ้างอิงเอกสาร Requirement: [requirements.xlsx](file:///d:/project/php85/src/form/requisition/contract/requirements.xlsx)

---

## 1. สรุป Requirement และประเด็นสำคัญ (Requirement Review)

ระบบบริหารจัดการสัญญา (Contract Control System) มีเป้าหมายเพื่อเป็นศูนย์กลางจัดเก็บข้อมูลสัญญา (Centralized Repository), ควบคุมการอนุมัติโดยฝ่ายกฎหมาย (Legal Review), ควบคุมสิทธิ์การเข้าถึงตามโครงสร้างองค์กร (RBAC), แจ้งเตือนสัญญาใกล้หมดอายุอัตโนมัติ และบันทึก Audit Trail

### 1.1 บทบาทผู้ใช้งานและสิทธิ์การเข้าถึง (Roles & RBAC)
| Role | ระบบที่ใช้งาน | ขอบเขตการมองเห็นข้อมูล | สิทธิ์การดำเนินการ |
| :--- | :--- | :--- | :--- |
| **USER (Staff)** | `form/contract` + `form/gpform/GP-CNT` | เฉพาะสัญญาที่ตนเองลงทะเบียน / รับผิดชอบ | ดูภาพรวม, สร้าง Draft, ลงทะเบียน, แก้ไขกรณีถูก Return (`GP-CNT`), ดู/ดาวน์โหลด/Export เฉพาะของตน |
| **SEM** | `form/contract` + `form/gpform/GP-CNT` | ทุกสัญญาภายใน **Section** ของตนเอง | เหมือน USER + ดูภาพรวม/รายการ/ดาวน์โหลด/Export/Dashboard สถานะสัญญาทั้ง Section |
| **DEM** | `form/contract` + `form/gpform/GP-CNT` | ทุกสัญญาภายใน **Department** (รวมทุก Section) | เหมือน USER + ดูภาพรวม/รายการ/ดาวน์โหลด/Export/Dashboard สถานะสัญญาทั้ง Department |
| **DIM** | `form/contract` + `form/gpform/GP-CNT` | ทุกสัญญาภายใน **Division** (รวมทุก Dept/Sec) | เหมือน USER + ดูภาพรวม/รายการ/ดาวน์โหลด/Export/Dashboard สถานะสัญญาทั้ง Division |
| **Contract Viewer** (3 คน: `91066`, `06122`, `16007`) | `gpsystem` | **ทุกสัญญาของบริษัท** (ทุก Division) | View Only: ค้นหา, ดูรายละเอียด, ดาวน์โหลดเอกสาร, ดู Dashboard ทั้ง 2 กราฟ, Export Excel ทั้งหมด |
| **Legal Staff / ADMIN** (2 คน: `26003`, `12225`) | `form/gpform/GP-CNT` (Approve) + `gpsystem` (Admin) | **ทุกสัญญาของบริษัท** (ทุก Division) | อนุมัติ/ส่งกลับ/ปฏิเสธ (`GP-CNT`), เพิ่ม/แก้ไข/ยกเลิกสัญญา (Soft Delete), เปลี่ยนผู้รับผิดชอบ, จัดการ Master Data, จัดการไฟล์แนบ, ดู Audit Log |

### 1.2 Approval Workflow & Contract Numbering
1. **Submit**: `USER / SEM / DEM / DIM` กรอกข้อมูลและอัปโหลดเอกสาร (PDF) แล้วกด Submit ผ่าน `form/gpform/GP-CNT` (หรือกด Save Draft ไว้ก่อนได้)
2. **Legal Review (Parallel - First Action Wins)**: ส่งรายการไปยัง Legal Staff 2 คนพร้อมกัน (`26003` นางสาวณิรชา, `12225` นายณัฐวุฒิ) คนใดคนหนึ่งกดดำเนินการถือว่าจบขั้นตอน ไม่ต้องรออีกคน
3. **ผลลัพธ์การพิจารณา**:
   - **Approve**:
     - Generate เลขที่สัญญาอัตโนมัติรูปแบบ `{DIV_CODE}-{YYYY}-{RUNNING_4_DIGITS}` เช่น `RAF-2026-0001` (รันใหม่ทุกปีแยกตาม Division ของผู้รับผิดชอบ ณ วันที่อนุมัติ และ **ไม่เปลี่ยน** แม้จะย้าย Division ภายหลัง)
     - เปลี่ยนสถานะเป็น `Approved` / `Active` และบันทึกลง Contract Record
     - ส่ง Email แจ้งเตือนไปยัง `USER / SEM / DEM / DIM` พร้อม Subject ระบุระดับความลับ `[CONFIDENTIAL/SECRET/TOP SECRET]`
   - **Return for Revision**:
     - ระบุ Legal Comment และเปลี่ยนสถานะเป็น `Returned`
     - ส่ง Email แจ้งเตือนพร้อม Comment ไปยัง `USER / SEM / DEM / DIM`
     - User แก้ไขข้อมูลและกด Submit กลับเข้า Workflow เดิมได้
   - **Reject**: สัญญาที่ถูก Reject จะไม่ถูก Record เป็นสัญญาที่ใช้งาน (ไม่ Gen เลขที่สัญญา)

### 1.3 Lifecycle & Email Notification
- **สถานะอายุสัญญา (Signed/Contract Status)**:
  - `Active` (มีผลบังคับใช้)
  - `Expiring Soon` (ใกล้หมดอายุภายใน 60 วัน)
  - `Expired` (หมดอายุแล้ว — **เก็บข้อมูลและไฟล์ให้เปิดดู/ดาวน์โหลดได้อีก 5 ปี** นับจากวันสิ้นสุดสัญญา)
  - `Cancelled / Inactive / Deleted` (กรณี Admin ยกเลิก/ลบแบบ Soft Delete)
- **Email Notification 3 กรณี**:
  1. ลงทะเบียนสำเร็จ (Legal Approved)
  2. ส่งกลับเพื่อแก้ไข (Return for Revision)
  3. แจ้งเตือนใกล้หมดอายุ (Summary Email รันทุกวัน สำหรับสัญญาที่เหลือ **60 / 30 / 7 วัน** นับรวมเสาร์-อาทิตย์และวันหยุด เรียงจากใกล้หมดอายุสุด 7 -> 30 -> 60 วัน) ส่งถึง `USER / SEM / DEM / DIM`

---

## 2. สถาปัตยกรรมระบบ (System Architecture)

แบ่งออกเป็น **2 Frontend Applications** ที่ใช้ **Backend (`APP_API`)** และ **Database** ชุดเดียวกัน:

```mermaid
flowchart TB
    subgraph FE1A ["Part 1A: Project form — form/contract (User Portal & Overview)"]
        U_HOME["Home Screen (Summary Cards + Draft Modal + Recent)"]
        U_REG["Contract Registration (Create New / Edit Draft)"]
        U_REC["Contract Status & Record (RBAC: USER/SEM/DEM/DIM + Export Excel)"]
    end

    subgraph FE1B ["Part 1B: Project form — form/gpform/GP-CNT (Approval & Revision Flow)"]
        F_APP["Legal Approval View (Approve / Return for Revision / Reject)"]
        F_REV["Returned Revision View (แก้ไขข้อมูลสัญญาที่ถูก Return & Resubmit)"]
    end

    subgraph FE2 ["Part 2: Project gpsystem (Admin / Legal / Contract Viewer)"]
        A_REC["Contract Record Center (All Divisions + Filter Active/Expiring/Expired)"]
        A_DASH["Full Dashboard (By Status + By Division) & Export Excel"]
        A_MGT["Admin Contract Management (Add / Edit / Change Owner / Soft Delete)"]
        A_MST["Master Data Management (Parties, Contract Types, Company Roles, Admin Roles)"]
        A_LOG["Audit Log Viewer"]
    end

    subgraph BE ["Part 3: Shared Backend (APP_API)"]
        API_CNT["Contract & Draft APIs"]
        API_FLOW["Webform Flow & Approval APIs"]
        API_FILE["Document Upload / Preview / Download APIs"]
        API_DASH["Dashboard & Excel Export APIs"]
        API_MST["Master Data & RBAC APIs"]
        CRON["Daily Cron Job (Status Sync + 60/30/7d Expiry Email)"]
    end

    subgraph DB ["Database & File Storage"]
        ORA_GP[("Oracle: gpreport schema (CONTRACT_* : Approved Records & Master)")]
        ORA_WF[("Oracle: webform schema (GPCNT_* + FLOW/FORM : Transactions)")]
        FS[("AMEC_FILE_PATH /Form/GP/GPCNT/")]
    end

    U_REC -->|"ลิงก์แก้ไขกรณี Returned"| F_REV
    FE1A --> BE
    FE1B --> BE
    FE2 --> BE
    BE --> ORA_GP
    BE --> ORA_WF
    BE --> FS
```

### 2.1 ส่วนที่ 1A: Project `form` — `form/contract` (User Portal & Overview)
ใช้เป็นหน้าหลักสำหรับผู้ใช้งานทั่วไป (`USER / SEM / DEM / DIM`) ในการดูภาพรวมและจัดการรายการสัญญาตามสิทธิ์ของตนเอง:
- **Home Screen (ภาพรวมตามสิทธิ์)**:
  - การ์ดสรุปจำนวน 6 รายการ (Total, Pending Legal Approve, Returned for Revision, Approved, Expiring Soon, Draft)
  - ปุ่ม **Draft** เปิด Modal แสดงรายการฉบับร่าง พร้อมปุ่ม `Edit` และปุ่ม `Delete` (มี Confirm dialog)
  - ตาราง **Recent Contract** แสดง Responsible Section/Dept/Div ตามตำแหน่ง, Status และ Last Updated (`DD/MM/YYYY`)
- **Contract Registration (ลงทะเบียนสัญญาใหม่ / แก้ไข Draft)**:
  - ฟอร์มกรอกข้อมูล 6 หมวด (General, Approval & Execution, Contract Term พร้อมคำนวณระยะเวลาอัตโนมัติและรองรับ "ไม่มีวันสิ้นสุด", Financial, Administration, Upload PDF 4 ประเภท + Description)
  - ปุ่ม `Save Draft` และ `Submit` (เมื่อ Submit จะสร้าง Webform `GP-CNT` ด้วย `NFRMNO, VORGNO, CYEAR, CYEAR2, NRUNNO` และส่งเข้า Flow ไปยัง Legal Staff 2 คน)
- **Contract Status & Record (รายการสัญญาที่ลงทะเบียนไปแล้ว)**:
  - ค้นหาด้วย Contract Number / Contract Name, กรอง Active / Expiring Soon / Expired (5 ปี) / Returned
  - ปุ่ม `Preview` (แสดงข้อมูล Text), ปุ่ม `เอกสาร` (Popup แสดง 4 ไฟล์พร้อม Preview/Download)
  - **เชื่อมโยงไปยังระบบการแก้ไข**: กรณีสัญญามีสถานะ `Returned for Revision` จะมีปุ่มลิงก์ตรงไปยังหน้าแก้ไขใน `form/gpform/GP-CNT` (พร้อมพารามิเตอร์ Webform) เพื่อแก้ไขและ Resubmit
  - Dashboard แสดงเฉพาะกราฟ **Contract Status** ตามสิทธิ์ RBAC
  - ปุ่ม **Export Excel** (ตามตัวกรอง / ทั้งหมดภายในสิทธิ์ตนเอง)

### 2.2 ส่วนที่ 1B: Project `form` — `form/gpform/GP-CNT` (Webform Approval & Revision)
ใช้เฉพาะสำหรับขั้นตอนใน Webform Flow (`NFRMNO, VORGNO, CYEAR, CYEAR2, NRUNNO`):
- **โหมด Legal Approval (สำหรับ Legal Staff: `26003`, `12225`)**:
  - เปิดจากรายการรออนุมัติใน Webform หรือลิงก์จาก Email
  - แสดงข้อมูลสัญญาทั้งหมดแบบ Read-only + Preview/Download ไฟล์แนบทั้ง 4 ประเภท
  - ปุ่มดำเนินการ: `Approve` (Gen Contract No. + บันทึก Record + Send Email), `Return for Revision` (บังคับกรอก Legal Comment + Send Email), `Reject`
- **โหมด Revision / Edit (สำหรับผู้ลงทะเบียน กรณีถูก Return)**:
  - เปิดจากลิงก์ใน `form/contract` หรือลิงก์จาก Email แจ้ง Return
  - แสดง Legal Comment ที่ต้องแก้ไข พร้อมเปิดฟอร์มให้แก้ไขข้อมูลและอัปโหลดไฟล์ใหม่
  - กด `Submit` เพื่อส่งกลับเข้า Legal Review ตาม Workflow เดิม

### 2.3 ส่วนที่ 2: Project `gpsystem` (Admin + Legal + Contract Viewer)
ใช้เป็นศูนย์บริหารจัดการสัญญาหลังบ้าน:
- **Contract Record Center**: แสดงสัญญาทั้งหมดของบริษัท (ทุก Division) พร้อมตัวกรองครบถ้วน (Division, Status, Type, Date Range, Search)
- **Full Dashboard**: แสดงทั้ง **Dashboard สถานะสัญญา** และ **Dashboard จำนวนสัญญาแยกตาม Division** (Donut/Pie Chart แสดงจำนวน, % และ Total ตรงกลาง)
- **Export Excel**: Export รวมทุก Division ได้ (ชื่อไฟล์ `Contract_Record_YYYYMMDD_HHmm.xlsx`)
- **Admin Contract Management** *(เฉพาะ Legal Staff/ADMIN)*:
  - เพิ่มสัญญาโดยตรง / แก้ไขข้อมูลสัญญาที่ผิดพลาด / เปลี่ยนผู้รับผิดชอบและหน่วยงาน
  - เพิ่ม/แก้ไข/ลบไฟล์แนบ
  - ยกเลิกสัญญาแบบ Soft Delete (`CANCELLED` / `INACTIVE` / `DELETED`)
- **Master Data Management** *(เฉพาะ Legal Staff/ADMIN)*:
  - จัดการรายชื่อคู่สัญญา (`Parties`), ประเภทสัญญา (`Type of Contract`), สถานะบริษัทในสัญญา (`Company Role`), และสิทธิ์ผู้ดูแล (`Contract Viewer` / `ADMIN`)
- **Audit Log Viewer** *(เฉพาะ Legal Staff/ADMIN)*: ตรวจสอบประวัติการสร้าง แก้ไข อนุมัติ ส่งกลับ และลบย้อนหลัง

### 2.4 ส่วนที่ 3: Shared Backend (`APP_API`)
API กลางที่ทั้ง `form` และ `gpsystem` เรียกใช้ร่วมกัน:
- `GET /api/gp-cnt/dashboard/summary` & `GET /api/gp-cnt/dashboard/charts` (คำนวณตาม RBAC ของ empno)
- `GET /api/gp-cnt/contracts` (Search, Filter, Pagination, RBAC scoping)
- `GET /api/gp-cnt/contracts/:id` (รายละเอียดสัญญา + ไฟล์แนบ + ประวัติ)
- `POST /api/gp-cnt/contracts/draft` / `PUT /api/gp-cnt/contracts/:id` / `DELETE /api/gp-cnt/contracts/:id` (Draft delete หรือ Admin soft delete)
- `POST /api/gp-cnt/contracts/:id/submit` (สร้าง/ส่ง Webform Flow เข้า Legal)
- `POST /api/gp-cnt/contracts/:id/action` (Legal: `APPROVE` -> Gen Contract No. + Email, `RETURN` -> Comment + Email, `REJECT`)
- `POST /api/gp-cnt/contracts/:id/files` / `GET /api/gp-cnt/files/:fileId` (Preview/Download) / `DELETE /api/gp-cnt/files/:fileId`
- `GET /api/gp-cnt/contracts/export` (Generate `.xlsx` ตามสิทธิ์และตัวกรอง)
- `CRUD /api/gp-cnt/master/{parties|types|roles|admins}`
- `GET /api/gp-cnt/audit-logs`
- **Scheduled Job (Cron Daily 08:00)**:
  1. อัปเดต `SIGNED_STATUS` อัตโนมัติ (`ACTIVE` -> `EXPIRING_SOON` เมื่อเหลือ <= 60 วัน, `EXPIRED` เมื่อเลย `END_DATE`)
  2. Query สัญญาที่เหลือ 60, 30, 7 วัน -> จัดกลุ่มตามผู้รับผิดชอบ (`USER/SEM/DEM/DIM`) -> ส่ง Summary Email และบันทึกลง `gpreport.CONTRACT_MAIL_LOG`

---

## 3. รายการตารางฐานข้อมูลที่ต้องสร้างเพิ่ม (Database Schema)

แบ่งฐานข้อมูลออกเป็น **2 Schema หลัก** ตามลักษณะการใช้งานข้อมูล:
1. **Schema `gpreport` (Prefix `CONTRACT_`)** — เก็บข้อมูลสัญญาที่ **Approve แล้ว (ข้อมูลหลัก)** สำหรับหน้า `form/contract` และ `gpsystem/admin/contract` รวมถึงตาราง Master Data, Running Number, Audit Log และ Mail Log
2. **Schema `webform` (Prefix `GPCNT_`)** — เก็บข้อมูล **Transaction** ที่อยู่ในขั้นตอน Draft / รอ Legal Approve / ถูก Return เพื่อแก้ไข (เชื่อมกับ `FLOW` / `FORM` ของระบบ Webform) โดยเมื่อ Legal กด **Approve** แล้ว `APP_API` จะ Generate เลขที่สัญญาและนำข้อมูลจาก `webform.GPCNT_*` ไปบันทึกลง `gpreport.CONTRACT_*`

---

### ส่วนที่ 1: Schema `gpreport` (Prefix `CONTRACT_`) — ข้อมูลหลักที่ Approve แล้ว & Master Data

#### 1. `gpreport.CONTRACT_RECORD` (ตารางหลักเก็บข้อมูลสัญญาที่ Approve แล้ว / Admin สร้างตรง)
| Column | Type (Oracle) | รายละเอียด |
| :--- | :--- | :--- |
| `CONTRACT_ID` | `NUMBER` (PK) | รหัสอ้างอิงหลัก (Sequence / Identity) |
| `CONTRACT_NO` | `VARCHAR2(30)` (Unique) | เลขที่สัญญา Auto-generated เมื่อ Legal Approve (เช่น `RAF-2026-0001`) |
| `NFRMNO`, `VORGNO`, `CYEAR`, `CYEAR2`, `NRUNNO` | `VARCHAR2 / NUMBER` (Nullable) | อ้างอิง Webform ต้นทางใน `webform.GPCNT_FORM` (NULL ได้กรณี Admin สร้างตรงใน `gpsystem`) |
| `CONTRACT_NAME` | `VARCHAR2(500)` | ชื่อสัญญา |
| `CONTRACT_TYPE_ID` | `NUMBER` (FK) | อ้างอิง `gpreport.CONTRACT_MST_TYPE` |
| `PARTY_ID` | `NUMBER` (FK) | อ้างอิง `gpreport.CONTRACT_MST_PARTY` |
| `COMPANY_ROLE_ID` | `NUMBER` (FK) | อ้างอิง `gpreport.CONTRACT_MST_ROLE` |
| `SIGNED_STATUS` | `VARCHAR2(30)` | สถานะอายุสัญญา: `ACTIVE`, `EXPIRING_SOON`, `EXPIRED`, `TERMINATED` |
| `RECORD_STATUS` | `VARCHAR2(30)` | สถานะเรคคอร์ด: `APPROVED`, `CANCELLED`, `INACTIVE`, `DELETED` (Soft Delete) |
| `CONFIDENTIALITY_LEVEL` | `VARCHAR2(20)` | `CONFIDENTIAL`, `SECRET`, `TOP_SECRET` |
| `AUTH_SIGN_TYPE` | `VARCHAR2(50)` | `PRESIDENT` หรือ `DELEGATION` |
| `DELEGATE_NAME` / `DELEGATE_POSITION` / `DELEGATE_DATE` | `VARCHAR2 / DATE` | ข้อมูลผู้รับมอบอำนาจ (กรณีมอบอำนาจ) |
| `SIGNING_DATE` / `START_DATE` / `END_DATE` | `DATE` | วันที่ทำสัญญา / วันที่เริ่มมีผล / วันสิ้นสุดสัญญา (NULL หากไม่มีวันสิ้นสุด) |
| `IS_NO_END_DATE` | `CHAR(1)` | `'Y'` = ไม่มีวันสิ้นสุด, `'N'` = มีวันสิ้นสุด |
| `CONTRACT_TERM_TEXT` | `VARCHAR2(100)` | ระยะเวลาสัญญาที่คำนวณอัตโนมัติ |
| `RENEWAL_TYPE` | `VARCHAR2(30)` | `AUTO_RENEWAL` หรือ `NON_RENEWABLE` |
| `CONTRACT_VALUE` | `NUMBER(18,2)` | มูลค่าสัญญา (บาท) |
| `PAYMENT_TERMS` | `VARCHAR2(1000)` | เงื่อนไขการชำระเงิน |
| `OWNER_EMPNO` / `OWNER_NAME` | `VARCHAR2` | รหัสและชื่อผู้รับผิดชอบสัญญา (Contract Owner) |
| `OWNER_SEC_CODE` / `OWNER_DEPT_CODE` / `OWNER_DIV_CODE` | `VARCHAR2(30)` | รหัส Section / Department / Division สำหรับทำ RBAC และ Dashboard |
| `OWNER_ORG_NAME` | `VARCHAR2(200)` | ชื่อหน่วยงานที่แสดงผล (Section/Dept/Div ตามตำแหน่ง) |
| `STORAGE_LOCATION` | `VARCHAR2(500)` | สถานที่จัดเก็บสัญญาต้นฉบับ |
| `HAS_ELEC_COPY` | `CHAR(1)` | `'Y'` / `'N'` |
| `DESCRIPTION` | `CLOB` | รายละเอียด/หมายเหตุเพิ่มเติม |
| `APPROVED_BY` / `APPROVED_AT` | `VARCHAR2 / TIMESTAMP` | รหัส Legal Staff และวันเวลาที่อนุมัติ |
| `CREATED_BY` / `CREATED_AT` / `UPDATED_BY` / `UPDATED_AT` | `VARCHAR2 / TIMESTAMP` | Audit timestamps |

#### 2. `gpreport.CONTRACT_ATTACHMENTS` (เอกสารแนบของสัญญาที่ Approve แล้ว)
| Column | Type | รายละเอียด |
| :--- | :--- | :--- |
| `FILE_ID` | `NUMBER` (PK) | รหัสไฟล์ |
| `CONTRACT_ID` | `NUMBER` (FK) | อ้างอิง `gpreport.CONTRACT_RECORD` |
| `DOC_CATEGORY` | `VARCHAR2(30)` | `CHECKLIST`, `REVIEW_FORM`, `CONTRACT`, `SUPPORTING` |
| `ORIG_FILE_NAME` / `STORED_FILE_NAME` / `FILE_PATH` | `VARCHAR2` | ชื่อไฟล์ต้นฉบับ, ชื่อไฟล์บน Server และ Path |
| `FILE_SIZE` / `MIME_TYPE` | `NUMBER / VARCHAR2(100)` | ขนาดไฟล์และชนิดไฟล์ (`application/pdf`) |
| `IS_ACTIVE` | `CHAR(1)` | `'Y'` / `'N'` (Soft delete สำหรับ Audit) |
| `UPLOADED_BY` / `UPLOADED_AT` | `VARCHAR2 / TIMESTAMP` | ผู้และเวลาที่อัปโหลด |

#### 3. `gpreport.CONTRACT_RUNNING` (ควบคุม Running Number แยกตาม Division & ปี)
| Column | Type | รายละเอียด |
| :--- | :--- | :--- |
| `DIV_PREFIX` | `VARCHAR2(20)` (PK) | รหัส Division เช่น `RAF`, `B/P`, `D/D`, `E/P`, `MFG`, `QA` |
| `RUN_YEAR` | `NUMBER(4)` (PK) | ปี ค.ศ. เช่น `2026` |
| `LAST_RUN_NO` | `NUMBER(6)` | เลขรันล่าสุด (ใช้ `SELECT ... FOR UPDATE` ตอน Approve) |
| `UPDATED_AT` | `TIMESTAMP` | เวลาที่อัปเดตล่าสุด |

#### 4. `gpreport.CONTRACT_MST_PARTY` (Master Data: คู่สัญญา)
| Column | Type | รายละเอียด |
| :--- | :--- | :--- |
| `PARTY_ID` | `NUMBER` (PK) | รหัสคู่สัญญา |
| `PARTY_NAME` | `VARCHAR2(300)` | ชื่อคู่สัญญา (บริษัท/บุคคล) |
| `TAX_ID` / `ADDRESS` | `VARCHAR2` (Optional) | ข้อมูลเพิ่มเติม |
| `IS_ACTIVE` | `CHAR(1)` | `'Y'` / `'N'` |
| `CREATED_BY` / `CREATED_AT` / `UPDATED_BY` / `UPDATED_AT` | `VARCHAR2 / TIMESTAMP` | Audit fields |

#### 5. `gpreport.CONTRACT_MST_TYPE` (Master Data: ประเภทของสัญญา)
| Column | Type | รายละเอียด |
| :--- | :--- | :--- |
| `TYPE_ID` | `NUMBER` (PK) | รหัสประเภทสัญญา |
| `TYPE_NAME_TH` / `TYPE_NAME_EN` | `VARCHAR2(200)` | ชื่อประเภทสัญญา (Seed 23 รายการตาม Requirement) |
| `SORT_ORDER` | `NUMBER` | ลำดับการแสดงผล |
| `IS_ACTIVE` | `CHAR(1)` | `'Y'` / `'N'` |

#### 6. `gpreport.CONTRACT_MST_ROLE` (Master Data: สถานะของบริษัทในสัญญา)
| Column | Type | รายละเอียด |
| :--- | :--- | :--- |
| `ROLE_ID` | `NUMBER` (PK) | รหัสสถานะบริษัท |
| `ROLE_NAME_TH` / `ROLE_NAME_EN` | `VARCHAR2(200)` | ชื่อสถานะ (Seed 13 รายการตาม Requirement) |
| `SORT_ORDER` | `NUMBER` | ลำดับการแสดงผล |
| `IS_ACTIVE` | `CHAR(1)` | `'Y'` / `'N'` |

#### 7. `gpreport.CONTRACT_AUDIT_LOG` (ประวัติการดำเนินการ / Audit Trail)
| Column | Type | รายละเอียด |
| :--- | :--- | :--- |
| `LOG_ID` | `NUMBER` (PK) | รหัส Log |
| `CONTRACT_ID` | `NUMBER` (Nullable) | อ้างอิง `gpreport.CONTRACT_RECORD` |
| `FORM_REF_NO` | `VARCHAR2(50)` (Nullable) | อ้างอิงเลข Webform (กรณี Log ฝั่ง Transaction) |
| `MODULE_NAME` | `VARCHAR2(50)` | `CONTRACT`, `ATTACHMENT`, `MASTER_PARTY`, `MASTER_TYPE`, `MASTER_ROLE` |
| `ACTION_TYPE` | `VARCHAR2(30)` | `CREATE_DRAFT`, `SUBMIT`, `APPROVE`, `RETURN`, `REJECT`, `ADMIN_EDIT`, `SOFT_DELETE`, `FILE_UPLOAD`, `FILE_DELETE` |
| `OLD_VALUE` / `NEW_VALUE` | `CLOB` | เก็บ JSON เปรียบเทียบค่าก่อน-หลัง |
| `REMARK` | `VARCHAR2(1000)` | หมายเหตุ / Legal Comment |
| `ACTION_BY` / `ACTION_AT` | `VARCHAR2 / TIMESTAMP` | ผู้ดำเนินการและวันเวลา |

#### 8. `gpreport.CONTRACT_MAIL_LOG` (ประวัติการส่ง Email แจ้งเตือน)
| Column | Type | รายละเอียด |
| :--- | :--- | :--- |
| `MAIL_LOG_ID` | `NUMBER` (PK) | รหัส Log |
| `CONTRACT_ID` | `NUMBER` (Nullable) | อ้างอิงสัญญา (`gpreport.CONTRACT_RECORD`) |
| `MAIL_TYPE` | `VARCHAR2(30)` | `APPROVED`, `RETURNED`, `EXPIRY_60D`, `EXPIRY_30D`, `EXPIRY_7D` |
| `RECIPIENTS` / `SUBJECT` | `VARCHAR2` | รายชื่ออีเมลผู้รับและหัวข้ออีเมล |
| `SENT_STATUS` / `ERROR_MSG` | `VARCHAR2` | `SUCCESS` / `FAILED` และ Error (ถ้ามี) |
| `SENT_AT` | `TIMESTAMP` | เวลาที่ส่ง |

> **หมายเหตุเรื่องสิทธิ์ (Admin & Viewer Roles)**: ใช้สิทธิ์จากระบบ Login เดิมโดยตรง ไม่ต้องสร้างตารางแยก

---

### ส่วนที่ 2: Schema `webform` (Prefix `GPCNT_`) — ข้อมูล Transaction ส่ง Approve / Draft / Return

#### 9. `webform.GPCNT_FORM` (ตารางหลัก Transaction ของ Webform `GP-CNT`)
| Column | Type (Oracle) | รายละเอียด |
| :--- | :--- | :--- |
| `NFRMNO`, `VORGNO`, `CYEAR`, `CYEAR2`, `NRUNNO` | `VARCHAR2 / NUMBER` (PK) | Composite Primary Key ตามมาตรฐานระบบ Webform (เชื่อมกับ `FORM` / `FLOW`) |
| `CONTRACT_NAME` | `VARCHAR2(500)` | ชื่อสัญญา |
| `CONTRACT_TYPE_ID` / `PARTY_ID` / `COMPANY_ROLE_ID` | `NUMBER` | อ้างอิง Master Data ใน `gpreport.CONTRACT_MST_*` |
| `SIGNED_STATUS` / `CONFIDENTIALITY_LEVEL` | `VARCHAR2` | สถานะสัญญาที่ระบุตอนลงทะเบียน และระดับความลับ |
| `AUTH_SIGN_TYPE` / `DELEGATE_NAME` / `DELEGATE_POSITION` / `DELEGATE_DATE` | `VARCHAR2 / DATE` | ข้อมูลผู้มีอำนาจลงนาม / ผู้รับมอบอำนาจ |
| `SIGNING_DATE` / `START_DATE` / `END_DATE` / `IS_NO_END_DATE` / `CONTRACT_TERM_TEXT` / `RENEWAL_TYPE` | `DATE / CHAR / VARCHAR2` | ข้อมูลระยะเวลาสัญญาและการต่ออายุ |
| `CONTRACT_VALUE` / `PAYMENT_TERMS` | `NUMBER(18,2) / VARCHAR2` | มูลค่าสัญญาและเงื่อนไขการชำระเงิน |
| `OWNER_EMPNO` / `OWNER_NAME` / `OWNER_SEC_CODE` / `OWNER_DEPT_CODE` / `OWNER_DIV_CODE` / `OWNER_ORG_NAME` | `VARCHAR2` | ข้อมูลผู้รับผิดชอบสัญญาและหน่วยงาน |
| `STORAGE_LOCATION` / `HAS_ELEC_COPY` / `DESCRIPTION` | `VARCHAR2 / CHAR / CLOB` | สถานที่จัดเก็บ, ไฟล์อิเล็กทรอนิกส์ และรายละเอียดเพิ่มเติม |
| `TXN_STATUS` | `VARCHAR2(30)` | `DRAFT`, `PENDING_LEGAL`, `RETURNED`, `APPROVED`, `REJECTED` |
| `LEGAL_COMMENT` | `VARCHAR2(2000)` | หมายเหตุล่าสุดจาก Legal กรณีส่งกลับ (Return) หรือ Reject |
| `REF_CONTRACT_ID` | `NUMBER` (Nullable) | อ้างอิง `gpreport.CONTRACT_RECORD.CONTRACT_ID` หลัง Legal Approve สำเร็จ |
| `SUBMITTED_AT` / `CREATED_BY` / `CREATED_AT` / `UPDATED_BY` / `UPDATED_AT` | `VARCHAR2 / TIMESTAMP` | Audit timestamps |

#### 10. `webform.GPCNT_ATTACHMENTS` (เอกสารแนบในขั้นตอน Transaction / ขอ Approve)
| Column | Type | รายละเอียด |
| :--- | :--- | :--- |
| `FILE_ID` | `NUMBER` (PK) | รหัสไฟล์ Transaction |
| `NFRMNO`, `VORGNO`, `CYEAR`, `CYEAR2`, `NRUNNO` | `VARCHAR2 / NUMBER` (FK) | อ้างอิง `webform.GPCNT_FORM` |
| `DOC_CATEGORY` | `VARCHAR2(30)` | `CHECKLIST`, `REVIEW_FORM`, `CONTRACT`, `SUPPORTING` |
| `ORIG_FILE_NAME` / `STORED_FILE_NAME` / `FILE_PATH` | `VARCHAR2` | ชื่อไฟล์ต้นฉบับ, ชื่อไฟล์บน Server และ Path |
| `FILE_SIZE` / `MIME_TYPE` | `NUMBER / VARCHAR2(100)` | ขนาดไฟล์และชนิดไฟล์ (`application/pdf`) |
| `IS_ACTIVE` | `CHAR(1)` | `'Y'` / `'N'` |
| `UPLOADED_BY` / `UPLOADED_AT` | `VARCHAR2 / TIMESTAMP` | ผู้และเวลาที่อัปโหลด |

---

## 4. แผนการดำเนินงาน (Implementation Roadmap)

1. **Phase 1: Database & Master Data Setup**
   - สร้างตารางใน `gpreport` (`CONTRACT_*` 8 ตาราง) และ `webform` (`GPCNT_*` 2 ตาราง) + Sequence/Index และ Seed ข้อมูล Master Data (ประเภทสัญญา 23 รายการ, สถานะบริษัท 14 รายการ) — สิทธิ์ Viewer/Admin ใช้จากระบบ Login เดิม
   - ตั้งค่า Webform Master สำหรับ `GP-CNT` (กำหนด Flow ส่ง Legal 2 คนแบบ Parallel / Any-one-approves)
2. **Phase 2: Shared Backend (`APP_API`)**
   - พัฒนา API CRUD สัญญา, Draft, File Upload/Preview/Download, RBAC Query (ดึงโครงสร้าง Sec/Dept/Div จากระบบพนักงาน), Auto-generate Contract No., Export Excel, Master Data และ Audit Log
   - พัฒนา Email Service + Cron Job แจ้งเตือน 60/30/7 วัน และอัปเดตสถานะ Expiring Soon / Expired
3. **Phase 3: Frontend Part 1A & 1B — Project `form`**
   - **`form/contract`**: พัฒนาหน้า Home Screen (+ Draft Modal), Contract Registration, และ Contract Status & Record (User RBAC + Export Excel + ลิงก์ไปยังหน้าแก้ไขกรณี Returned)
   - **`form/gpform/GP-CNT`**: พัฒนาหน้า Webform Approval View (Legal Approve/Return/Reject) และหน้า Revision View (User แก้ไขข้อมูลกรณีถูก Return & Resubmit)
4. **Phase 4: Frontend Part 2 — `gpsystem` (Contract Record & Admin)**
   - พัฒนาหน้า Contract Record Center, Full Dashboard (Status + Division), Export Excel, Admin Edit/Soft Delete, Master Data Management และ Audit Log Viewer
5. **Phase 5: UAT & Go-Live**
   - ทดสอบครบทุก Role (`USER`, `SEM`, `DEM`, `DIM`, `Contract Viewer`, `Legal Admin`), ทดสอบ Parallel Approval, เลขรันแยก Division, Email 3 กรณี และ RBAC Isolation
