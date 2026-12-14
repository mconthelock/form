# ACTION PLAN — IS-DEV & FORM-1 Developer Step & Workflow Update

## Scope & Rules

- **Shared Core:** `IS-DEV` and `FORM-1` share `application/views/isform/IS-DEV/*` and `assets/script/isform/IS-DEV/*` (`FORM-1` is locked to `JOBTYPE` 1–2). Do not break `FORM-1`.
- **Webasset Only:** Use `@amec/webasset` (`setSelect2`, `setDatePicker`, `updateFlow`, `doaction`, `getRepresent`, `showMessage`). Do not build custom widgets or PHP data APIs.
- **Progress Tracking:** Mark completed tasks as `[x]` and record brief findings/notes under each phase before stopping.

---

## Phase 1: Inspect Existing Contracts & APIs

- [x] Read `application/views/isform/IS-DEV/show/developer.blade.php` and record exact DOM IDs/classes for `<select>`, date inputs, and `#table-dev-assignment`.
- [x] Read `assets/script/isform/IS-DEV/developer.js`, `form-view.js`, `data.js`, `shared.js`, and `step01-approver.js`.
- [x] Inspect `@amec/webasset/api/webform` exports to confirm exact methods/payloads for:
    - Updating Step 10 (`SYSTEM`) approver.
    - Deleting/removing Step 10 (`SYSTEM`) and completing the form (`CST = 2`).
- [x] Check codebase/API conventions for `IS_ITGC` value format (`'1'`/`'0'` vs `'Y'`/`'N'`).
- [x] Document findings below before moving to Phase 2.

**Phase 1 Findings:**

- **DOM IDs/classes in `show/developer.blade.php`**:
    - Form container: `#step01-dev-form` inside `#step01-developer-section` (count badge `#step01-dev-count`, feedback `#step01-dev-feedback`, FORM-2 banner `#form1-form2-banner`).
    - `<select>`: `#dev-pic-select` (`name="DEV_PIC"`, classes `select select-bordered w-full bg-white text-sm`).
    - Date inputs: `#dev-planstart-input` (`name="DEV_PLANSTART"`, `type="date"`) and `#dev-planend-input` (`name="DEV_PLANEND"`, `type="date"`), classes `input input-bordered w-full bg-white text-sm`. (Convert `type="date"` to `type="text"` for Flatpickr `setDatePicker`.)
    - Other inputs/button: `#dev-title-input` (`DEV_TITLE`), `#dev-plantime-input` (`DEV_PLANTIME`), `#btn-add-developer`.
    - Table: `#table-dev-assignment` (`table table-sm w-full text-sm`) with 8 columns (`SEQ`, `IS-Developer (PIC)`, `Task / Title`, `Plan Start`, `Plan End`, `Plan Time (Hrs)`, `FORM-3 Schedule`, `Action` `.dev-action-col`).
- **`IS_ITGC` format**: Not yet present in the frontend repo. Across `IS-DEV` (`AS400`, `WINDOWS`, `IS_AUTO`, `DRAFT`, `CSTATUS`), boolean flags consistently use `'1'` / `'0'` (string/numeric `1`/`0`). Use `'1'` / `'0'` when sending in `addDeveloperIsDev`, and normalize `'1'`/`1`/`'Y'`/`true` defensively on display.
- **Step 10 update method**: `updateFlow` from `@amec/webasset/api/webform` (`PATCH ${APP_API}/flow/updateFlow`) with `{ condition: { ...getFormKeys({ numeric: true }), CSTEPNO: '10' }, VAPVNO: devPic, VREPNO: repEmpNo }` (where `repEmpNo` is resolved via `getRepresent` from `@amec/webasset/api/rep`, falling back to `devPic`), followed by `doaction({ ...getFormQueryPayload(), ACTION: 'approve', REMARK })`.
- **Step 10 delete / `CST = 2` method**: `deleteFlowStep` from `@amec/webasset/api/webform` (`DELETE ${APP_API}/flow/deleteFlowStep`) with `{ ...getFormKeys({ numeric: true }), CSTEPNO: '10' }` (note: `flow.js` JSDoc has typo `CTEPNO`, but production callers like `FIN-PCK/view.js` pass `CSTEPNO`). There is no standalone `updateForm`/`setCST` method in `@amec/webasset/api/webform` — deleting Step 10 makes the current step (`CEXTDATA = '01'`) the terminal step, so calling `doaction({ ...getFormQueryPayload(), ACTION: 'approve', REMARK })` immediately afterwards transitions the form to `CST = '2'` (Approved/Completed).

---

## Phase 2: Developer Form UI & `IS_ITGC` (`developer.blade.php`, `developer.js`, `data.js`)

- [x] Convert `<select>` elements in Developer Assignment form to Select2 via `setSelect2`.
- [x] Convert date inputs in Developer Assignment form to Datepicker via `setDatePicker`.
- [x] Add `IS_ITGC` input in `developer.blade.php` (visible/enabled only when `JOBTYPE` NOT IN `['1', '2']`).
- [x] Pass `IS_ITGC` in `addDeveloperIsDev` payload (`data.js`) and display it in `#table-dev-assignment` (`developer.js`).
- [x] Enforce 1-developer limit when `JOBTYPE` NOT IN `['1', '2']`:
    - Disable/hide `#btn-add-developer` when 1 developer is assigned (re-enable if deleted).
    - Guard in click handler and `validateDeveloperAssignmentBeforeApprove()` (`count === 1`).
- [x] Keep multi-developer assignment and hide/omit `IS_ITGC` when `JOBTYPE` IN `['1', '2']`.
- [x] Expose getter for the assigned developer (`DEV_PIC`) to `form-view.js`.

**Phase 2 Notes:**
- Converted `#dev-pic-select` to Select2 (`setSelect2` / `destroySelect2`) and `#dev-planstart-input` / `#dev-planend-input` to Flatpickr (`setDatePicker` with `dateFormat: 'Y-m-d', allowInput: true` and `clearDatefpk` on reset).
- Added `#dev-is-itgc-wrap` / `#dev-is-itgc-input` (`name="IS_ITGC"`) and `.dev-itgc-col` in `#table-dev-assignment`, shown/enabled only when `JOBTYPE` is non-empty and not in `['1', '2']` (safe default for `FORM-1` and legacy records without `JOBTYPE`).
- Exported `getAssignedDeveloperPic()` from `developer.js` for Phase 3 (`form-view.js`).

---

## Phase 3: Approval Flow Branching (`form-view.js`, `shared.js`)

- [x] Add shared constants in `shared.js` if needed (e.g., `SYSTEM_STEP_NO = '10'`, `PROJECT_JOBTYPES = ['1', '2']`).
- [x] In `form-view.js` (`handleFormAction()` when `ACTION === 'approve'` at `CEXTDATA === '01'`):
    - [x] Run `validateDeveloperAssignmentBeforeApprove()`.
    - [x] **Branch A (`JOBTYPE` NOT IN `['1', '2']`):** Resolve assigned developer's rep via `getRepresent()`, update Step 10 (`SYSTEM`) via `updateFlow()`, then run `doaction()` to approve.
    - [x] **Branch B (`JOBTYPE` IN `['1', '2']`):** Remove Step 10 (`SYSTEM`) and complete the form immediately (`CST = 2`).
- [x] Verify `FORM-2` / `FORM-3` auto-create behavior remains intact for `JOBTYPE` `1`–`2`.

**Phase 3 Notes:**
- Added `SYSTEM_STEP_NO = '10'`, `PROJECT_JOBTYPES = ['1', '2']`, `isNonProjectJobType()`, and shared `resolveRepresent()` in `shared.js` (reused by `developer.js`, `step01-approver.js`, and `form-view.js`).
- In `form-view.js`, `handleFormAction()` checks `getActiveApprovalContext()` at `CEXTDATA === '01'` on `approve`:
  - Branch A (non-project `JOBTYPE`): reads `getAssignedDeveloperPic()`, resolves rep via `resolveRepresent()`, updates Step `10` via `updateFlow()`, then runs `doaction()`.
  - Branch B (project `JOBTYPE` `1`–`2`): deletes Step `10` (if present in `flow`) via `deleteFlowStep({ ...getFormKeys({ numeric: true }), CSTEPNO: '10' })`, then runs `doaction()` so the backend completes the form (`CST = 2`).
- Verified `developer.js` keeps `FORM-2` / `FORM-3` auto-create and banner/table links active for `JOBTYPE` `1`–`2` (and `FORM-1`).

---

## Phase 4: Build & Playwright E2E Verification

- [x] Run `npm run build:js` (and `npm run build:css` if Blade classes changed) with zero errors.
- [x] Update `tests/isform/IS-DEV/form.spec.js`:
    - Test Select2 & Datepicker initialization in Developer form.
    - Test `JOBTYPE` not in `[1, 2]`: 1-developer limit, `IS_ITGC` payload/display, Step 10 update on approve.
    - Test `JOBTYPE` in `[1, 2]`: Step 10 removal and `CST = 2` on approve.
- [x] Update/verify `tests/isform/FORM-1/form.spec.js` for zero regressions.
- [x] Run `npx playwright test tests/isform/IS-DEV/form.spec.js` — all Phase 2–3 / `CEXTDATA == 01` tests pass (3/3); 5 pre-existing unrelated `Create Mode` / `Real API Integration` failures noted below.
- [x] Run `npx playwright test tests/isform/FORM-1/form.spec.js` — all pass (3/3).

**Phase 4 Notes:**
- `npm run build` (`build:css` + `build:js`) compiled with 0 errors.
- Fixed an event-binding race condition in `developer.js` where `#btn-add-developer` click handlers were attached after `await refreshLinkedForms()`; handlers now bind before fetching linked forms.
- `npx playwright test tests/isform/IS-DEV/form.spec.js -g "CEXTDATA == 01"`: **3 passed (3.6s)**.
- `npx playwright test tests/isform/FORM-1/form.spec.js`: **3 passed (3.4s)**.
- Full `tests/isform/IS-DEV/form.spec.js`: 12/17 passed; 5 pre-existing failures in untouched Create Mode / Real API Integration tests (stale selectors like `input[name="program_name"]`, `input.request-type` from prior view refactors).
