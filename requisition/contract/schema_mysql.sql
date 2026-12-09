-- ============================================================================
-- Contract Control System - MySQL 8.0+ Database DDL & Seed Data
-- Schemas:
--   1. gpreport (Prefix: CONTRACT_) - Approved Contract Records & Master Data
--   2. webform  (Prefix: GPCNT_)    - Approval / Draft / Return Transactions
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `gpreport` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `webform`  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ============================================================================
-- PART 1: SCHEMA gpreport (CONTRACT_*)
-- ============================================================================

-- 1. Master Data: Contract Parties (คู่สัญญา)
CREATE TABLE `gpreport`.`CONTRACT_MST_PARTY` (
    `PARTY_ID`    BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `PARTY_NAME`  VARCHAR(300)    NOT NULL,
    `TAX_ID`      VARCHAR(50)     NULL,
    `ADDRESS`     VARCHAR(1000)   NULL,
    `IS_ACTIVE`   CHAR(1)         NOT NULL DEFAULT 'Y',
    `CREATED_BY`  VARCHAR(20)     NULL,
    `CREATED_AT`  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `UPDATED_BY`  VARCHAR(20)     NULL,
    `UPDATED_AT`  DATETIME        NULL ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`PARTY_ID`),
    UNIQUE KEY `UX_CONTRACT_MST_PARTY_NAME` (`PARTY_NAME`),
    CONSTRAINT `CHK_PARTY_ACTIVE` CHECK (`IS_ACTIVE` IN ('Y','N'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Master Data: คู่สัญญา (Contract Parties)';

-- 2. Master Data: Contract Types (ประเภทของสัญญา)
CREATE TABLE `gpreport`.`CONTRACT_MST_TYPE` (
    `TYPE_ID`       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `TYPE_NAME_TH`  VARCHAR(200)    NOT NULL,
    `TYPE_NAME_EN`  VARCHAR(200)    NULL,
    `SORT_ORDER`    INT             NOT NULL DEFAULT 0,
    `IS_ACTIVE`     CHAR(1)         NOT NULL DEFAULT 'Y',
    `CREATED_BY`    VARCHAR(20)     NULL,
    `CREATED_AT`    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `UPDATED_BY`    VARCHAR(20)     NULL,
    `UPDATED_AT`    DATETIME        NULL ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`TYPE_ID`),
    CONSTRAINT `CHK_TYPE_ACTIVE` CHECK (`IS_ACTIVE` IN ('Y','N'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Master Data: ประเภทของสัญญา (Type of Contract)';

-- 3. Master Data: Company Roles (สถานะของบริษัทในสัญญา)
CREATE TABLE `gpreport`.`CONTRACT_MST_ROLE` (
    `ROLE_ID`       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `ROLE_NAME_TH`  VARCHAR(200)    NOT NULL,
    `ROLE_NAME_EN`  VARCHAR(200)    NULL,
    `SORT_ORDER`    INT             NOT NULL DEFAULT 0,
    `IS_ACTIVE`     CHAR(1)         NOT NULL DEFAULT 'Y',
    `CREATED_BY`    VARCHAR(20)     NULL,
    `CREATED_AT`    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `UPDATED_BY`    VARCHAR(20)     NULL,
    `UPDATED_AT`    DATETIME        NULL ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`ROLE_ID`),
    CONSTRAINT `CHK_ROLE_ACTIVE` CHECK (`IS_ACTIVE` IN ('Y','N'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Master Data: สถานะของบริษัทในสัญญา (Company Role)';

-- 4. Running Number Control (เลขรันแยกตาม Division และปี ค.ศ.)
CREATE TABLE `gpreport`.`CONTRACT_RUNNING` (
    `DIV_PREFIX`  VARCHAR(20) NOT NULL,
    `RUN_YEAR`    SMALLINT    NOT NULL,
    `LAST_RUN_NO` INT         NOT NULL DEFAULT 0,
    `UPDATED_AT`  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`DIV_PREFIX`, `RUN_YEAR`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='ควบคุม Running Number เลขที่สัญญาแยกตาม Division และปี (Format: DIV-YYYY-0001)';

-- 6. Approved Contract Records (ตารางหลักเก็บข้อมูลสัญญาที่ Approve แล้ว / Admin สร้างตรง)
CREATE TABLE `gpreport`.`CONTRACT_RECORD` (
    `CONTRACT_ID`           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `CONTRACT_NO`           VARCHAR(30)     NOT NULL,
    `NFRMNO`                VARCHAR(10)     NULL,
    `VORGNO`                VARCHAR(10)     NULL,
    `CYEAR`                 VARCHAR(4)      NULL,
    `CYEAR2`                VARCHAR(4)      NULL,
    `NRUNNO`                BIGINT          NULL,
    `CONTRACT_NAME`         VARCHAR(500)    NOT NULL,
    `CONTRACT_TYPE_ID`      BIGINT UNSIGNED NOT NULL,
    `PARTY_ID`              BIGINT UNSIGNED NOT NULL,
    `COMPANY_ROLE_ID`       BIGINT UNSIGNED NOT NULL,
    `SIGNED_STATUS`         VARCHAR(30)     NOT NULL DEFAULT 'ACTIVE',
    `RECORD_STATUS`         VARCHAR(30)     NOT NULL DEFAULT 'APPROVED',
    `CONFIDENTIALITY_LEVEL` VARCHAR(20)     NOT NULL,
    `AUTH_SIGN_TYPE`        VARCHAR(50)     NOT NULL,
    `DELEGATE_NAME`         VARCHAR(200)    NULL,
    `DELEGATE_POSITION`     VARCHAR(200)    NULL,
    `DELEGATE_DATE`         DATE            NULL,
    `SIGNING_DATE`          DATE            NULL,
    `START_DATE`            DATE            NOT NULL,
    `END_DATE`              DATE            NULL,
    `IS_NO_END_DATE`        CHAR(1)         NOT NULL DEFAULT 'N',
    `CONTRACT_TERM_TEXT`    VARCHAR(100)    NULL,
    `RENEWAL_TYPE`          VARCHAR(30)     NULL,
    `CONTRACT_VALUE`        DECIMAL(18,2)   NULL DEFAULT 0.00,
    `PAYMENT_TERMS`         VARCHAR(1000)   NULL,
    `OWNER_EMPNO`           VARCHAR(20)     NOT NULL,
    `OWNER_NAME`            VARCHAR(200)    NULL,
    `OWNER_SEC_CODE`        VARCHAR(30)     NULL,
    `OWNER_DEPT_CODE`       VARCHAR(30)     NULL,
    `OWNER_DIV_CODE`        VARCHAR(30)     NULL,
    `OWNER_ORG_NAME`        VARCHAR(200)    NULL,
    `STORAGE_LOCATION`      VARCHAR(500)    NULL,
    `HAS_ELEC_COPY`         CHAR(1)         NOT NULL DEFAULT 'Y',
    `DESCRIPTION`           LONGTEXT        NULL,
    `APPROVED_BY`           VARCHAR(20)     NULL,
    `APPROVED_AT`           DATETIME        NULL,
    `CREATED_BY`            VARCHAR(20)     NULL,
    `CREATED_AT`            DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `UPDATED_BY`            VARCHAR(20)     NULL,
    `UPDATED_AT`            DATETIME        NULL ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`CONTRACT_ID`),
    UNIQUE KEY `UX_CONTRACT_RECORD_NO` (`CONTRACT_NO`),
    KEY `IX_CNT_REC_OWNER`   (`OWNER_EMPNO`, `OWNER_SEC_CODE`, `OWNER_DEPT_CODE`, `OWNER_DIV_CODE`),
    KEY `IX_CNT_REC_STATUS`  (`RECORD_STATUS`, `SIGNED_STATUS`, `END_DATE`),
    KEY `IX_CNT_REC_WEBFORM` (`NFRMNO`, `VORGNO`, `CYEAR`, `CYEAR2`, `NRUNNO`),
    CONSTRAINT `FK_CNT_REC_TYPE`  FOREIGN KEY (`CONTRACT_TYPE_ID`) REFERENCES `gpreport`.`CONTRACT_MST_TYPE`(`TYPE_ID`),
    CONSTRAINT `FK_CNT_REC_PARTY` FOREIGN KEY (`PARTY_ID`)         REFERENCES `gpreport`.`CONTRACT_MST_PARTY`(`PARTY_ID`),
    CONSTRAINT `FK_CNT_REC_ROLE`  FOREIGN KEY (`COMPANY_ROLE_ID`)  REFERENCES `gpreport`.`CONTRACT_MST_ROLE`(`ROLE_ID`),
    CONSTRAINT `CHK_REC_SIGNED`   CHECK (`SIGNED_STATUS` IN ('ACTIVE','EXPIRING_SOON','EXPIRED','TERMINATED')),
    CONSTRAINT `CHK_REC_STATUS`   CHECK (`RECORD_STATUS` IN ('APPROVED','CANCELLED','INACTIVE','DELETED')),
    CONSTRAINT `CHK_REC_CONF`     CHECK (`CONFIDENTIALITY_LEVEL` IN ('CONFIDENTIAL','SECRET','TOP_SECRET')),
    CONSTRAINT `CHK_REC_AUTH`     CHECK (`AUTH_SIGN_TYPE` IN ('PRESIDENT','DELEGATION')),
    CONSTRAINT `CHK_REC_NOEND`    CHECK (`IS_NO_END_DATE` IN ('Y','N')),
    CONSTRAINT `CHK_REC_ELEC`     CHECK (`HAS_ELEC_COPY` IN ('Y','N'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='ตารางหลักเก็บข้อมูลสัญญาที่ได้รับการอนุมัติแล้ว (Centralized Contract Record)';

-- 7. Approved Contract Attachments (เอกสารแนบของสัญญาที่ Approve แล้ว)
CREATE TABLE `gpreport`.`CONTRACT_ATTACHMENTS` (
    `FILE_ID`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `CONTRACT_ID`      BIGINT UNSIGNED NOT NULL,
    `DOC_CATEGORY`     VARCHAR(30)     NOT NULL,
    `ORIG_FILE_NAME`   VARCHAR(255)    NOT NULL,
    `STORED_FILE_NAME` VARCHAR(255)    NOT NULL,
    `FILE_PATH`        VARCHAR(500)    NOT NULL,
    `FILE_SIZE`        BIGINT          NULL,
    `MIME_TYPE`        VARCHAR(100)    NULL DEFAULT 'application/pdf',
    `IS_ACTIVE`        CHAR(1)         NOT NULL DEFAULT 'Y',
    `UPLOADED_BY`      VARCHAR(20)     NULL,
    `UPLOADED_AT`      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`FILE_ID`),
    KEY `IX_CNT_ATT_CONTRACT` (`CONTRACT_ID`, `DOC_CATEGORY`, `IS_ACTIVE`),
    CONSTRAINT `FK_CNT_ATT_REC` FOREIGN KEY (`CONTRACT_ID`) REFERENCES `gpreport`.`CONTRACT_RECORD`(`CONTRACT_ID`),
    CONSTRAINT `CHK_ATT_CAT`    CHECK (`DOC_CATEGORY` IN ('CHECKLIST','REVIEW_FORM','CONTRACT','SUPPORTING')),
    CONSTRAINT `CHK_ATT_ACTIVE` CHECK (`IS_ACTIVE` IN ('Y','N'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='เอกสารแนบของสัญญาที่ Approve แล้ว (Checklist, Review Form, Contract, Supporting)';

-- 8. Audit Log (ประวัติการดำเนินการและแก้ไขข้อมูล)
CREATE TABLE `gpreport`.`CONTRACT_AUDIT_LOG` (
    `LOG_ID`       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `CONTRACT_ID`  BIGINT UNSIGNED NULL,
    `FORM_REF_NO`  VARCHAR(50)     NULL,
    `MODULE_NAME`  VARCHAR(50)     NOT NULL,
    `ACTION_TYPE`  VARCHAR(30)     NOT NULL,
    `OLD_VALUE`    LONGTEXT        NULL,
    `NEW_VALUE`    LONGTEXT        NULL,
    `REMARK`       VARCHAR(1000)   NULL,
    `ACTION_BY`    VARCHAR(20)     NOT NULL,
    `ACTION_AT`    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`LOG_ID`),
    KEY `IX_CNT_AUDIT_CONTRACT` (`CONTRACT_ID`, `ACTION_AT`),
    KEY `IX_CNT_AUDIT_MODULE`   (`MODULE_NAME`, `ACTION_AT`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Audit Trail บันทึกประวัติการสร้าง แก้ไข อนุมัติ ส่งกลับ และลบข้อมูล';

-- 9. Email Notification Log (ประวัติการส่งอีเมลแจ้งเตือน)
CREATE TABLE `gpreport`.`CONTRACT_MAIL_LOG` (
    `MAIL_LOG_ID`  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `CONTRACT_ID`  BIGINT UNSIGNED NULL,
    `MAIL_TYPE`    VARCHAR(30)     NOT NULL,
    `RECIPIENTS`   VARCHAR(2000)   NOT NULL,
    `SUBJECT`      VARCHAR(500)    NOT NULL,
    `SENT_STATUS`  VARCHAR(20)     NOT NULL,
    `ERROR_MSG`    VARCHAR(2000)   NULL,
    `SENT_AT`      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`MAIL_LOG_ID`),
    KEY `IX_CNT_MAIL_TYPE` (`CONTRACT_ID`, `MAIL_TYPE`, `SENT_AT`),
    CONSTRAINT `CHK_MAIL_TYPE`   CHECK (`MAIL_TYPE` IN ('APPROVED','RETURNED','EXPIRY_60D','EXPIRY_30D','EXPIRY_7D')),
    CONSTRAINT `CHK_MAIL_STATUS` CHECK (`SENT_STATUS` IN ('SUCCESS','FAILED'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='ประวัติการส่งอีเมลแจ้งเตือน (Approved, Returned, Expiry Reminder 60/30/7 วัน)';

-- ============================================================================
-- PART 2: SCHEMA webform (GPCNT_*) - Transaction Tables
-- ============================================================================

-- 10. Webform Transaction Header (ข้อมูลสัญญาในขั้นตอน Draft / รอ Legal Approve / Returned)
CREATE TABLE `webform`.`GPCNT_FORM` (
    `NFRMNO`                VARCHAR(10)     NOT NULL,
    `VORGNO`                VARCHAR(10)     NOT NULL,
    `CYEAR`                 VARCHAR(4)      NOT NULL,
    `CYEAR2`                VARCHAR(4)      NOT NULL,
    `NRUNNO`                BIGINT          NOT NULL,
    `CONTRACT_NAME`         VARCHAR(500)    NULL,
    `CONTRACT_TYPE_ID`      BIGINT UNSIGNED NULL,
    `PARTY_ID`              BIGINT UNSIGNED NULL,
    `COMPANY_ROLE_ID`       BIGINT UNSIGNED NULL,
    `SIGNED_STATUS`         VARCHAR(30)     NULL DEFAULT 'ACTIVE',
    `CONFIDENTIALITY_LEVEL` VARCHAR(20)     NULL,
    `AUTH_SIGN_TYPE`        VARCHAR(50)     NULL,
    `DELEGATE_NAME`         VARCHAR(200)    NULL,
    `DELEGATE_POSITION`     VARCHAR(200)    NULL,
    `DELEGATE_DATE`         DATE            NULL,
    `SIGNING_DATE`          DATE            NULL,
    `START_DATE`            DATE            NULL,
    `END_DATE`              DATE            NULL,
    `IS_NO_END_DATE`        CHAR(1)         NOT NULL DEFAULT 'N',
    `CONTRACT_TERM_TEXT`    VARCHAR(100)    NULL,
    `RENEWAL_TYPE`          VARCHAR(30)     NULL,
    `CONTRACT_VALUE`        DECIMAL(18,2)   NULL DEFAULT 0.00,
    `PAYMENT_TERMS`         VARCHAR(1000)   NULL,
    `OWNER_EMPNO`           VARCHAR(20)     NOT NULL,
    `OWNER_NAME`            VARCHAR(200)    NULL,
    `OWNER_SEC_CODE`        VARCHAR(30)     NULL,
    `OWNER_DEPT_CODE`       VARCHAR(30)     NULL,
    `OWNER_DIV_CODE`        VARCHAR(30)     NULL,
    `OWNER_ORG_NAME`        VARCHAR(200)    NULL,
    `STORAGE_LOCATION`      VARCHAR(500)    NULL,
    `HAS_ELEC_COPY`         CHAR(1)         NOT NULL DEFAULT 'Y',
    `DESCRIPTION`           LONGTEXT        NULL,
    `TXN_STATUS`            VARCHAR(30)     NOT NULL DEFAULT 'DRAFT',
    `LEGAL_COMMENT`         VARCHAR(2000)   NULL,
    `REF_CONTRACT_ID`       BIGINT UNSIGNED NULL,
    `SUBMITTED_AT`          DATETIME        NULL,
    `CREATED_BY`            VARCHAR(20)     NULL,
    `CREATED_AT`            DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `UPDATED_BY`            VARCHAR(20)     NULL,
    `UPDATED_AT`            DATETIME        NULL ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`NFRMNO`, `VORGNO`, `CYEAR`, `CYEAR2`, `NRUNNO`),
    KEY `IX_GPCNT_FORM_OWNER` (`OWNER_EMPNO`, `TXN_STATUS`),
    KEY `IX_GPCNT_FORM_ORG`   (`OWNER_SEC_CODE`, `OWNER_DEPT_CODE`, `OWNER_DIV_CODE`, `TXN_STATUS`),
    CONSTRAINT `CHK_GPCNT_TXN`   CHECK (`TXN_STATUS` IN ('DRAFT','PENDING_LEGAL','RETURNED','APPROVED','REJECTED')),
    CONSTRAINT `CHK_GPCNT_NOEND` CHECK (`IS_NO_END_DATE` IN ('Y','N')),
    CONSTRAINT `CHK_GPCNT_ELEC`  CHECK (`HAS_ELEC_COPY` IN ('Y','N'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Transaction Webform GP-CNT สำหรับ Draft / ส่ง Legal อนุมัติ / แก้ไขกรณี Returned';

-- 11. Webform Transaction Attachments (เอกสารแนบในขั้นตอนขออนุมัติ)
CREATE TABLE `webform`.`GPCNT_ATTACHMENTS` (
    `FILE_ID`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `NFRMNO`           VARCHAR(10)     NOT NULL,
    `VORGNO`           VARCHAR(10)     NOT NULL,
    `CYEAR`            VARCHAR(4)      NOT NULL,
    `CYEAR2`           VARCHAR(4)      NOT NULL,
    `NRUNNO`           BIGINT          NOT NULL,
    `DOC_CATEGORY`     VARCHAR(30)     NOT NULL,
    `ORIG_FILE_NAME`   VARCHAR(255)    NOT NULL,
    `STORED_FILE_NAME` VARCHAR(255)    NOT NULL,
    `FILE_PATH`        VARCHAR(500)    NOT NULL,
    `FILE_SIZE`        BIGINT          NULL,
    `MIME_TYPE`        VARCHAR(100)    NULL DEFAULT 'application/pdf',
    `IS_ACTIVE`        CHAR(1)         NOT NULL DEFAULT 'Y',
    `UPLOADED_BY`      VARCHAR(20)     NULL,
    `UPLOADED_AT`      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`FILE_ID`),
    KEY `IX_GPCNT_ATT_FORM` (`NFRMNO`, `VORGNO`, `CYEAR`, `CYEAR2`, `NRUNNO`, `IS_ACTIVE`),
    CONSTRAINT `FK_GPCNT_ATT_FORM` FOREIGN KEY (`NFRMNO`, `VORGNO`, `CYEAR`, `CYEAR2`, `NRUNNO`)
        REFERENCES `webform`.`GPCNT_FORM` (`NFRMNO`, `VORGNO`, `CYEAR`, `CYEAR2`, `NRUNNO`),
    CONSTRAINT `CHK_GPCNT_ATT_CAT`    CHECK (`DOC_CATEGORY` IN ('CHECKLIST','REVIEW_FORM','CONTRACT','SUPPORTING')),
    CONSTRAINT `CHK_GPCNT_ATT_ACTIVE` CHECK (`IS_ACTIVE` IN ('Y','N'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='เอกสารแนบ Transaction ของ Webform GP-CNT';

-- ============================================================================
-- PART 3: SEED MASTER DATA (gpreport)
-- ============================================================================

INSERT INTO `gpreport`.`CONTRACT_MST_TYPE` (`TYPE_NAME_TH`, `SORT_ORDER`, `CREATED_BY`) VALUES
('สัญญาซื้อขาย', 1, 'SYSTEM'),
('สัญญาเช่า', 2, 'SYSTEM'),
('สัญญาเช่าซื้อ', 3, 'SYSTEM'),
('สัญญาจัดหาและติดตั้ง', 4, 'SYSTEM'),
('สัญญาบำรุงรักษา', 5, 'SYSTEM'),
('สัญญาทดสอบระบบ', 6, 'SYSTEM'),
('สัญญารับประกันสินค้า/บริการ', 7, 'SYSTEM'),
('สัญญารักษาความลับ (NDA/CA)', 8, 'SYSTEM'),
('บันทึกข้อตกลง', 9, 'SYSTEM'),
('สัญญาขนส่งสินค้า', 10, 'SYSTEM'),
('สัญญาคลังสินค้า', 11, 'SYSTEM'),
('สัญญานำเข้า-ส่งออกสินค้า', 12, 'SYSTEM'),
('สัญญาบริการสาธารณูปโภค', 13, 'SYSTEM'),
('สัญญาบริการ', 14, 'SYSTEM'),
('สัญญารับรองมาตรฐาน', 15, 'SYSTEM'),
('สัญญากำจัดของเสีย', 16, 'SYSTEM'),
('สัญญาฝึกอบรม', 17, 'SYSTEM'),
('สัญญาจ้าง', 18, 'SYSTEM'),
('สัญญารถรับส่งพนักงาน', 19, 'SYSTEM'),
('สัญญารักษาความปลอดภัย', 20, 'SYSTEM'),
('สัญญากู้ยืมเงิน', 21, 'SYSTEM'),
('สัญญาจ้างทำของ', 22, 'SYSTEM'),
('สัญญาร่วมทุน', 23, 'SYSTEM');

INSERT INTO `gpreport`.`CONTRACT_MST_ROLE` (`ROLE_NAME_TH`, `SORT_ORDER`, `CREATED_BY`) VALUES
('ผู้ขาย', 1, 'SYSTEM'),
('ผู้ซื้อ', 2, 'SYSTEM'),
('ผู้เช่า', 3, 'SYSTEM'),
('ผู้ให้เช่า', 4, 'SYSTEM'),
('ผู้รับจ้าง', 5, 'SYSTEM'),
('ผู้ว่าจ้าง', 6, 'SYSTEM'),
('ผู้รับบริการ', 7, 'SYSTEM'),
('ผู้ให้บริการ', 8, 'SYSTEM'),
('ผู้เปิดเผยข้อมูล', 9, 'SYSTEM'),
('ผู้รับข้อมูล', 10, 'SYSTEM'),
('คู่สัญญา', 11, 'SYSTEM'),
('ผู้ก่อกำเนิดของเสีย', 12, 'SYSTEM'),
('ผู้กู้', 13, 'SYSTEM'),
('ผู้ให้กู้', 14, 'SYSTEM');
