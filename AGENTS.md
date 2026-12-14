# Agent Guidelines — AMEC Webflow Form

Concise engineering rules for AI agents working in this repository (`form`).
Reference implementation: `IS-DEV` module (`application/views/isform/IS-DEV/`, `assets/script/isform/IS-DEV/`).

## 1. Engineering Mindset (Lazy Senior Dev Mode)

Lazy means efficient, not careless. The best code is the code never written.

Before writing any code, understand the problem and trace the real flow end to end, then stop at the first rung that holds:

1. Does this need to be built at all? (YAGNI)
2. Does it already exist in this codebase (`@amec/webasset`, `assets/script/service/`, `assets/script/utils.js`, or sibling modules)? Reuse it, don't rewrite it.
3. Does the standard library already do this? Use it.
4. Does a native platform feature cover it? Use it.
5. Does an already-installed dependency solve it? Use it.
6. Can this be one line? Make it one line.
7. Only then: write the minimum code that works.

**Core Rules:**

- **Bug fix = root cause, not symptom**: Grep every caller of the function you touch and fix the shared function once. Patching only the reported path leaves sibling callers broken.
- **Minimal surface area**: No unrequested abstractions, no boilerplate nobody asked for, and no new dependencies if avoidable. Prefer deletion over addition, boring over clever, and the fewest files possible.
- **Shortest working diff wins** — only after you understand the problem. The smallest change in the wrong place is a second bug.
- **Question complex requests**: Ask _"Do you actually need X, or does Y cover it?"_ when a simpler path exists.
- **Edge-case correctness**: When two stdlib approaches are the same size, pick the edge-case-correct one.
- **Document deliberate shortcuts**: Mark simplifications that cut a real corner with a known ceiling (e.g., global lock, O(n²) scan, naive heuristic) using a `ponytail:` comment naming the ceiling and upgrade path.
- **Never be lazy about**: understanding the problem, input validation at trust boundaries, error handling that prevents data loss, security, accessibility, real-world environment calibration, and anything explicitly requested.
- **Runnable check**: Non-trivial logic must leave at least one runnable check behind (e.g., a focused Playwright spec or small self-check). Trivial one-liners need no test.

## 2. Architecture & Data Fetching

- **No PHP Data APIs**: Never create or call CodeIgniter controllers/models for new frontend data fetching or mutations.
- **PHP Scope**: `application/controllers` and `application/views` are strictly for Blade rendering, routing, session/auth, and `lang`.
- **Frontend API Only**: All data operations must call the External API (`process.env.APP_API`) from JS modules (`assets/script/**`) via `@amec/webasset/api/fetch-utils` (or existing wrappers in `@amec/webasset/api/*` and `assets/script/service/*`).

## 3. Views (Blade, Tailwind CSS, DaisyUI & `.webform-theme`)

- **Modular Partials**: Split every non-trivial view into small, focused partial files inside a sibling directory matching the main view name (do **not** nest a `partials/` folder). Keep main views (`create.blade.php`, `show.blade.php`, etc.) short — layout, `@include(...)`, and `<script>` only.
    ```text
    application/views/isform/IS-DEV/
    ├── create.blade.php                # Main layout + @include + script tag
    ├── create/
    │   ├── request-detail.blade.php
    │   ├── expected-outcome.blade.php
    │   ├── efficiency-gains.blade.php
    │   ├── investment.blade.php
    │   └── table-benefit.blade.php
    ├── show.blade.php                  # View-only layout + @include + script tag
    └── show/
        ├── request-detail.blade.php
        ├── expected-outcome.blade.php
        ├── sem-approver.blade.php
        └── developer.blade.php
    ```
- **Tailwind-First & Scoped Styling**:
    - Style primarily with Tailwind CSS and DaisyUI utility classes. Avoid inline `<style>` or `@section('styles')` blocks in Blade views.
    - Shared form styles belong in `assets/style/webform.css` and **must** be scoped under `.webform-theme` so legacy forms are never affected (see `.agents/skills/webform-theme/SKILL.md` for create/edit/view-only patterns and `.table-edit` grid tables).
- **Typography & Sizing**:
    - Avoid tiny text (`text-[9px]`, `text-[10px]`, `text-[11px]`). Do not use `text-xs` for body text, table cells, form labels, or primary buttons (reserve `text-xs` for secondary metadata/helpers only).
    - Defaults: `text-sm`–`text-base` for body/labels/tables; `text-base`–`text-lg` for card/section/table headers; `text-2xl`+ for page titles.
    - DaisyUI controls (`input`, `select`, `textarea`, `btn`, `table`, `badge`): use default or `-sm`; avoid `-xs` variants.

## 4. JavaScript (ES Modules & Rspack)

- **ES Modules Only**: Write all scripts using standard ESM (`import` / `export`).
- **Rspack Entry Registration**: Register each page entry in `assets/script/<group>/entry.js` (auto-loaded by `rspack.config.js` → `assets/dist/js/[name].js`).
- **Separation of Concerns** (follow `assets/script/isform/IS-DEV/`):
    - `index.js` / `view.js` (Rspack entries): page bootstrap, init, and DOM event orchestration only.
    - Split logic and rendering into dedicated files and `import` them:
        - `data.js`: API calls, constants, data normalization.
        - `shared.js`: helpers/renderers shared across create, edit, and view pages.
        - Feature modules (`form-create.js`, `form-view.js`, `benefit.js`, `investment.js`, `labor.js`, etc.): focused UI rendering, state, and actions.
    ```text
    assets/script/isform/
    ├── entry.js                        # Rspack entry map
    └── IS-DEV/
        ├── index.js                    # Entry point (create/edit)
        ├── view.js                     # Entry point (view-only)
        ├── data.js                     # Page API & domain helpers
        ├── shared.js                   # Shared renderers & helpers
        ├── form-create.js              # Create/edit orchestration
        ├── form-view.js                # View-only orchestration
        ├── benefit.js                  # Feature-specific module
        ├── investment.js               # Feature-specific module
        └── labor.js                    # Feature-specific module
    ```

## 5. UI Components & Utilities (`@amec/webasset` First)

Before modifying any code, you MUST read `.agents/AI_GUIDE.md` to understand project conventions and internal packages.
Never hand-roll standard UI widgets or common utilities. **Mandatory**: Consult `AI_GUIDE.md` (complete `@amec/webasset` & `assets/script/service/` export catalog) and `node_modules/@amec/webasset/package.json` before writing any helper or wrapper — strictly do **not** recreate functions that already exist in `@amec/webasset`:

- **Select (`<select>`) → Select2** (`@amec/webasset/select2`):
    - Use `setSelect2` (and `destroySelect2` when re-initializing).
    - Ensure `select2` is initialized (`import select2 from "select2"; select2();`) with `select2/dist/css/select2.min.css` and `@amec/webasset/css/select2.min.css`.
    - For `<select>` inside `<dialog>` modals, always pass `dropdownParent`.
- **Date / Time → DatePicker** (`@amec/webasset/flatpickr`):
    - Use `setDatePicker`, `setDatefpk`, `clearDatefpk`, `getFlatpickrDate`.
    - Use `@amec/webasset/dayjs` for date parsing, formatting, and calculations.
- **Table → DataTable** (`@amec/webasset/dataTable`):
    - Use `createTable` with `@amec/webasset/css/dataTable.min.css` and shared `tableOption`.
    - For compact fixed-group tables requiring `rowspan`/`colspan` in `<tbody>`, use `.table-edit` with a DB master endpoint and shared JS renderer instead of DataTables.
- **Other Standard Modules**:
    - Alerts/confirm/validation: `@amec/webasset/utils` (`showMessage`, `showConfirm`, `requiredForm`, `formRemoveError`), `@amec/webasset/validator`
    - HTTP & Domain APIs: `@amec/webasset/api/fetch-utils`, `@amec/webasset/api/webform`, `@amec/webasset/api/amec`, `@amec/webasset/api/isform`, etc.
    - Webform helpers & services: `@amec/webasset/form`, `@amec/webasset/components/*`, `assets/script/service/*`
    - Excel / PDF / Loading: `@amec/webasset/excel`, `@amec/webasset/pdfLib`, `@amec/webasset/preloader`
- Write custom functions only when verified absent in `@amec/webasset` and `assets/script/service/`, or for page-specific business logic.

## 6. Build & Verification

Run the appropriate build/test commands after making changes:

```bash
npm run build:css    # Tailwind / webform.css changes only
npm run build:js     # Rspack JS changes only
npm run build        # Both CSS and JS
npm run test:e2e     # Playwright E2E suite (or: npx playwright test tests/<path>)
```
