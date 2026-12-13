# AI Guide — `@amec/webasset` Usage & Reuse Catalog

> **STRICT RULE FOR AI AGENTS:**
> **NEVER** write a new helper, UI wrapper, validator, formatter, file handler, or API client if it already exists in `@amec/webasset` (or in local `assets/script/service/` and `assets/script/utils.js`).
> Before writing any utility function, check this catalog and `node_modules/@amec/webasset/package.json` first.

---

## 1. Mandatory Pre-Code Check

Before creating any function or component, run through this checklist in order:

1. **Search this guide** (or `node_modules/@amec/webasset/package.json`) for an existing export.
2. **Inspect the actual implementation** in `node_modules/@amec/webasset/src/js/...` to confirm exact parameter signatures and return values — never guess arguments.
3. **Check local form wrappers** in `assets/script/service/` and `assets/script/utils.js` (e.g., `formHeader`, `formHeaderInfo`, `formFlowApproval`, `formApprovalBtn`).
4. **Only write custom code** if the capability is confirmed absent in both `@amec/webasset` and `assets/script/service/`, or is page-specific business logic.

---

## 2. Quick Lookup — "Need X? Import Y"

| Need | Use This (`import ... from ...`) | Do NOT Hand-Roll |
|---|---|---|
| HTTP requests (`GET`/`POST`/`PUT`/`DELETE`, `FormData`, error extraction) | `@amec/webasset/api/fetch-utils` (`fetchUtils`, `fetchMsgErr`, `serializeRequestBody`) | Custom `fetch()` wrappers or manual `FormData` serializers |
| Toast / Alert / Error / Confirm dialog | `@amec/webasset/utils` (`showMessage`, `showErrorMessage`, `showConfirm`) | Raw `Swal.fire(...)` boilerplate |
| Required form validation & error classes | `@amec/webasset/utils` (`requiredForm`, `RequiredElement`, `formRemoveError`, `addClassError`, `removeClassError`, `resetForm`) | Manual `.req` loop or custom invalid class toggling |
| Thai/English input validation | `@amec/webasset/validator` (`thaionly`, `engonly`, `validateMessage`) | Custom regex validators for Thai/Eng |
| Number formatting / comma stripping / rounding | `@amec/webasset/utils` (`formatNumber`, `removeComma`, `roundNumber`, `setRound`, `intVal`, `showDigits`) | Custom `toLocaleString` / regex comma helpers |
| Date formatting / date math / fiscal year | `@amec/webasset/dayjs` (`formatDate`, `now`, `today`, `addDays`, `subtractDays`, `isValidDate`, `parseDate`, `getDuration`, etc.) & `@amec/webasset/utils` (`getFYear`) | Custom `new Date()` string builders or `Intl` wrappers |
| Date / Time picker | `@amec/webasset/flatpickr` (`setDatePicker`, `setDatefpk`, `clearDatefpk`, `getFlatpickrDate`, `getDayOff`, `getSchedule`) | Raw `flatpickr(...)` initialization |
| Searchable `<select>` | `@amec/webasset/select2` (`setSelect2`, `setSelect2Data`, `destroySelect2`, `clearSelect2`, `changeDataSelect2`, `formatUser`, `formatAvatar`) | Raw `$(el).select2(...)` |
| DataTable | `@amec/webasset/dataTable` (`createTable`, `tableOption`, `destroyTable`, `getSelectedData`, `setStickyColumns`, `createColumnFilters`, `setCellEditable`, `tableFillSelect`) | Raw `new DataTable(...)` without shared options |
| Loading overlay / Skeleton / Double-submit lock | `@amec/webasset/preloader` (`showLoader`, `showbgLoader`), `@amec/webasset/skeleton`, `@amec/webasset/lock` (`withLock`) | Custom spinner DOM injection or manual boolean locks |
| File upload / Drag-drop / Display / Preview / Download | `@amec/webasset/components/fileUpload`, `@amec/webasset/components/showFile`, `@amec/webasset/dragdrop`, `@amec/webasset/file`, `@amec/webasset/fancybox`, `@amec/webasset/api/file` | Custom `FileReader` / `<a download>` / extension checks |
| Excel import/export | `@amec/webasset/excel` (`exportExcel`, `downloadBlob`, `readInput`, `getFileExcelJS`, `applyStyleToRange`, etc.) | Raw `ExcelJS` / `Blob` download boilerplate |
| PDF generation / stamp / viewer | `@amec/webasset/pdfLib`, `@amec/webasset/jsPDF`, `@amec/webasset/components/pdfViewer`, `@amec/webasset/api/pdf` | Raw PDF blob/viewer code |
| Webform header, approval flow & actions | `assets/script/service/form.js` (`formHeader`, `formHeaderInfo`, `formFlowApproval`, `formApprovalBtn`, `setRequester`) + `@amec/webasset/form` + `@amec/webasset/api/webform` | Manual flow/header rendering or direct flow fetch calls |
| Employee / Organization / Department / Section lookup | `@amec/webasset/api/amec`, `@amec/webasset/api/organizations`, `@amec/webasset/api/sequence-org`, `@amec/webasset/employee` | Custom `/employee` or `/org` fetch calls |
| URL params / UUID / FormData helpers / Textarea autosize | `@amec/webasset/utils` (`getUrlParams`, `generateUUID`, `formDataToObject`, `filterFormData`, `logFormData`, `autosizeTextarea`, `openNewTab`, `openNewWindow`) | Custom `URLSearchParams` loops or UUID generators |

---

## 3. Anti-Patterns (Strictly Forbidden)

```js
// BAD: Hand-rolling alert/confirm
Swal.fire({ icon: 'error', title: 'Error', text: msg });
// GOOD:
import { showMessage, showConfirm } from '@amec/webasset/utils';
showMessage(msg, 'error');

// BAD: Hand-rolling number/comma parsing
const num = parseFloat(val.replace(/,/g, '')) || 0;
// GOOD:
import { removeComma, formatNumber, intVal } from '@amec/webasset/utils';

// BAD: Hand-rolling Select2 or Flatpickr directly
$('#dept').select2({ width: '100%' });
flatpickr('#date', { dateFormat: 'Y-m-d' });
// GOOD:
import select2 from 'select2';
import { setSelect2 } from '@amec/webasset/select2';
import { setDatePicker } from '@amec/webasset/flatpickr';
select2();
await setSelect2({ element: '#dept' });
setDatePicker({ element: '#date' });

// BAD: Hand-rolling fetch + error parsing for External API
const res = await fetch(`${process.env.APP_API}/...`);
if (!res.ok) throw new Error(await res.text());
// GOOD:
import { fetchUtils, fetchMsgErr } from '@amec/webasset/api/fetch-utils';

// BAD: Hand-rolling employee/org/webform API calls
fetch(`${process.env.APP_API}/amec/employee/${empno}`);
// GOOD:
import { getEmployee, getAllDepartment, getAllSection } from '@amec/webasset/api/amec';
import { getFormDetail, createForm, doaction } from '@amec/webasset/api/webform';
```

---

## 4. Complete `@amec/webasset` Export Catalog

### 4.1 Core Utilities & Validation

- **`@amec/webasset/utils`**:
  - Environment & URL: `host`, `root`, `selfLocation`, `schema`, `selfLocationPath`, `getUrlParams`, `openNewWindow`, `openNewTab`
  - Alerts & Confirm: `showMessage`, `showErrorMessage`, `showConfirm`, `renderLoadError`
  - Form & DOM: `resetForm`, `formRemoveError`, `requiredForm`, `RequiredElement`, `addClassError`, `removeClassError`, `autosizeTextarea`, `logFormData`, `formDataToObject`, `filterFormData`, `getAllAttr`, `focusLastLength`, `setVariableCss`, `setVarCss`
  - Numbers & Strings: `setRound`, `removeComma`, `roundNumber`, `formatNumber`, `showDigits`, `intVal`, `makeAcronym`, `generateUUID`, `numberToAlphabetRevision`, `alphabetToNumberRevision`, `revisionCode`, `ordinalIndicator`, `getTextAtIndex`, `expandNumberRanges`, `generateRandomColors`
  - Date / Schedule: `addMinutesToTime`, `getLastWednesday`, `getFYear`, `dateToSchedule`, `scheduleString`
  - Ajax / Auth: `ajaxOptionsLoad`, `ajaxOptions`, `getData`, `checkAuthen`, `getUserLogin`, `logtest`
- **`@amec/webasset/validator`**: `validateMessage`, `thaionly`, `engonly`
- **`@amec/webasset/dayjs`**: `formatDate`, `toExcelDate`, `parseTimestamp`, `parseDate`, `getFormattedDate`, `now`, `today`, `tomorrow`, `yesterday`, `isValidDate`, `isToday`, `isTomorrow`, `isYesterday`, `isFuture`, `isPast`, `addDays`, `subtractDays`, `getDuration`, `isSameDay`, `isSameMonth`, `isSameYear`, `getYear`, `getQuarter`, `getMonth`, `getMonthName`, `getMonthShortName`, `getMonthLongName`, `getDate`, `getTime`, `getDayOfWeek`, `getWeekday`, `getWeekdayName`, `getWeekNumber`, `getWeekOfYear`, `getWeekOfMonth`, `getDaysInMonth`, `getDaysInYear`, `getStartOfDay`, `getEndOfDay`, `getStartOfMonth`, `getEndOfMonth`, `getStartOfYear`, `getEndOfYear`, `getUnixTimestamp`, `getISODate`, `getUTCDate`
- **`@amec/webasset/crypto`**: `encryptText`, `decryptText`
- **`@amec/webasset/lock`**: `withLock`
- **`@amec/webasset/jsCookie`**: `getCookie`, `setCookie`, `deleteCookie`, `getTimeLeft`, `extendSession`
- **`@amec/webasset/config`**: `setConfig`, `getConfig`
- **`@amec/webasset/default.config`**: `defaultConfig`

### 4.2 UI Widgets (Select2, Flatpickr, DataTable, Loading, Media)

- **`@amec/webasset/select2`**: `setSelect2`, `setSelect2Data`, `destroySelect2`, `clearSelect2`, `changeDataSelect2`, `flagSelect`, `s2opt`, `s2disableSearch`, `formatUser`, `formatAvatar`, `formatState`
  - Always load CSS: `select2/dist/css/select2.min.css` and `@amec/webasset/css/select2.min.css`
  - Inside `<dialog>` modals, always pass `dropdownParent`
- **`@amec/webasset/flatpickr`**: `setDatePicker`, `setDatefpk`, `clearDatefpk`, `getFlatpickrDate`, `parseStringToDate`, `getDayOff`, `getSchedule`, `getameccalendar`, `dayOff`, `schedule`, `fpkDayOff`, `fpkSchedule`, `fpkOpt`, `fpkTimeOpt`, `fpkReadonly`, `fpkAltInputClass`, `fpkFieldset`, `fpkFieldsetOpt`, `fpkInput`, `fpkClear`, `fpkToggle`, `fpkSave`, `initLocalCache`
- **`@amec/webasset/dataTable`**: `createTable`, `tableSetup`, `tableOption`, `destroyTable`, `getSelectedData`, `selectColumn`, `setStickyColumns`, `headerSticky`, `createColumnFilters`, `setCellEditable`, `tableFillSelect`, `newRow`, `getColumn`, `getRow`, `getTableID`, `handleNote`, `dataTableSm`, `domScrollTailwind4`, `domScrollDefault`, `generateDomScroll`, `initJoin`, `scrollToRight`, `scrollToBottom`, `fixedscroll`
  - Load CSS: `@amec/webasset/css/dataTable.min.css` (and `@amec/webasset/css/dataTable-inline-edit.min.css` for inline edit)
- **`@amec/webasset/preloader`**: `showLoader`, `showbgLoader`
- **`@amec/webasset/skeleton`**: `skeleton`, `skeletons`, `dataTableSkeleton`, `formDetailSkeleton`, `formSubmitSkeleton`
- **`@amec/webasset/fancybox`**: `openImgDialog`, `fancyDialog`, `setFancyImage`, `fancyboxBasic`, `fancyboxByData`, `fancyboxWithFile`, `createFancyObjectURL`, `fancybox`, `carousel`, `carouselAuto`, `carouselContainer`, `carouselContent`, `carouselSlide`, `carouselAutoOption`, `navContainer`, `navContent`, `carouselNavOpt`
- **`@amec/webasset/tooltip`**: `customTooltip`, `tooltipWhenOverflow`
- **`@amec/webasset/tour`**: `Tour`
- **`@amec/webasset/apexCharts`**: `ChartManager`
- **`@amec/webasset/input-crud`**: `fieldAddInput`, `addInput`, `removeInput`, `resetInput`, `setInput`
- **`@amec/webasset/fieldAdd`**: `fieldAddInit`, `listInit`

### 4.3 Reusable UI Components (`@amec/webasset/components/*`)

- **`@amec/webasset/components/buttons`**: `createBtn`, `activatedBtn`, `activatedBtnRow`
- **`@amec/webasset/components/context-menu`**: `ContextMenu`
- **`@amec/webasset/components/dynamicInputManager`**: `DynamicFieldManager`
- **`@amec/webasset/components/fileUpload`**: `FileUpload`, `getFileUploadInstance`
- **`@amec/webasset/components/showFile`**: `ShowFile`, `getShowFileInstance`
- **`@amec/webasset/components/form`**: `fieldset`, `input`, `select`, `radio`, `webflowSubmit`, `getformDetail`, `btnClass`, `inputClass`, `selectClass`, `radioClass`, `fieldClass`, `elementOpt`, `fieldsetOpt`
- **`@amec/webasset/components/modal`**: `setModal`, `createModal`
- **`@amec/webasset/components/tabs`**: `Tabs`
- **`@amec/webasset/components/steps`**: `Steps`
- **`@amec/webasset/components/pdfViewer`**: `PdfViewer`, `getPdfViewer`
- **`@amec/webasset/components/profileCard`**: `EmployeeProfileCard`

### 4.4 Files, Export, Print & Hardware

- **`@amec/webasset/file`**: `fileImgFormat`, `filePdfFormat`, `fileWordFormat`, `fileExcelFormat`, `filePowerFormat`, `fileIPE`, `fileFormats`, `checkFileFormat`, `checkFileType`, `downloadInPath`, `downloadExcel`, `downloadExcelFile`, `getArrayBufferFile`, `getfileInPath`
- **`@amec/webasset/dragdrop`**: `dragDropInit`, `dragDropListImage`, `dragDropReset`, `elementDragDrop`, `fileMetadata`, `getDropFiles`, `getDropFilesByName`, `resetDragDrop`, `handleFiles`, `setFilePathToDragDrop`, `iconfont`
- **`@amec/webasset/fileExplorer`**: `createExplorer`, `classIcofont`
- **`@amec/webasset/excel`**: `exportExcel`, `downloadBlob`, `defaultExcel`, `writeExcelTemp`, `readInput`, `mergeCell`, `applyStyleToRange`, `setFormat`, `colToNumber`, `numberToCol`, `fill`, `border`, `alignment`, `convertArrayForXlsxPopulation`, `getFileExcelJS`, `excelOptions`
- **`@amec/webasset/pdfLib`**: `embedStampFont`, `downloadPdf`, `drawCircularStamp`
- **`@amec/webasset/jsPDF`**: `jsPDF`, `autoTable`, `jsPDFAutoTable`, `setFont`, `createStamp`
- **`@amec/webasset/eidtag`**: `getIDTagLabel`, `printIDTagLabel`, `getIDTagData`
- **`@amec/webasset/qrScanner`**: `default`
- **`@amec/webasset/zebraPrinter`**: `default`

### 4.5 Domain APIs & Webflow (`@amec/webasset/api/*` & related)

- **`@amec/webasset/api/fetch-utils`**: `fetchUtils`, `fetchMsgErr`, `serializeRequestBody`
- **`@amec/webasset/request`**: `request`
- **`@amec/webasset/form`**: `redirectWebflow`, `toggleActionForm`, `setformDetail`, `createForm`, `createForm2`, `deleteForm`, `showFlow`, `doaction`, `doactionWebservice`
- **`@amec/webasset/api/webform`**: `showflow`, `doaction`, `getExtData`, `checkReturn`, `checkReturnb`, `updateFlow`, `searchFlow`, `getFlowTree`, `deleteFlowStep`, `getFormDetail`, `createForm`, `getMode`, `getFormno`, `deleteFlowandForm`, `getRequestNo`, `getFormStatus`, `getFormMasterAll`, `getFormMasterByVaname`, `getFormMaster`
- **`@amec/webasset/api/amec`**: `getAllDepartment`, `getDepartmentByCode`, `getDepartment`, `getAllDivision`, `getDivisionByCode`, `getDivision`, `getAllSection`, `getSectionByCode`, `getSection`, `getEmployee`, `searchUser`, `getUser`, `getUserImage`, `displayname`, `currentUser`
- **`@amec/webasset/employee`**: `checkEmployee`, `checkEmployeeAndFocus`
- **`@amec/webasset/api/organizations`**: `getOrgTreeWithEmp`, `getSubOrganizationsWithEmp`, `getOrgTree`, `getSubOrganizations`, `checkOrgActive`
- **`@amec/webasset/api/sequence-org`**: `getSubordinates`, `getManager`, `getByPosition`
- **`@amec/webasset/api/file`**: `getFileForm`, `downloadOrOpenFile`, `getFile`, `getBase64Image`, `getListInFolder`, `deleteFile`
- **`@amec/webasset/api/mail`**: `sendmail`
- **`@amec/webasset/sendmail`**: `sendMail`, `mailForm`, `mailOpt`, `mailsubject`
- **`@amec/webasset/api/auth`**: `passwordLogin`, `directlogin`
- **`@amec/webasset/api/countries`**: `getCountries`
- **`@amec/webasset/api/docinv`**: `getApplication`, `getAllApplication`, `getAnnualFyear`
- **`@amec/webasset/api/escs`**: `getAuditMaster`, `getAuditMasterAll`, `getAuditRevision`, `getEscsItemStation`, `getEscsItems`, `getUserAuthorizeView`, `getEscsUserSection`, `getEscsUsers`
- **`@amec/webasset/api/gpreport`**: `getNews`, `createCarousel`
- **`@amec/webasset/api/isform`**: `getIsFile`
- **`@amec/webasset/api/pdf`**: `generatePdf`
- **`@amec/webasset/api/rep`**: `getRepresent`

### 4.6 Auth, App Layout & IndexedDB Cache

- **`@amec/webasset/authen`**: `redirectProduction`, `initAuthen`, `sessionTimeOut`, `setSession`, `clearAuth`
- **`@amec/webasset/navbar`**: `initNavbar`
- **`@amec/webasset/sidebar`**: `initSidebar`, `setSidebarMenu`, `expandMenu`, `menuFocus`, `timeOutLayout`
- **`@amec/webasset/indexDB`**: `getLinks`, `setLinks`, `getAuthen`, `setAuthen`, `getAmecweb`, `setAmecweb`, `setApp`, `getApp`, `getAllApps`, `deleteApp`, `clearApp`, `setImage`, `getImage`, `getAllImage`, `setInfo`, `getInfo`, `getAllInfo`, `setGroup`, `getGroup`, `getAllGroups`, `deleteGroup`, `clearGroup`, `setMenu`, `getMenu`, `getAllMenus`, `deleteMenu`, `clearMenu`, `getAllAppData`, `clearAllAppData`, `getAppDataById`, `generateSchemaHash`, `setApplication`, `setAppGroup`, `setAppMenu`, `fillImages`, `getImageByUser`, `setAvatarSelect`, `displayEmpImage`, `displayEmpInfo`

### 4.7 CSS Assets (`@amec/webasset/css/*`)

Available minified stylesheets (import in JS entry or module):
`component.min.css`, `context-menu.min.css`, `dataTable.min.css`, `dataTable-inline-edit.min.css`, `fancyBox.min.css`, `flatpickr.min.css`, `font.min.css`, `move.min.css`, `navbar.min.css`, `qrScanner.min.css`, `select2.min.css`, `sidebar.min.css`, `tabs.min.css`, `tooltip.min.css`, `utils.min.css`.

---

## 5. Local Project Services (`assets/script/service/` & `assets/script/utils.js`)

Also check these repo-local wrappers before writing form-specific helpers:

- **`assets/script/service/form.js`**: `setRequester`, `formHeader`, `formHeaderInfo`, `formFlowApproval`, `formApprovalBtn`, `toggleFormActionLoading`
- **`assets/script/service/webform.js`**: `getAmecUsers`, `getOrganizations`, `populateOrganizations`, `getPositions`, `getFormMaster`, `getFormDept`, `getFormMasterGroup`, `getFormAuthen`, `getFormAuthenList`, `getFlowMaster`
- **`assets/script/service/excel.js`**: `cloneRows`, `exportExcel`, `exportFormat`, `getTemplate`, `getSchedule`
- **`assets/script/service/report.js`**: `getReportMaster`, `getReportMasterAuthen`, `getReportAuthen`
- **`assets/script/service/docinv.js`**: `getAppsList`
- **`assets/script/utils.js`**: `host`, `uri`, `initApp`, `tableOption`, `showConfirm`, `bindTableColumnSearch`, `tableFillSelect`, `intVal`, `digits`, `hexToRgb`, `getTagColor`, `stampApp`, `setSha256`, `clientIp`, `deviceType`, `sendSession`, `saveSidebarSnapshot`, `clearSidebarSnapshot`

---

## 6. Keeping This Guide Updated

After running `npm run update:webasset` (which updates `@amec/webasset`), re-check `node_modules/@amec/webasset/package.json` and update this catalog if new exports were added or renamed.
