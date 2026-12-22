import { doaction, getFlowTree } from '@amec/webasset/api/webform';
import { showConfirm, showMessage } from '@amec/webasset/utils';

$('#debug-create').click(function () {
    const { fno, vorgno, cyear, cyear2, runno, empno, bp, cleanUrl } =
        setParam();
    window.location.href = `${cleanUrl}?no=${fno}&orgNo=${vorgno}&y=${cyear}&empno=${empno}&bp=${bp}`;
});

$('#debug-view').click(function () {
    const { fno, vorgno, cyear, cyear2, runno, empno, bp, cleanUrl } =
        setParam();
    window.location.href = `${cleanUrl}?no=${fno}&orgNo=${vorgno}&y=${cyear}&y2=${cyear2}&runno=${runno}&empno=${empno}&bp=${bp}`;
});

$('#debug-fill').click(function () {
    autoFillLeftForm();
});

function setParam() {
    const fno = $('#debug-fno').val();
    const vorgno = $('#debug-vorgno').val();
    const cyear = $('#debug-cyear').val();
    const cyear2 = $('#debug-cyear2').val();
    const runno = $('#debug-runno').val();
    const empno = $('#debug-empno').val();
    const params = new URLSearchParams(window.location.search);
    const bp = params.get('bp');
    const cleanUrl = `${window.location.origin}${window.location.pathname}`;
    return { fno, vorgno, cyear, cyear2, runno, empno, bp, cleanUrl };
}

/* ==========================================================================
 * Auto Fill Debugger Utility
 * Scans the form on the left pane and populates fields with appropriate
 * prepared Lorem Ipsum text, formatted values, and random selections.
 * ========================================================================== */

const LOREM_BANK = {
    words: [
        'lorem',
        'ipsum',
        'dolor',
        'sit',
        'amet',
        'consectetur',
        'adipiscing',
        'elit',
        'sed',
        'do',
        'eiusmod',
        'tempor',
        'incididunt',
        'ut',
        'labore',
        'et',
        'dolore',
        'magna',
        'aliqua',
        'enim',
        'ad',
        'minim',
        'veniam',
        'quis',
        'nostrud',
        'exercitation',
        'ullamco',
        'laboris',
        'nisi',
        'aliquip',
        'ex',
        'ea',
        'commodo',
        'consequat',
        'duis',
        'aute',
        'irure',
        'in',
        'reprehenderit',
        'voluptate',
        'velit',
        'esse',
        'cillum',
        'fugiat',
        'nulla',
        'pariatur',
        'excepteur',
        'sint',
        'occaecat',
        'cupidatat',
        'proident',
        'sunt',
        'culpa',
        'qui',
        'officia',
        'deserunt',
        'mollit',
    ],
    titles: [
        'Lorem Ipsum System Upgrade',
        'Dolor Sit Maintenance Request',
        'Consectetur Network Installation',
        'Tempor Equipment Procurement',
        'Magna Aliqua Service Support',
        'Ullamco Facility Inspection',
        'Commodi Software License Renewal',
        'Voluptate Production Line Setup',
    ],
    sentences: [
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
        'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
        'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
        'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
        'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.',
        'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores.',
        'Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit.',
        'Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae consequatur.',
    ],
    companies: [
        'Lorem Tech Solutions Co., Ltd.',
        'Ipsum Industrial Corp.',
        'Dolor Engineering Services Ltd.',
        'Amet Global Logistics Co., Ltd.',
        'Tempor Precision Manufacturing Ltd.',
        'Magna Supply Chain Co., Ltd.',
    ],
    names: [
        'Lorem Ipsum',
        'Dolor Sitamet',
        'Consectetur Elit',
        'Tempor Incididunt',
        'Labore Dolore',
        'Magna Aliqua',
    ],
    addresses: [
        '123 Lorem Rd., Ipsum District, Bangkok 10110',
        '456 Dolor Ave., Amet Subdistrict, Chonburi 20000',
        '789 Tempor Industrial Estate, Rayong 21140',
        '321 Magna Blvd., Aliqua Park, Samut Prakan 10540',
    ],
};

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function capitalize(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

function buildLoremWords(count) {
    const selected = [];
    for (let i = 0; i < count; i++) {
        selected.push(pickRandom(LOREM_BANK.words));
    }
    return capitalize(selected.join(' '));
}

function buildLoremParagraph(sentenceCount) {
    const picked = shuffleArray(LOREM_BANK.sentences).slice(
        0,
        Math.min(sentenceCount, LOREM_BANK.sentences.length),
    );
    return picked.join(' ');
}

function trimToMaxLength(value, el) {
    const str = String(value);
    const maxAttr = el.getAttribute('maxlength');
    if (!maxAttr) return str;
    const maxLen = parseInt(maxAttr, 10);
    if (Number.isNaN(maxLen) || maxLen <= 0 || str.length <= maxLen) {
        return str;
    }
    return str.slice(0, maxLen).trimEnd();
}

function formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function generateRandomDate(el) {
    const now = new Date();
    let minDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - 30,
    );
    let maxDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 30,
    );

    if (el.min) {
        const parsedMin = new Date(el.min);
        if (!Number.isNaN(parsedMin.getTime())) minDate = parsedMin;
    }
    if (el.max) {
        const parsedMax = new Date(el.max);
        if (!Number.isNaN(parsedMax.getTime())) maxDate = parsedMax;
    }
    if (minDate > maxDate) {
        maxDate = new Date(minDate.getTime() + 14 * 86400000);
    }

    const ts = randomInt(minDate.getTime(), maxDate.getTime());
    return new Date(ts);
}

function generateNumberValue(el, context) {
    const minAttr = el.getAttribute('min');
    const maxAttr = el.getAttribute('max');
    const stepAttr = el.getAttribute('step');

    const hasMin =
        minAttr !== null && minAttr !== '' && !Number.isNaN(Number(minAttr));
    const hasMax =
        maxAttr !== null && maxAttr !== '' && !Number.isNaN(Number(maxAttr));

    let min = hasMin ? Number(minAttr) : 1;
    let max = hasMax ? Number(maxAttr) : 100;

    if (!hasMin && !hasMax) {
        if (/year|fyear|cyear/.test(context)) {
            const yr = new Date().getFullYear();
            min = yr - 1;
            max = yr + 1;
        } else if (
            /amount|price|total|cost|payment|budget|salary/.test(context)
        ) {
            min = 500;
            max = 50000;
        } else if (/percent|pct|discount|rate/.test(context)) {
            min = 1;
            max = 100;
        } else if (/qty|quantity|unit|count|num|day|month/.test(context)) {
            min = 1;
            max = 20;
        } else if (/age/.test(context)) {
            min = 20;
            max = 60;
        }
    } else if (hasMin && !hasMax) {
        if (/amount|price|total|cost|payment|budget/.test(context)) {
            max = Math.max(min + 50000, min * 10);
        } else {
            max = min + 100;
        }
    } else if (!hasMin && hasMax) {
        min = Math.min(0, max - 100);
    }

    if (min > max) max = min;

    let step = 1;
    let decimals = 0;
    if (
        stepAttr &&
        stepAttr !== 'any' &&
        !Number.isNaN(Number(stepAttr)) &&
        Number(stepAttr) > 0
    ) {
        step = Number(stepAttr);
        const dotIdx = stepAttr.indexOf('.');
        if (dotIdx !== -1) {
            decimals = Math.min(stepAttr.length - dotIdx - 1, 2);
        }
    }

    if (decimals > 0) {
        const raw = min + Math.random() * (max - min);
        const snapped = Math.round((raw - min) / step) * step + min;
        return Math.min(max, Math.max(min, snapped)).toFixed(decimals);
    }

    const stepsCount = Math.floor((max - min) / step);
    const value = min + randomInt(0, Math.max(0, stepsCount)) * step;
    return String(Math.min(max, value));
}

function getFieldContext(el) {
    const parts = [
        el.name || '',
        el.id || '',
        el.placeholder || '',
        el.className || '',
    ];

    const $el = $(el);

    if (el.id) {
        const $forLabel = $(`label[for="${CSS.escape(el.id)}"]`);
        if ($forLabel.length) parts.push($forLabel.text());
    }

    const $closestLabel = $el.closest('label');
    if ($closestLabel.length) {
        parts.push(
            $closestLabel
                .clone()
                .children('input,select,textarea')
                .remove()
                .end()
                .text(),
        );
    }

    const $prevText = $el.closest('label').prev('span, label, div, p');
    if ($prevText.length) {
        parts.push($prevText.text());
    } else {
        const $siblingLabel = $el.prev('span, label');
        if ($siblingLabel.length) parts.push($siblingLabel.text());
    }

    const $td = $el.closest('td');
    if ($td.length) {
        const colIndex = $td.index();
        const $th = $td.closest('table').find('thead th').eq(colIndex);
        if ($th.length) parts.push($th.text());
    }

    return parts.join(' ').toLowerCase().replace(/\s+/g, ' ').trim();
}

function generateTextValue(el, context) {
    const type = (el.getAttribute('type') || 'text').toLowerCase();

    if (type === 'email' || /\b(e-?mail|mail)\b/.test(context)) {
        const w1 = pickRandom(LOREM_BANK.words);
        const w2 = pickRandom(LOREM_BANK.words);
        return trimToMaxLength(
            `${w1}.${w2}${randomInt(10, 99)}@example.com`,
            el,
        );
    }

    if (
        type === 'url' ||
        /\b(url|website|homepage|web\s*site|link)\b/.test(context)
    ) {
        return trimToMaxLength(
            `https://${pickRandom(LOREM_BANK.words)}.example.com`,
            el,
        );
    }

    if (
        type === 'tel' ||
        /\b(tel|telno|phone|mobile|fax|ext)\b/.test(context)
    ) {
        const maxAttr = parseInt(el.getAttribute('maxlength') || '0', 10);
        if (/\bext\b/.test(context) || (maxAttr > 0 && maxAttr <= 5)) {
            return trimToMaxLength(String(randomInt(1000, 9999)), el);
        }
        const phone =
            Math.random() > 0.5
                ? `08${randomInt(1, 9)}-${randomInt(100, 999)}-${randomInt(1000, 9999)}`
                : `02-${randomInt(100, 999)}-${randomInt(1000, 9999)}`;
        return trimToMaxLength(phone, el);
    }

    if (type === 'password') {
        return trimToMaxLength(`Lorem@${randomInt(1000, 9999)}`, el);
    }

    if (type === 'number' || type === 'range') {
        return generateNumberValue(el, context);
    }

    if (
        type === 'date' ||
        el._flatpickr ||
        /\b(fdate|datepicker|flatpickr)\b/.test(el.className || '')
    ) {
        return formatDate(generateRandomDate(el));
    }

    if (type === 'time') {
        if (/start|from|begin/.test(context))
            return `0${randomInt(8, 9)}:${pickRandom(['00', '30'])}`;
        if (/end|to|finish/.test(context))
            return `${randomInt(16, 18)}:${pickRandom(['00', '30'])}`;
        return `${String(randomInt(8, 17)).padStart(2, '0')}:${pickRandom(['00', '15', '30', '45'])}`;
    }

    if (type === 'datetime-local') {
        const d = formatDate(generateRandomDate(el));
        const hh = String(randomInt(8, 17)).padStart(2, '0');
        const mm = pickRandom(['00', '30']);
        return `${d}T${hh}:${mm}`;
    }

    if (type === 'month') {
        const d = generateRandomDate(el);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    }

    if (type === 'week') {
        const yr = new Date().getFullYear();
        const wk = String(randomInt(1, 52)).padStart(2, '0');
        return `${yr}-W${wk}`;
    }

    if (type === 'color') {
        return `#${Math.floor(Math.random() * 0xffffff)
            .toString(16)
            .padStart(6, '0')}`;
    }

    // Context-aware matching for text inputs
    if (
        /\b(empno|emp_no|empid|emp_id|reqby|inputby|request\s*by|requester)\b/.test(
            context,
        )
    ) {
        const debugEmp = ($('#debug-empno').val() || '').trim();
        return trimToMaxLength(debugEmp || String(randomInt(10000, 99999)), el);
    }

    if (/\b(tax|taxid|tax_id|tin)\b/.test(context)) {
        return trimToMaxLength(`01055${randomInt(10000000, 99999999)}`, el);
    }

    if (/\b(zip|postal|postcode)\b/.test(context)) {
        return trimToMaxLength(String(randomInt(10100, 10900)), el);
    }

    if (/\b(fyear|cyear|year)\b/.test(context)) {
        return trimToMaxLength(String(new Date().getFullYear()), el);
    }

    if (
        /\b(date|due|establish|birth)\b/.test(context) &&
        !/update/.test(context)
    ) {
        return trimToMaxLength(formatDate(generateRandomDate(el)), el);
    }

    if (/\b(time|starttime|endtime)\b/.test(context)) {
        if (/start|from/.test(context)) return '09:00';
        if (/end|to/.test(context)) return '17:00';
        return `${String(randomInt(8, 17)).padStart(2, '0')}:00`;
    }

    if (
        /\b(amount|price|total|cost|payment|budget|qty|quantity|percent|rate|weight|width|height|length)\b/.test(
            context,
        )
    ) {
        return trimToMaxLength(generateNumberValue(el, context), el);
    }

    if (
        /\b(company|vendor|supplier|customer|client|organization|org|branch|factory|plant)\b/.test(
            context,
        ) &&
        !/code|no|id/.test(context)
    ) {
        return trimToMaxLength(pickRandom(LOREM_BANK.companies), el);
    }

    if (
        /\b(address|addr|location|place|street|province|district)\b/.test(
            context,
        )
    ) {
        return trimToMaxLength(pickRandom(LOREM_BANK.addresses), el);
    }

    if (
        /\b(code|ref|po_?no|inv|invoice_?no|doc_?no|serial|lot|part_?no|model|no)\b/.test(
            context,
        )
    ) {
        const prefix = pickRandom(['LOR', 'IPS', 'REF', 'DOC', 'VND']);
        return trimToMaxLength(`${prefix}-${randomInt(10000, 99999)}`, el);
    }

    if (
        /\b(name|contact|person|attn|attention|fullname|firstname|lastname)\b/.test(
            context,
        )
    ) {
        return trimToMaxLength(pickRandom(LOREM_BANK.names), el);
    }

    if (/\b(subject|title|topic|header|project)\b/.test(context)) {
        return trimToMaxLength(pickRandom(LOREM_BANK.titles), el);
    }

    if (
        /\b(remark|note|reason|detail|desc|description|purpose|comment|service|job|spec|other)\b/.test(
            context,
        )
    ) {
        return trimToMaxLength(pickRandom(LOREM_BANK.sentences), el);
    }

    // Default text input: pick lorem length proportional to maxlength or width
    const maxAttr = parseInt(el.getAttribute('maxlength') || '0', 10);
    if (maxAttr > 0 && maxAttr <= 12) {
        return trimToMaxLength(buildLoremWords(1), el);
    }
    const width = el.getBoundingClientRect().width;
    if (width > 0 && width < 180) {
        return trimToMaxLength(buildLoremWords(randomInt(2, 3)), el);
    }
    if (width >= 320) {
        return trimToMaxLength(pickRandom(LOREM_BANK.titles), el);
    }
    return trimToMaxLength(buildLoremWords(randomInt(3, 5)), el);
}

function generateTextareaValue(el) {
    const rows = parseInt(el.getAttribute('rows') || '3', 10);
    const maxAttr = parseInt(el.getAttribute('maxlength') || '0', 10);
    let sentenceCount = rows >= 5 ? 3 : rows >= 3 ? 2 : 1;
    if (maxAttr > 0 && maxAttr < 140) {
        sentenceCount = 1;
    }
    return trimToMaxLength(buildLoremParagraph(sentenceCount), el);
}

function triggerFieldEvents(el, { isSelect2 = false, isText = false } = {}) {
    el.dispatchEvent(new Event('input', { bubbles: true }));
    if (isText) {
        el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
    }
    el.dispatchEvent(new Event('change', { bubbles: true }));
    if (isText) {
        el.dispatchEvent(new Event('blur', { bubbles: true }));
    }
    if (isSelect2 && window.jQuery) {
        $(el).trigger('change.select2');
    }
}

function isElementFillable(el, $debugWrapper) {
    if (!el || el.disabled || el.readOnly) return false;
    if (
        $debugWrapper &&
        $debugWrapper.length &&
        $.contains($debugWrapper[0], el)
    )
        return false;
    if (el.id === 'loading-box') return false;

    const $el = $(el);
    if (el.tagName === 'SELECT' && $el.hasClass('select2-hidden-accessible')) {
        const $s2 = $el.next('.select2-container');
        return $s2.length ? $s2.is(':visible') : $el.parent().is(':visible');
    }
    if (el._flatpickr && el._flatpickr.altInput) {
        return $(el._flatpickr.altInput).is(':visible');
    }
    return $el.is(':visible');
}

function getLeftFormScope() {
    const $debugWrapper = $('#debug-fill').closest('section').parent();
    const $leftPane = $debugWrapper.prev();
    if ($leftPane.length) {
        const $forms = $leftPane.find('form');
        return {
            $scope: $forms.length ? $forms : $leftPane,
            $debugWrapper,
        };
    }
    return {
        $scope: $('form').not($debugWrapper.find('form')),
        $debugWrapper,
    };
}

function fillChoiceFields(
    $scope,
    $debugWrapper,
    processedRadios,
    processedCheckboxes,
    processedSelects,
) {
    // 1. Radio buttons (grouped by name)
    const radioGroups = new Map();
    $scope.find('input[type="radio"]').each(function () {
        if (!isElementFillable(this, $debugWrapper)) return;
        const key = this.name || `__unnamed_radio_${Math.random()}`;
        if (processedRadios.has(key)) return;
        if (!radioGroups.has(key)) radioGroups.set(key, []);
        radioGroups.get(key).push(this);
    });

    radioGroups.forEach((radios, key) => {
        const chosen = pickRandom(radios);
        chosen.click();
        if (!chosen.checked) {
            radios.forEach((r) => {
                r.checked = r === chosen;
            });
            triggerFieldEvents(chosen);
        }
        processedRadios.add(key);
    });

    // 2. Checkboxes (grouped by name; pick 1..min(3, n) for groups, random or true if required for singles)
    const checkboxGroups = new Map();
    $scope.find('input[type="checkbox"]').each(function () {
        if (!isElementFillable(this, $debugWrapper)) return;
        if (processedCheckboxes.has(this)) return;
        const key = this.name || `__single_cb_${Math.random()}`;
        if (!checkboxGroups.has(key)) checkboxGroups.set(key, []);
        checkboxGroups.get(key).push(this);
    });

    checkboxGroups.forEach((boxes) => {
        if (boxes.length === 1) {
            const box = boxes[0];
            const isRequired = box.required || $(box).hasClass('req');
            const nextState = isRequired ? true : Math.random() >= 0.5;
            if (box.checked !== nextState) {
                box.click();
                if (box.checked !== nextState) {
                    box.checked = nextState;
                    triggerFieldEvents(box);
                }
            }
            processedCheckboxes.add(box);
            return;
        }

        const pickCount = randomInt(1, Math.min(3, boxes.length));
        const selectedSet = new Set(shuffleArray(boxes).slice(0, pickCount));
        boxes.forEach((box) => {
            const nextState = selectedSet.has(box);
            if (box.checked !== nextState) {
                box.click();
                if (box.checked !== nextState) {
                    box.checked = nextState;
                    triggerFieldEvents(box);
                }
            }
            processedCheckboxes.add(box);
        });
    });

    // 3. Selectboxes (single and multiple, including Select2)
    $scope.find('select').each(function () {
        if (processedSelects.has(this)) return;
        if (!isElementFillable(this, $debugWrapper)) return;

        const validOptions = Array.from(this.options).filter(
            (opt) => !opt.disabled && opt.value !== '',
        );
        if (!validOptions.length) return;

        const isSelect2 = $(this).hasClass('select2-hidden-accessible');
        if (this.multiple) {
            const pickCount = randomInt(1, Math.min(3, validOptions.length));
            const picked = new Set(
                shuffleArray(validOptions).slice(0, pickCount),
            );
            Array.from(this.options).forEach((opt) => {
                opt.selected = picked.has(opt);
            });
        } else {
            const chosen = pickRandom(validOptions);
            this.value = chosen.value;
        }
        triggerFieldEvents(this, { isSelect2 });
        processedSelects.add(this);
    });
}

function fillTextFields($scope, $debugWrapper) {
    const skipTypes = new Set([
        'hidden',
        'radio',
        'checkbox',
        'file',
        'button',
        'submit',
        'reset',
        'image',
    ]);

    $scope.find('input, textarea').each(function () {
        if (!isElementFillable(this, $debugWrapper)) return;

        if (this.tagName === 'TEXTAREA') {
            this.value = generateTextareaValue(this);
            triggerFieldEvents(this, { isText: true });
            return;
        }

        const type = (this.getAttribute('type') || 'text').toLowerCase();
        if (skipTypes.has(type)) return;

        const context = getFieldContext(this);
        if (this._flatpickr) {
            this._flatpickr.setDate(generateRandomDate(this), true);
            return;
        }

        this.value = generateTextValue(this, context);
        triggerFieldEvents(this, { isText: true });
    });
}

function autoFillLeftForm() {
    const { $scope, $debugWrapper } = getLeftFormScope();
    if (!$scope || !$scope.length) return;

    const processedRadios = new Set();
    const processedCheckboxes = new Set();
    const processedSelects = new Set();

    // Pass 1: Fill choices first so conditional sections/fields become visible & enabled
    fillChoiceFields(
        $scope,
        $debugWrapper,
        processedRadios,
        processedCheckboxes,
        processedSelects,
    );

    // Pass 2: Fill any newly revealed choice fields inside conditional sections
    fillChoiceFields(
        $scope,
        $debugWrapper,
        processedRadios,
        processedCheckboxes,
        processedSelects,
    );

    // Pass 3: Fill textboxes, textareas, numbers, dates, times, etc.
    fillTextFields($scope, $debugWrapper);
}

/* ==========================================================================
 * Flow Approvers & Sequential Batch Approve Debugger Utility
 * Allows selecting approvers strictly in order (no skipping steps) and
 * approving them sequentially to jump straight to a target test step.
 * ========================================================================== */

const debugFlowState = {
    flow: [],
    approvableSteps: [],
    blockedBySystemIndex: null,
    isRunning: false,
};

function escapeDebugHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function sortDebugFlowSteps(flow) {
    if (!Array.isArray(flow) || flow.length <= 1) return flow || [];

    const byStepNo = new Map();
    const nextStepSet = new Set();

    for (const item of flow) {
        const stepNo = String(item.CSTEPNO ?? '').trim();
        const nextNo = String(item.CSTEPNEXTNO ?? '').trim();
        if (!byStepNo.has(stepNo)) {
            byStepNo.set(stepNo, []);
        }
        byStepNo.get(stepNo).push(item);
        if (nextNo && nextNo !== '00') {
            nextStepSet.add(nextNo);
        }
    }

    let startStep = byStepNo.has('--')
        ? '--'
        : [...byStepNo.keys()].find((stepNo) => !nextStepSet.has(stepNo));

    if (startStep === undefined) {
        startStep = String(flow[0].CSTEPNO ?? '').trim();
    }

    const ordered = [];
    const visited = new Set();
    const queue = [startStep];

    while (queue.length > 0) {
        const currentKey = queue.shift();
        if (!currentKey || currentKey === '00' || visited.has(currentKey)) {
            continue;
        }
        const items = byStepNo.get(currentKey);
        if (!items) continue;

        visited.add(currentKey);
        for (const item of items) {
            ordered.push(item);
            const nextKey = String(item.CSTEPNEXTNO ?? '').trim();
            if (nextKey && nextKey !== '00' && !visited.has(nextKey)) {
                queue.push(nextKey);
            }
        }
    }

    for (const item of flow) {
        if (!ordered.includes(item)) {
            ordered.push(item);
        }
    }

    return ordered;
}

function getDebugStepName(dt) {
    return (
        dt?.STEPMST?.VNAME ||
        dt?.stepmst?.VNAME ||
        dt?.steps?.VNAME ||
        dt?.VNAME ||
        (dt?.CSTEPNO == '--' ? 'Requester' : `Step ${dt?.CSTEPNO ?? ''}`)
    );
}

function buildDebugSwitchUrl(empCode) {
    const url = new URL(window.location.href);
    url.searchParams.set('empno', empCode);
    url.searchParams.delete('mode');
    return url.href;
}

function buildApprovableSequence(flowList) {
    const approvableMap = new Map();
    const approvableSteps = [];
    let blockedBySystemIndex = null;

    const pendingIdx = flowList.findIndex(
        (dt) => parseInt(dt.CSTEPST, 10) === 3,
    );
    if (pendingIdx === -1) {
        return { approvableMap, approvableSteps, blockedBySystemIndex };
    }

    const indexByStepNo = new Map();
    flowList.forEach((dt, idx) => {
        const key = String(dt.CSTEPNO ?? '').trim();
        if (!indexByStepNo.has(key)) {
            indexByStepNo.set(key, []);
        }
        indexByStepNo.get(key).push(idx);
    });

    const visitedSteps = new Set();
    const pendingStepNo = String(flowList[pendingIdx].CSTEPNO ?? '').trim();
    const queue = [pendingStepNo];

    while (queue.length > 0) {
        const stepKey = queue.shift();
        if (!stepKey || stepKey === '00' || visitedSteps.has(stepKey)) {
            continue;
        }
        visitedSteps.add(stepKey);

        const indices = indexByStepNo.get(stepKey) || [];
        let hitSystem = false;
        let hitRejected = false;

        for (const i of indices) {
            const dt = flowList[i];
            const st = parseInt(dt.CSTEPST, 10);
            const apvNo = String(dt.VAPVNO ?? '').trim();

            if (st > 5) {
                hitRejected = true;
                break;
            }
            if (st === 5) continue;

            if (!apvNo || apvNo.toUpperCase() === 'SYSTEM') {
                blockedBySystemIndex = i;
                hitSystem = true;
                break;
            }

            const seqIndex = approvableSteps.length;
            approvableSteps.push({
                flowIndex: i,
                seqIndex,
                stepNo: stepKey,
                stepName: getDebugStepName(dt),
                apvNo,
                repNo: String(dt.VREPNO ?? '').trim(),
                isPending: st === 3,
            });
            approvableMap.set(i, seqIndex);

            const nextKey = String(dt.CSTEPNEXTNO ?? '').trim();
            if (nextKey && nextKey !== '00' && !visitedSteps.has(nextKey)) {
                queue.push(nextKey);
            }
        }

        if (hitSystem || hitRejected) {
            break;
        }
    }

    return { approvableMap, approvableSteps, blockedBySystemIndex };
}

function validateContiguousSelection(seqIndices) {
    if (!Array.isArray(seqIndices) || seqIndices.length === 0) return false;
    for (let i = 0; i < seqIndices.length; i++) {
        if (seqIndices[i] !== i) return false;
    }
    return true;
}

function updateApproveSelectionUI() {
    const $debugFlow = $('#debug-flow');
    const $checkboxes = $debugFlow.find('.debug-approve-cb');
    const selectedIndices = [];

    $checkboxes.each(function () {
        if (this.checked) {
            selectedIndices.push(Number(this.dataset.seqIndex));
        }
    });
    selectedIndices.sort((a, b) => a - b);

    const count = selectedIndices.length;
    const isValid = count > 0 && validateContiguousSelection(selectedIndices);
    const $approveBtn = $('#debug-approve-selected');
    const $clearBtn = $('#debug-approve-clear');
    const $targetNote = $('#debug-approve-target');

    $approveBtn
        .prop('disabled', !isValid || debugFlowState.isRunning)
        .text(count > 0 ? `Approve Selected (${count})` : 'Approve Selected');
    $clearBtn.toggleClass('hidden', count === 0 || debugFlowState.isRunning);

    if (!isValid) {
        $targetNote.addClass('hidden').text('');
        return;
    }

    const nextStep = debugFlowState.approvableSteps[count];
    if (nextStep) {
        $targetNote
            .removeClass('hidden')
            .text(`Next step: ${nextStep.stepName} (${nextStep.apvNo})`);
    } else if (debugFlowState.blockedBySystemIndex !== null) {
        $targetNote
            .removeClass('hidden')
            .text('Next step: SYSTEM (manual/auto step)');
    } else {
        $targetNote
            .removeClass('hidden')
            .text('Next step: Flow completed');
    }
}

function syncSequentialCheckboxes(changedIdx, isChecked) {
    const $checkboxes = $('#debug-flow .debug-approve-cb');

    if (isChecked) {
        for (let i = 0; i < changedIdx; i++) {
            const $prev = $checkboxes.filter(`[data-seq-index="${i}"]`);
            if (!$prev.prop('checked')) {
                $checkboxes
                    .filter(`[data-seq-index="${changedIdx}"]`)
                    .prop('checked', false);
                showMessage(
                    'ไม่อนุญาตให้เลือกข้าม Step กรุณาเลือกตามลำดับขั้นตอน',
                    'warning',
                );
                updateApproveSelectionUI();
                return;
            }
        }
        $checkboxes
            .filter(`[data-seq-index="${changedIdx + 1}"]`)
            .prop('disabled', false);
    } else {
        $checkboxes.each(function () {
            const idx = Number(this.dataset.seqIndex);
            if (idx > changedIdx) {
                this.checked = false;
                this.disabled = true;
            }
        });
    }

    updateApproveSelectionUI();
}

function setApproveControlsBusy(busy, statusText = '') {
    debugFlowState.isRunning = busy;
    const $debugFlow = $('#debug-flow');
    const $status = $('#debug-approve-status');

    if (busy) {
        $debugFlow.find('.debug-approve-cb').prop('disabled', true);
        $('#debug-approve-remark').prop('disabled', true);
        $('#debug-approve-selected').prop('disabled', true);
        $('#debug-approve-clear').addClass('hidden');
        $status.removeClass('hidden').text(statusText);
    } else {
        $('#debug-approve-remark').prop('disabled', false);
        const $checkboxes = $debugFlow.find('.debug-approve-cb');
        let lastChecked = -1;
        $checkboxes.each(function () {
            const idx = Number(this.dataset.seqIndex);
            if (this.checked) lastChecked = Math.max(lastChecked, idx);
        });
        $checkboxes.each(function () {
            const idx = Number(this.dataset.seqIndex);
            this.disabled = idx > lastChecked + 1;
        });
        $status.toggleClass('hidden', !statusText).text(statusText);
        updateApproveSelectionUI();
    }
}

function renderDebugFlow(rawFlow) {
    const $debugFlow = $('#debug-flow');
    if (!$debugFlow.length) return;

    const flowList = sortDebugFlowSteps(rawFlow);
    if (!flowList.length) {
        debugFlowState.flow = [];
        debugFlowState.approvableSteps = [];
        debugFlowState.blockedBySystemIndex = null;
        $debugFlow.empty();
        return;
    }

    const { approvableMap, approvableSteps, blockedBySystemIndex } =
        buildApprovableSequence(flowList);

    debugFlowState.flow = flowList;
    debugFlowState.approvableSteps = approvableSteps;
    debugFlowState.blockedBySystemIndex = blockedBySystemIndex;

    const currentUrl = new URL(window.location.href);
    const currentEmp = String(
        currentUrl.searchParams.get('empno') ||
            $('#debug-empno').val() ||
            $('#EMPNO').val() ||
            '',
    ).trim();

    const items = flowList
        .map((dt, idx) => {
            const apvNo = String(dt.VAPVNO ?? '').trim();
            const repNo = String(dt.VREPNO ?? '').trim();

            if (!apvNo || apvNo.toUpperCase() === 'SYSTEM') {
                if (idx === blockedBySystemIndex) {
                    return `<li class="flex items-center justify-between gap-2 p-2 rounded border border-dashed border-gray-400 bg-gray-100 text-gray-600">
                        <span class="text-xs font-semibold truncate">${idx + 1}. ${escapeDebugHtml(getDebugStepName(dt))} (SYSTEM)</span>
                        <span class="badge badge-ghost badge-sm">Stop</span>
                    </li>`;
                }
                return '';
            }

            const st = parseInt(dt.CSTEPST, 10);
            const isPending = st === 3;
            const isApproved = st === 5;
            const isRejected = st > 5;
            const isCurrentUser = apvNo === currentEmp;
            const seqIndex = approvableMap.has(idx)
                ? approvableMap.get(idx)
                : null;

            const statusBadge = isPending
                ? '<span class="badge badge-warning badge-sm">Pending</span>'
                : isApproved
                  ? '<span class="badge badge-success badge-sm">Approved</span>'
                  : isRejected
                    ? '<span class="badge badge-error badge-sm">Rejected</span>'
                    : dt.CSTEPNO == '--'
                      ? '<span class="badge badge-ghost badge-sm">Submit</span>'
                      : '<span class="badge badge-outline badge-sm">Waiting</span>';

            const rowStyle = isPending
                ? 'bg-amber-50 border-amber-400'
                : isCurrentUser
                  ? 'bg-blue-50 border-blue-300'
                  : 'bg-white border-gray-300';

            const repLink =
                repNo &&
                repNo !== apvNo &&
                repNo.toUpperCase() !== 'SYSTEM'
                    ? `<a href="${buildDebugSwitchUrl(repNo)}" class="link link-secondary text-xs font-mono ml-2" title="Open as Represent">Rep: ${escapeDebugHtml(repNo)}</a>`
                    : '';

            const checkboxHtml =
                seqIndex !== null
                    ? `<input type="checkbox"
                            class="checkbox checkbox-sm checkbox-success debug-approve-cb mt-0.5 shrink-0"
                            data-seq-index="${seqIndex}"
                            ${seqIndex > 0 ? 'disabled' : ''}
                            title="เลือกตามลำดับขั้นตอน (ห้ามข้าม Step)" />`
                    : '';

            return `<li class="flex items-start gap-2 p-2 rounded border ${rowStyle}">
                ${checkboxHtml}
                <div class="flex flex-col gap-0.5 flex-1 min-w-0">
                    <div class="flex items-center justify-between gap-1">
                        <span class="text-sm font-semibold text-gray-700 truncate">${idx + 1}. ${escapeDebugHtml(getDebugStepName(dt))}</span>
                        ${statusBadge}
                    </div>
                    <div class="flex items-center justify-between">
                        <a href="${buildDebugSwitchUrl(apvNo)}" class="link link-primary font-mono text-sm font-bold hover:underline">${escapeDebugHtml(apvNo)}${isCurrentUser ? ' (Current)' : ''}</a>
                        ${repLink}
                    </div>
                </div>
            </li>`;
        })
        .filter(Boolean)
        .join('');

    if (!items) {
        $debugFlow.empty();
        return;
    }

    const batchApproveControls =
        approvableSteps.length > 0
            ? `<div class="mt-3 pt-3 border-t border-gray-300 flex flex-col gap-2">
                <div class="text-xs text-gray-600">เลือก Approvers ตามลำดับเพื่อ Approve อัตโนมัติ (ห้ามข้าม Step)</div>
                <div id="debug-approve-target" class="text-xs font-medium text-blue-700 hidden"></div>
                <input type="text" id="debug-approve-remark" class="input input-sm w-full bg-white" placeholder="Remark (optional)" />
                <div class="flex items-center gap-2">
                    <button type="button" class="btn btn-success btn-sm flex-1 text-white" id="debug-approve-selected" disabled>Approve Selected</button>
                    <button type="button" class="btn btn-ghost btn-sm hidden" id="debug-approve-clear">Clear</button>
                </div>
                <div id="debug-approve-status" class="text-xs text-gray-700 hidden"></div>
            </div>`
            : '';

    $debugFlow.html(`
        <div class="text-sm font-bold uppercase text-gray-700 mb-2">Flow Approvers (Click to Switch)</div>
        <ul class="flex flex-col gap-1.5">${items}</ul>
        ${batchApproveControls}
    `);
}

async function fetchLiveFlow(formKeys) {
    try {
        const latestFlow = await getFlowTree(formKeys);
        if (Array.isArray(latestFlow) && latestFlow.length) {
            return sortDebugFlowSteps(latestFlow);
        }
    } catch {
        // Ignore if getFlowTree is unavailable
    }
    return null;
}

async function resolveNextPendingApprover(formKeys, fallbackStep) {
    const ordered = await fetchLiveFlow(formKeys);
    if (ordered) {
        const nextPending = ordered.find((dt) => {
            const st = parseInt(dt.CSTEPST, 10);
            const apvNo = String(dt.VAPVNO ?? '').trim();
            return st === 3 && apvNo && apvNo.toUpperCase() !== 'SYSTEM';
        });
        if (nextPending) {
            return String(nextPending.VAPVNO).trim();
        }
        return '';
    }
    return fallbackStep ? fallbackStep.apvNo : '';
}

async function loadDebugFlowFromApi() {
    const { fno, vorgno, cyear, cyear2, runno } = setParam();
    if (!fno || !vorgno || !cyear || !cyear2 || !runno) return;

    try {
        const flow = await getFlowTree({
            NFRMNO: Number(fno),
            VORGNO: String(vorgno).trim(),
            CYEAR: String(cyear).trim(),
            CYEAR2: String(cyear2).trim(),
            NRUNNO: Number(runno),
        });
        if (Array.isArray(flow) && flow.length && !debugFlowState.isRunning) {
            renderDebugFlow(flow);
        }
    } catch {
        // Silently ignore when form has no flow or page is not a flow form
    }
}

async function handleApproveSelected() {
    if (debugFlowState.isRunning) return;

    const selectedIndices = [];
    $('#debug-flow .debug-approve-cb:checked').each(function () {
        selectedIndices.push(Number(this.dataset.seqIndex));
    });
    selectedIndices.sort((a, b) => a - b);

    if (!validateContiguousSelection(selectedIndices)) {
        showMessage(
            'ไม่อนุญาตให้เลือกข้าม Step กรุณาเลือกตามลำดับขั้นตอน',
            'warning',
        );
        return;
    }

    const { fno, vorgno, cyear, cyear2, runno } = setParam();
    if (!fno || !vorgno || !cyear || !cyear2 || !runno) {
        showMessage('ข้อมูล Form Key ไม่ครบถ้วน ไม่สามารถ Approve ได้', 'error');
        return;
    }

    const selectedSteps = selectedIndices
        .map((idx) => debugFlowState.approvableSteps[idx])
        .filter(Boolean);
    const nextFallbackStep =
        debugFlowState.approvableSteps[selectedSteps.length] || null;
    const remark = String($('#debug-approve-remark').val() || '').trim();

    const stepSummary = selectedSteps
        .map(
            (s, i) =>
                `${i + 1}. ${escapeDebugHtml(s.stepName)} (${escapeDebugHtml(s.apvNo)})`,
        )
        .join('<br>');

    const confirmed = await showConfirm({
        title: `ยืนยันการ Approve (${selectedSteps.length} ขั้นตอน)`,
        message: `<div class="text-left text-sm">ระบบจะดำเนินการ Approve ตามลำดับดังนี้:<br><div class="mt-2 font-mono">${stepSummary}</div></div>`,
        acceptText: 'Approve',
        cancelText: 'Cancel',
    });
    if (!confirmed) return;

    const formKeys = {
        NFRMNO: Number(fno),
        VORGNO: String(vorgno).trim(),
        CYEAR: String(cyear).trim(),
        CYEAR2: String(cyear2).trim(),
        NRUNNO: Number(runno),
    };

    let approvedCount = 0;
    let latestLiveFlow = null;
    setApproveControlsBusy(
        true,
        `กำลังอนุมัติ (1/${selectedSteps.length})...`,
    );

    try {
        for (let i = 0; i < selectedSteps.length; i++) {
            const step = selectedSteps[i];
            let targetEmpNo = step.apvNo;

            const liveFlow = await fetchLiveFlow(formKeys);
            if (liveFlow) {
                latestLiveFlow = liveFlow;
                const liveStep =
                    liveFlow.find(
                        (dt) =>
                            String(dt.CSTEPNO ?? '').trim() === step.stepNo &&
                            String(dt.VAPVNO ?? '').trim() === step.apvNo,
                    ) ||
                    liveFlow.find(
                        (dt) => String(dt.CSTEPNO ?? '').trim() === step.stepNo,
                    );

                if (liveStep) {
                    const liveSt = parseInt(liveStep.CSTEPST, 10);
                    if (liveSt === 5) {
                        // Already approved (e.g. auto-approved by backend when consecutive approver is the same)
                        approvedCount++;
                        continue;
                    }
                    if (liveSt !== 3) {
                        const readyStep = liveFlow.find(
                            (dt) => parseInt(dt.CSTEPST, 10) === 3,
                        );
                        if (!readyStep) {
                            throw new Error(
                                `Step "${step.stepName}" (${step.apvNo}) ไม่ได้อยู่ในสถานะรอ Approve และไม่พบ Ready step ใน Flow`,
                            );
                        }
                        throw new Error(
                            `Step "${step.stepName}" (${step.apvNo}) ยังไม่พร้อม Approve (ขั้นตอนที่รอ Approve จริงคือ Step ${readyStep.CSTEPNO}: ${readyStep.VAPVNO})`,
                        );
                    }
                    targetEmpNo =
                        String(liveStep.VAPVNO ?? '').trim() || step.apvNo;
                }
            }

            setApproveControlsBusy(
                true,
                `กำลังอนุมัติ (${i + 1}/${selectedSteps.length}): ${step.stepName} (${targetEmpNo})...`,
            );

            const res = await doaction({
                ...formKeys,
                ACTION: 'approve',
                EMPNO: targetEmpNo,
                REMARK: remark,
            });

            if (!res || res.status === false) {
                const detail = res?.message || 'Unknown error';
                throw new Error(
                    `Step "${step.stepName}" (${targetEmpNo}) ไม่สำเร็จ: ${detail}`,
                );
            }
            approvedCount++;
        }

        setApproveControlsBusy(
            true,
            `อนุมัติครบ ${approvedCount} ขั้นตอนแล้ว กำลังเปิดหน้าถัดไป...`,
        );
        showMessage(`อนุมัติสำเร็จ ${approvedCount} ขั้นตอน`, 'success');

        const nextEmpNo = await resolveNextPendingApprover(
            formKeys,
            nextFallbackStep,
        );
        if (typeof window.__onDebugApproveComplete === 'function') {
            await window.__onDebugApproveComplete({
                formKeys,
                approvedCount,
                lastEmpNo:
                    selectedSteps[selectedSteps.length - 1]?.apvNo || '',
                isCompleted: !nextEmpNo,
            });
        }
        if (nextEmpNo) {
            window.location.href = buildDebugSwitchUrl(nextEmpNo);
        } else {
            window.location.reload();
        }
    } catch (err) {
        const prefix =
            approvedCount > 0
                ? `อนุมัติสำเร็จแล้ว ${approvedCount}/${selectedSteps.length} ขั้นตอน แต่หยุดเนื่องจาก: `
                : '';
        showMessage(`${prefix}${err?.message || err}`, 'error');
        setApproveControlsBusy(false, '');
        if (latestLiveFlow) {
            renderDebugFlow(latestLiveFlow);
        } else if (approvedCount > 0) {
            await loadDebugFlowFromApi();
        }
    }
}

$(document).on('change', '#debug-flow .debug-approve-cb', function () {
    const seqIdx = Number(this.dataset.seqIndex);
    syncSequentialCheckboxes(seqIdx, this.checked);
});

$(document).on('click', '#debug-approve-clear', function () {
    const $checkboxes = $('#debug-flow .debug-approve-cb');
    $checkboxes.each(function () {
        const idx = Number(this.dataset.seqIndex);
        this.checked = false;
        this.disabled = idx > 0;
    });
    updateApproveSelectionUI();
});

$(document).on('click', '#debug-approve-selected', function () {
    handleApproveSelected();
});

document.addEventListener('debugger:flow-updated', (e) => {
    if (debugFlowState.isRunning) return;
    renderDebugFlow(e.detail?.flow || []);
});

$(function () {
    if (Array.isArray(window.__debugFlowData) && window.__debugFlowData.length) {
        renderDebugFlow(window.__debugFlowData);
    } else if ($('#debug-flow').length && $('#debug-flow').is(':visible')) {
        loadDebugFlowFromApi();
    }
});
