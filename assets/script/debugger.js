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
