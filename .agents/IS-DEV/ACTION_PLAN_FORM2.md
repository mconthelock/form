# ACTION PLAN — IS-DEV & FORM-1 Developer Step, Workflow Branching & Post-Approval FORM-2

## Scope & Rules

- **Shared Core:** `IS-DEV` and `FORM-1` share `application/views/isform/IS-DEV/*` and `assets/script/isform/IS-DEV/*` (`FORM-1` is locked to `JOBTYPE` 1–2). Do not break `FORM-1`.
- **Webasset Only:** Use `@amec/webasset` (`setSelect2`, `setDatePicker`, `updateFlow`, `doaction`, `getRepresent`, `showMessage`). Never build custom UI widgets or PHP data APIs.
- **FORM-2 Rule:** `FORM-2` (`IS-FORM2`) has no standalone `/create` flow; it must be created via `POST /form/is/is-form2/auto-create` (`autoCreateForm2FromForm1()` in `IS-DEV/data.js`, idempotent). It must now trigger **only after `JOBTYPE` IN `[1, 2]` is approved to completion (`CST = 2`)**, not during developer assignment.
- **Progress Tracking:** Mark completed tasks `[x]` and record brief findings under each phase before stopping.

---

## Phase 1: Inspect Existing Contracts & `FORM-2` Trigger

- [x] Read `application/views/isform/IS-DEV/show/developer.blade.php` and record DOM IDs/classes for `<select>`, date inputs, `#btn-add-developer`, `#form1-form2-banner`, and `#table-dev-assignment`.
- [x] Read `assets/script/isform/IS-DEV/developer.js`, `form-view.js`, `data.js`, `shared.js`, and `step01-approver.js`.
- [x] Inspect `@amec/webasset/api/webform` exports to confirm exact methods/payloads for:
    - Updating Step 10 (`SYSTEM`) approver.
    - Deleting/removing Step 10 (`SYSTEM`) and completing the form (`CST = 2`).
- [x] Inspect existing `autoCreateForm2FromForm1()` and `getForm2ByForm1()` calls in `IS-DEV/developer.js` and `IS-DEV/data.js` to confirm exact request payload (`NFRMNO`, `VORGNO`, `CYEAR`, `CYEAR2`, `NRUNNO`, `EMPNO` / `APPROVER_EMPNO`, etc.) and response shape.
- [x] Confirm codebase/API convention for `IS_ITGC` value format (`'1'`/`'0'` vs `'Y'`/`'N'`).
- [x] Document findings below before moving to Phase 2.

**Phase 1 Findings:**

- **DOM IDs/classes (`developer.blade.php`):**
  - Form wrapper: `#step01-dev-form` (`hidden` by default), feedback `#step01-dev-feedback`, count `#step01-dev-count`.
  - `<select>`: `#dev-pic-select` (`name="DEV_PIC"`, `select select-bordered w-full bg-white text-sm`).
  - Date inputs: `#dev-planstart-input` (`name="DEV_PLANSTART"`, `type="text"`) and `#dev-planend-input` (`name="DEV_PLANEND"`, `type="text"`).
  - Add button: `#btn-add-developer` (`btn btn-primary w-full gap-2`, contains `.loading-spinner`).
  - ITGC checkbox: `#dev-is-itgc-wrap` (`hidden` by default), `#dev-is-itgc-input` (`type="checkbox"`, `name="IS_ITGC"`, `value="1"`, `disabled` by default).
  - FORM-2 banner: `#form1-form2-banner` (`hidden` by default; contains `#form1-form2-link`, `#form1-form2-desc`, `#form1-form2-badge`).
  - Table: `#table-dev-assignment` (`table table-sm w-full text-sm`; header columns include `.dev-itgc-col` and `.dev-action-col`, both `hidden` by default).
- **`IS_ITGC` format:** `'1'` / `'0'` string (normalized in `addDeveloperIsDev()` in `data.js`; `developer.js` checks `'1'`/`'Y'`/`true` defensively via `isItgcEnabled()`).
- **Step 10 update method:** `updateFlow({ condition: { NFRMNO, VORGNO, CYEAR, CYEAR2, NRUNNO, CSTEPNO: '10' }, VAPVNO, VREPNO })` (`PATCH /flow/updateFlow` in `@amec/webasset/api/webform/flow.js`, returns `boolean` or `{ status, message }`). Representative resolved via `resolveRepresent(devPic)` (`getRepresent`).
- **Step 10 delete / `CST = 2` method:** `deleteFlowStep({ NFRMNO, VORGNO, CYEAR, CYEAR2, NRUNNO, CSTEPNO: '10' })` (`DELETE /flow/deleteFlowStep`, returns `{ status: boolean, message: string }`), followed by `doaction({ NFRMNO, VORGNO, CYEAR, CYEAR2, NRUNNO, EMPNO, ACTION: 'approve', REMARK })` (`POST /flow/doaction`, returns `{ status: boolean, message: string }`) which completes the form (`CST = 2`) once Step 10 is removed.
- **`autoCreateForm2FromForm1` & `getForm2ByForm1` payload & response:**
  - `autoCreateForm2FromForm1`: `POST /form/is/is-form2/auto-create` (JSON) with `{ REF_NFRMNO, REF_VORGNO, REF_CYEAR, REF_CYEAR2, REF_NRUNNO, APPROVER_EMPNO, CREATED_BY }`; returns JSON object (idempotent, e.g. `{ idempotent?: boolean, ... }`).
  - `getForm2ByForm1`: `POST /form/is/is-form2/by-form1` (JSON) with `{ REF_NFRMNO, REF_VORGNO, REF_CYEAR, REF_CYEAR2, REF_NRUNNO }`; returns array of FORM-2 records (`NFRMNO`, `VORGNO`, `CYEAR`, `CYEAR2`, `NRUNNO`, `STATUS`, `SPEC_CONFIRMED_DATE`, `form.CST`, `form.formmst`).
- **Current gap summary for Phases 2–3:** Select2, Flatpickr, `IS_ITGC`, 1-developer cap, `getAssignedDeveloperPic()`, `SYSTEM_STEP_NO`/`PROJECT_JOBTYPES`, and Step 10 `updateFlow`/`deleteFlowStep` are already present in `developer.blade.php`, `developer.js`, `data.js`, `shared.js`, and `form-view.js`. Remaining work: decouple `autoCreateForm2FromForm1()` (and `autoCreateForm3FromForm1()`) from `#btn-add-developer` in `developer.js` (Phase 2), and trigger `autoCreateForm2FromForm1()` in `form-view.js` after `doaction()` succeeds for `JOBTYPE` IN `['1', '2']` at `CEXTDATA === '01'` (Phase 3), then update E2E tests and build (Phase 4).

---

## Phase 2: Developer Form UI, `IS_ITGC` & Decouple Premature `FORM-2` Creation

- [x] Convert `<select>` elements in Developer Assignment form to Select2 via `setSelect2`.
- [x] Convert date inputs in Developer Assignment form to Datepicker via `setDatePicker`.
- [x] Add `IS_ITGC` input in `developer.blade.php` (visible/enabled only when `JOBTYPE` NOT IN `['1', '2']`).
- [x] Pass `IS_ITGC` in `addDeveloperIsDev` payload (`data.js`) and render it in `#table-dev-assignment` (`developer.js`).
- [x] Enforce 1-developer cap when `JOBTYPE` NOT IN `['1', '2']`:
    - Disable/hide `#btn-add-developer` once 1 developer is assigned (re-enable if deleted).
    - Guard in click handler and `validateDeveloperAssignmentBeforeApprove()` (`count === 1`).
- [x] Keep multi-developer assignment and hide/omit `IS_ITGC` when `JOBTYPE` IN `['1', '2']`.
- [x] **Decouple `FORM-2` auto-create from `#btn-add-developer` in `developer.js`:**
    - Do NOT call `autoCreateForm2FromForm1()` when adding a developer at Step `01` (wait until final approval completes the form).
    - Keep `getForm2ByForm1()` banner (`#form1-form2-banner`) and `FORM-3` link rendering for `JOBTYPE` IN `['1', '2']` when `FORM-2` already exists (e.g., after `CST = 2`).
    - Skip `FORM-2` / `FORM-3` lookups, banners, and auto-create completely when `JOBTYPE` NOT IN `['1', '2']`.
- [x] Expose assigned developer getter (`DEV_PIC`) from `developer.js` for `form-view.js`.

---

## Phase 3: Approval Flow Branching & Post-Approval `FORM-2` Auto-Create (`form-view.js`, `shared.js`)

- [x] Add shared constants in `shared.js` (e.g., `SYSTEM_STEP_NO = '10'`, `PROJECT_JOBTYPES = ['1', '2']`).
- [x] In `form-view.js` (`handleFormAction()` when `ACTION === 'approve'` at `CEXTDATA === '01'`):
    - [x] Run `validateDeveloperAssignmentBeforeApprove()`.
    - [x] **Branch A (`JOBTYPE` NOT IN `['1', '2']`):**
        - Resolve assigned developer's representative via `getRepresent()`.
        - Update Step 10 (`SYSTEM`) approver via `updateFlow()`.
        - Execute `doaction()` to approve Step `01`. Do NOT call `autoCreateForm2FromForm1()`.
    - [x] **Branch B (`JOBTYPE` IN `['1', '2']`):**
        - Remove Step 10 (`SYSTEM`) and complete the form immediately (`CST = 2`).
        - **Post-Approval `FORM-2` Creation:** Once approval/completion (`CST = 2`) succeeds, call `autoCreateForm2FromForm1()` (`POST /form/is/is-form2/auto-create`) before `redirectWebflow()`.
        - Handle `autoCreateForm2FromForm1()` error gracefully (surface clear error via `showMessage` without breaking/reverting the completed approval flow).

---

## Phase 4: Build & Playwright E2E Verification

- [x] Run `npm run build:js` (and `npm run build:css` if Blade classes changed) with zero errors.
- [x] Update `tests/isform/IS-DEV/form.spec.js`:
    - Verify Select2 & Datepicker initialization in Developer form.
    - Verify `JOBTYPE` NOT IN `[1, 2]`: 1-developer limit, `IS_ITGC` payload/display, Step 10 update on approve, and `/form/is/is-form2/auto-create` is NOT called.
    - Verify `JOBTYPE` IN `[1, 2]`: adding developer does NOT call `/form/is/is-form2/auto-create`; approving Step `01` removes Step 10, completes form (`CST = 2`), and calls `/form/is/is-form2/auto-create` after approval succeeds.
- [x] Update/verify `tests/isform/FORM-1/form.spec.js` to confirm post-approval `FORM-2` creation and zero regressions.
- [x] Run `npx playwright test tests/isform/IS-DEV/form.spec.js` — all pass.
- [x] Run `npx playwright test tests/isform/FORM-1/form.spec.js` — all pass.
