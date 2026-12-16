import {
    MALE_EXCLUDED_CAT_IDS,
    UNIFORM_FALLBACK_IMG,
    detectRequestTypeFlags,
    escapeHtml,
    formatMoney,
    getUniformImageUrl,
    sortUniformSizes,
} from './shared';

const state = {
    allCatalog: [], // all active CATOWNER=1 categories
    catalog: [], // categories visible for current employee right
    productsById: new Map(),
    categoriesById: new Map(),
    cart: [], // [{ prodId, catId, catName, catDesc, catUnit, img, size, price, qty, oldProdId }]
    activeGroup: 'ALL',
    searchQuery: '',
    requestTypeDetail: '',
    userEmpno: '',
    userRight: null, // UNIFORM_RIGHT record for current employee
    isMale: false,
};

const RIGHT_GROUP_MAP = [
    { field: 'JUMPSUIT', group: '4', label: 'ชุดหมี (Jumpsuit)' },
    { field: 'LONGSUIT', group: '2', label: 'ชุดแขนยาว (Long Suit)' },
    { field: 'OFFICESUIT', group: '3', label: 'ชุดออฟฟิศ (Office Suit)' },
    { field: 'POLOSUIT', group: '6', label: 'เสื้อโปโล (Polo)' },
];

function getAllowedGroups(right) {
    const allowed = new Set();
    if (!right) return allowed;
    for (const { field, group } of RIGHT_GROUP_MAP) {
        if (right[field] !== null && right[field] !== undefined && String(right[field]).trim() !== '') {
            allowed.add(group);
        }
    }
    return allowed;
}

function isMaternityCategory(cat) {
    const text = `${cat.catDesc} ${cat.catName}`.toLowerCase();
    return text.includes('คลุมท้อง') || text.includes('maternity');
}

function applyRightFilter() {
    const allowedGroups = getAllowedGroups(state.userRight);
    const { isTransfer, isMaternity } = detectRequestTypeFlags(
        state.requestTypeDetail,
    );

    const baseCatalog = state.isMale
        ? state.allCatalog.filter((cat) => !MALE_EXCLUDED_CAT_IDS.has(cat.catId))
        : state.allCatalog;

    if (isTransfer) {
        // ย้ายจุดงาน: แสดงชุดพนักงานทุกประเภท (CATOWNER=1) เพื่อให้เลือกตามจุดงานใหม่ได้
        state.catalog = [...baseCatalog];
    } else if (!state.userRight) {
        state.catalog = isMaternity
            ? baseCatalog.filter(isMaternityCategory)
            : [];
    } else {
        state.catalog = baseCatalog.filter((cat) => {
            if (isMaternity && isMaternityCategory(cat)) return true;
            return allowedGroups.has(String(cat.catGroup));
        });
    }

    // Remove cart items that are no longer eligible under the active catalog
    const visibleCatIds = new Set(state.catalog.map((c) => c.catId));
    state.cart = state.cart.filter((item) => visibleCatIds.has(item.catId));

    if (
        state.activeGroup !== 'ALL' &&
        !state.catalog.some((c) => String(c.catId) === state.activeGroup)
    ) {
        state.activeGroup = 'ALL';
    }

    renderUserRightBar();
    renderCategoryTabs();
    renderCatalog();
}

function renderUserRightBar() {
    const $bar = $('#unf-user-right-bar');
    const $text = $('#unf-user-right-text');
    const $badges = $('#unf-user-right-badges');
    if (!$bar.length) return;

    const { isTransfer } = detectRequestTypeFlags(state.requestTypeDetail);

    if (!state.userEmpno && !isTransfer) {
        $bar.addClass('hidden');
        return;
    }

    $bar.removeClass('hidden');

    if (isTransfer) {
        $bar.removeClass('bg-amber-50 border-amber-300 text-amber-900').addClass(
            'bg-blue-50 border-blue-200 text-blue-900',
        );
        $text.text(
            `โหมดย้ายตำแหน่งงาน (Transfer) — แสดงชุดพนักงานทุกประเภทเพื่อให้เลือกตามจุดงานใหม่`,
        );
        const currentLabels = state.userRight
            ? RIGHT_GROUP_MAP.filter(
                  ({ field }) =>
                      state.userRight[field] !== null &&
                      state.userRight[field] !== undefined &&
                      String(state.userRight[field]).trim() !== '',
              ).map(
                  ({ label }) =>
                      `<span class="badge badge-sm badge-ghost border-blue-300 bg-white text-gray-600">สิทธิ์เดิม: ${escapeHtml(label)}</span>`,
              )
            : [];
        $badges.html(currentLabels.join(''));
        return;
    }

    if (!state.userRight) {
        $bar.removeClass('bg-blue-50 border-blue-200 text-blue-900').addClass(
            'bg-amber-50 border-amber-300 text-amber-900',
        );
        $text.text(
            `รหัสพนักงาน ${state.userEmpno}: ไม่พบสิทธิ์สวัสดิการชุดพนักงาน กรุณาติดต่อฝ่ายบุคคล`,
        );
        $badges.html('');
        return;
    }

    $bar.removeClass('bg-amber-50 border-amber-300 text-amber-900').addClass(
        'bg-blue-50 border-blue-200 text-blue-900',
    );
    const rightQty = state.userRight.RIGHTQTY;
    $text.text(
        `สิทธิ์ชุดพนักงาน (${state.userEmpno})${rightQty ? ` — สิทธิ์ประจำปี ${rightQty} ชิ้น` : ''}`,
    );

    const activeLabels = RIGHT_GROUP_MAP.filter(
        ({ field }) =>
            state.userRight[field] !== null &&
            state.userRight[field] !== undefined &&
            String(state.userRight[field]).trim() !== '',
    ).map(
        ({ label }) =>
            `<span class="badge badge-sm badge-primary badge-outline bg-white">${escapeHtml(label)}</span>`,
    );
    $badges.html(activeLabels.join(''));
}

export function setUserRight(
    empno,
    right,
    { isMale = false, clearExistingCart = false } = {},
) {
    state.userEmpno = String(empno || '').trim();
    state.userRight = right || null;
    state.isMale = Boolean(isMale);
    if (clearExistingCart) {
        state.cart = [];
    }
    applyRightFilter();
    renderCart();
}

export function initCatalogData(masterList = []) {
    const activeItems = (Array.isArray(masterList) ? masterList : []).filter(
        (item) =>
            item &&
            item.category &&
            String(item.category.CATOWNER ?? '').trim() === '1' &&
            String(item.PROD_STATUS ?? '1').trim() !== '0',
    );

    state.productsById.clear();
    state.categoriesById.clear();

    const groupMap = new Map();

    for (const item of activeItems) {
        const cat = item.category;
        const catId = Number(cat.CATID);
        state.productsById.set(Number(item.PROD_ID), item);

        if (!groupMap.has(catId)) {
            groupMap.set(catId, {
                catId,
                catName: String(cat.CATNAME || '').trim(),
                catDesc: String(cat.CATDESC || cat.CATNAME || '').trim(),
                catImage: getUniformImageUrl(cat.CATIMAGE),
                catUnit: String(cat.CATUNIT || 'ชิ้น').trim(),
                catSeq: Number(cat.CATSEQ || 999),
                catGroup: String(cat.CATGROUP || '').trim(),
                items: [],
            });
        }
        groupMap.get(catId).items.push(item);
    }

    const categories = [...groupMap.values()]
        .map((cat) => ({
            ...cat,
            items: sortUniformSizes(cat.items),
        }))
        .sort((a, b) => a.catSeq - b.catSeq || a.catId - b.catId);

    categories.forEach((cat) => state.categoriesById.set(cat.catId, cat));
    state.allCatalog = categories;

    applyRightFilter();
    renderCart();
}

export function setCartRequestType(typeDetail) {
    state.requestTypeDetail = String(typeDetail || '');
    applyRightFilter();
    renderCart();
}

export function getCartItems() {
    return [...state.cart];
}

export function clearCart() {
    state.cart = [];
    renderCatalog();
    renderCart();
}

export function addToCart(prodId) {
    const id = Number(prodId);
    const product = state.productsById.get(id);
    if (!product) return;

    const existing = state.cart.find((c) => c.prodId === id);
    if (existing) {
        existing.qty = Math.min(99, existing.qty + 1);
    } else {
        const cat = state.categoriesById.get(Number(product.category.CATID));
        state.cart.push({
            prodId: id,
            catId: cat.catId,
            catName: cat.catName,
            catDesc: cat.catDesc,
            catUnit: cat.catUnit,
            img: cat.catImage,
            size: String(product.PROD_SIZES || '').trim(),
            price: Number(product.PROD_PRICE || 0),
            qty: 1,
            oldProdId: null,
        });
    }

    renderCatalog();
    renderCart();
}

export function updateCartQty(prodId, delta) {
    const id = Number(prodId);
    const idx = state.cart.findIndex((c) => c.prodId === id);
    if (idx === -1) return;

    const nextQty = state.cart[idx].qty + Number(delta);
    if (nextQty <= 0) {
        state.cart.splice(idx, 1);
    } else {
        state.cart[idx].qty = Math.min(99, nextQty);
    }

    renderCatalog();
    renderCart();
}

export function setCartOldProdId(prodId, oldProdId) {
    const item = state.cart.find((c) => c.prodId === Number(prodId));
    if (!item) return;
    item.oldProdId = oldProdId ? Number(oldProdId) : null;
}

export function removeFromCart(prodId) {
    state.cart = state.cart.filter((c) => c.prodId !== Number(prodId));
    renderCatalog();
    renderCart();
}

export function setCatalogFilter({ group, search } = {}) {
    if (group !== undefined) state.activeGroup = group;
    if (search !== undefined) state.searchQuery = String(search || '').trim();
    renderCategoryTabs();
    renderCatalog();
}

export function openSizeModal(catId) {
    const cat = state.categoriesById.get(Number(catId));
    if (!cat) return;

    $('#unf-size-modal-title').text(`${cat.catDesc} (${cat.catName})`);
    const rows = cat.items
        .map(
            (item) => `
            <tr>
                <td class="text-center font-bold">${escapeHtml(item.PROD_SIZES || '-')}</td>
                <td class="text-center font-mono">${escapeHtml(item.PROD_WIDTH || '-')}</td>
                <td class="text-center font-mono">${escapeHtml(item.PROD_HEIGHT || '-')}</td>
                <td class="text-right font-mono">${formatMoney(item.PROD_PRICE)}</td>
            </tr>`,
        )
        .join('');

    $('#unf-size-modal-tbody').html(
        rows ||
            `<tr><td colspan="4" class="text-center py-4 text-gray-400">ไม่พบข้อมูลขนาด</td></tr>`,
    );

    const modal = document.getElementById('unf-size-modal');
    if (modal && typeof modal.showModal === 'function') {
        modal.showModal();
    }
}

function renderCategoryTabs() {
    const $tabs = $('#unf-category-tabs');
    if (!$tabs.length) return;

    const buttons = [
        `<button type="button" class="btn btn-sm ${state.activeGroup === 'ALL' ? 'btn-primary' : 'btn-ghost bg-white border-gray-300'} unf-cat-tab" data-group="ALL">ทั้งหมด (${state.catalog.length})</button>`,
        ...state.catalog.map((cat) => {
            const key = String(cat.catId);
            const isActive = state.activeGroup === key;
            return `<button type="button" class="btn btn-sm ${isActive ? 'btn-primary' : 'btn-ghost bg-white border-gray-300'} unf-cat-tab" data-group="${key}">${escapeHtml(cat.catDesc)}</button>`;
        }),
    ];

    $tabs.html(buttons.join(''));
}

export function renderCatalog() {
    const $grid = $('#unf-catalog-grid');
    if (!$grid.length) return;

    const { isBuying } = detectRequestTypeFlags(state.requestTypeDetail);
    const query = state.searchQuery.toLowerCase();

    const filtered = state.catalog.filter((cat) => {
        if (
            state.activeGroup !== 'ALL' &&
            String(cat.catId) !== state.activeGroup
        ) {
            return false;
        }
        if (!query) return true;
        return (
            cat.catDesc.toLowerCase().includes(query) ||
            cat.catName.toLowerCase().includes(query)
        );
    });

    if (filtered.length === 0) {
        const { isTransfer } = detectRequestTypeFlags(state.requestTypeDetail);
        const noRight = !isTransfer && !state.userRight;
        const emptyTitle = noRight
            ? 'ยังไม่ได้รับสิทธิ์สวัสดิการชุดพนักงาน'
            : 'ไม่พบรายการยูนิฟอร์มที่ค้นหา';
        const emptyDesc = noRight
            ? 'กรุณาติดต่อฝ่ายบุคคล หรือเปลี่ยนรหัสพนักงานผู้ขอ (Requested By)'
            : 'ลองเปลี่ยนคำค้นหาหรือเลือกหมวดหมู่อื่น';
        $grid.html(`
            <div class="col-span-full flex flex-col items-center justify-center py-12 text-gray-400 border border-dashed border-gray-300 rounded-lg">
                <i class="fi ${noRight ? 'fi-rr-exclamation text-amber-500' : 'fi-rr-search'} text-3xl mb-2"></i>
                <p class="text-sm font-semibold text-gray-600">${emptyTitle}</p>
                <p class="text-xs text-gray-400 mt-1">${emptyDesc}</p>
            </div>
        `);
        return;
    }

    const cartQtyByProd = new Map(state.cart.map((c) => [c.prodId, c.qty]));

    const html = filtered
        .map((cat) => {
            const prices = cat.items
                .map((i) => Number(i.PROD_PRICE || 0))
                .filter((p) => p > 0);
            const minPrice = prices.length ? Math.min(...prices) : 0;
            const maxPrice = prices.length ? Math.max(...prices) : 0;
            const priceLabel =
                minPrice === 0
                    ? ''
                    : minPrice === maxPrice
                      ? `${formatMoney(minPrice)} บาท`
                      : `${formatMoney(minPrice)} - ${formatMoney(maxPrice)} บาท`;

            const visibleItems = cat.items.filter(
                (item) =>
                    !(
                        Number(item.PROD_REMAIN) === 0 &&
                        String(cat.catGroup) === '3'
                    ),
            );

            const sizeButtons = visibleItems
                .map((item) => {
                    const prodId = Number(item.PROD_ID);
                    const inCartQty = cartQtyByProd.get(prodId) || 0;
                    const sizeText = String(item.PROD_SIZES || '-').trim();
                    const isWide = sizeText.length > 4;
                    return `
                        <button type="button"
                            class="btn btn-sm relative ${inCartQty > 0 ? 'btn-primary' : 'btn-outline border-gray-300 text-gray-700 hover:btn-primary'} ${isWide ? 'col-span-2' : ''} unf-add-size"
                            data-prodid="${prodId}"
                            title="เพิ่มขนาด ${escapeHtml(sizeText)} ลงตะกร้า">
                            <span>${escapeHtml(sizeText)}</span>
                            ${inCartQty > 0 ? `<span class="badge badge-xs badge-warning font-mono absolute -top-2 -right-1.5">${inCartQty}</span>` : ''}
                        </button>`;
                })
                .join('');

            return `
                <article class="card bg-white border border-gray-300 shadow-xs hover:border-blue-400 transition-colors">
                    <div class="flex gap-4 p-4">
                        <figure class="w-24 h-24 shrink-0 bg-gray-50 border border-gray-200 rounded-lg p-1.5 flex items-center justify-center">
                            <img src="${escapeHtml(cat.catImage)}"
                                alt="${escapeHtml(cat.catDesc)}"
                                class="max-h-full max-w-full object-contain"
                                onerror="if(!this.dataset.err){this.dataset.err='1';this.src='${UNIFORM_FALLBACK_IMG}'}" />
                        </figure>
                        <div class="flex-1 min-w-0">
                            <div class="flex items-start justify-between gap-2">
                                <div class="min-w-0">
                                    <h3 class="font-bold text-base text-gray-800 leading-snug truncate" title="${escapeHtml(cat.catDesc)}">${escapeHtml(cat.catDesc)}</h3>
                                    <p class="text-xs text-gray-500 truncate">${escapeHtml(cat.catName)}</p>
                                </div>
                                <button type="button" class="btn btn-sm btn-ghost btn-circle text-blue-700 unf-size-info shrink-0" data-catid="${cat.catId}" title="ดูตารางขนาด">
                                    <i class="fi fi-rr-info text-lg"></i>
                                </button>
                            </div>
                            <div class="mt-2 flex flex-wrap items-center gap-2">
                                <span class="badge badge-sm badge-ghost text-gray-600">หน่วย: ${escapeHtml(cat.catUnit)}</span>
                                ${isBuying && priceLabel ? `<span class="badge badge-sm badge-success badge-outline font-mono font-semibold">${priceLabel}</span>` : ''}
                            </div>
                        </div>
                    </div>
                    <div class="px-4 pb-4 pt-2 border-t border-gray-100">
                        <div class="text-xs font-semibold text-gray-500 mb-2">เลือกขนาด (คลิกเพื่อเพิ่มลงตะกร้า):</div>
                        <div class="grid grid-cols-4 sm:grid-cols-5 gap-2">
                            ${sizeButtons}
                        </div>
                    </div>
                </article>`;
        })
        .join('');

    $grid.html(html);
}

export function renderCart() {
    const $list = $('#unf-cart-items');
    const $summary = $('#unf-cart-summary');
    const $clearBtn = $('#unf-cart-clear');
    const $priceSummary = $('#unf-price-summary');
    const $salaryWrap = $('#unf-salary-agree-wrap');

    const { isBuying, isChanging } = detectRequestTypeFlags(
        state.requestTypeDetail,
    );
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    $('#unf-cart-count').text(totalQty);

    if (state.cart.length === 0) {
        $clearBtn.addClass('hidden');
        $summary.addClass('hidden');
        $list.html(`
            <div class="flex flex-col items-center justify-center py-10 text-gray-400 border border-dashed border-gray-300 rounded-lg">
                <i class="fi fi-rr-shopping-cart text-4xl mb-2"></i>
                <p class="text-sm font-semibold text-gray-500">ยังไม่มีรายการในตะกร้า</p>
                <p class="text-xs text-gray-400">กรุณาเลือกขนาดยูนิฟอร์มจากรายการด้านซ้าย</p>
            </div>
        `);
        return;
    }

    $clearBtn.removeClass('hidden');
    $summary.removeClass('hidden');

    const itemsHtml = state.cart
        .map((item) => {
            const cat = state.categoriesById.get(item.catId);
            const lineTotal = item.price * item.qty;

            let oldSizeSelectHtml = '';
            if (isChanging && cat) {
                const options = cat.items
                    .map((opt) => {
                        const optId = Number(opt.PROD_ID);
                        const selected =
                            item.oldProdId === optId ? 'selected' : '';
                        return `<option value="${optId}" ${selected}>${escapeHtml(opt.PROD_SIZES)}</option>`;
                    })
                    .join('');
                oldSizeSelectHtml = `
                    <div class="mt-2 pt-2 border-t border-dashed border-gray-200 flex items-center gap-2">
                        <label class="text-xs font-semibold text-amber-800 whitespace-nowrap">ขนาดเดิม <span class="text-error">*</span></label>
                        <select class="select select-bordered select-sm flex-1 bg-amber-50 unf-cart-old-size" data-prodid="${item.prodId}">
                            <option value="">-- เลือกขนาดเดิม --</option>
                            ${options}
                        </select>
                    </div>`;
            }

            return `
                <div class="p-3 rounded-lg border border-gray-200 bg-gray-50/70">
                    <div class="flex gap-3 items-start">
                        <div class="w-14 h-14 shrink-0 bg-white border border-gray-200 rounded p-1 flex items-center justify-center">
                            <img src="${escapeHtml(item.img)}"
                                alt="${escapeHtml(item.catDesc)}"
                                class="max-h-full max-w-full object-contain"
                                onerror="if(!this.dataset.err){this.dataset.err='1';this.src='${UNIFORM_FALLBACK_IMG}'}" />
                        </div>
                        <div class="flex-1 min-w-0">
                            <div class="flex items-start justify-between gap-1">
                                <div class="min-w-0">
                                    <div class="font-bold text-sm text-gray-800 truncate" title="${escapeHtml(item.catDesc)}">${escapeHtml(item.catDesc)}</div>
                                    <div class="flex items-center gap-2 mt-0.5">
                                        <span class="badge badge-sm badge-primary font-mono">${escapeHtml(item.size)}</span>
                                        ${isBuying ? `<span class="text-xs font-mono text-gray-600">${formatMoney(item.price)} บ./${escapeHtml(item.catUnit)}</span>` : ''}
                                    </div>
                                </div>
                                <button type="button" class="btn btn-sm btn-ghost btn-circle text-error unf-cart-remove shrink-0" data-prodid="${item.prodId}" title="ลบรายการ">
                                    <i class="fi fi-rr-trash"></i>
                                </button>
                            </div>

                            <div class="mt-2.5 flex items-center justify-between gap-2">
                                <div class="join">
                                    <button type="button" class="btn btn-sm join-item border-gray-300 bg-white unf-cart-qty" data-prodid="${item.prodId}" data-delta="-1">
                                        <i class="fi fi-rr-minus-small"></i>
                                    </button>
                                    <span class="btn btn-sm join-item no-animation bg-white border-gray-300 font-mono min-w-10 cursor-default">${item.qty}</span>
                                    <button type="button" class="btn btn-sm join-item border-gray-300 bg-white unf-cart-qty" data-prodid="${item.prodId}" data-delta="1">
                                        <i class="fi fi-rr-plus-small"></i>
                                    </button>
                                </div>
                                ${isBuying ? `<span class="font-mono font-bold text-sm text-blue-900">${formatMoney(lineTotal)} บาท</span>` : `<span class="text-xs text-gray-500">${item.qty} ${escapeHtml(item.catUnit)}</span>`}
                            </div>
                        </div>
                    </div>
                    ${oldSizeSelectHtml}
                </div>`;
        })
        .join('');

    $list.html(itemsHtml);

    $('#unf-summary-lines').text(state.cart.length);
    $('#unf-summary-qty').text(totalQty);

    if (isBuying) {
        const subtotal = state.cart.reduce(
            (sum, item) => sum + item.price * item.qty,
            0,
        );
        const vat = subtotal * 0.07;
        const grand = subtotal + vat;

        $('#unf-summary-subtotal').text(formatMoney(subtotal));
        $('#unf-summary-vat').text(formatMoney(vat));
        $('#unf-summary-grand').text(formatMoney(grand));
        $priceSummary.removeClass('hidden');
        $salaryWrap.removeClass('hidden');
    } else {
        $priceSummary.addClass('hidden');
        $salaryWrap.addClass('hidden');
    }
}

export function bindCartEvents() {
    $(document)
        .off('click.unfCart', '.unf-add-size')
        .on('click.unfCart', '.unf-add-size', function () {
            addToCart($(this).data('prodid'));
        });

    $(document)
        .off('click.unfCart', '.unf-cart-qty')
        .on('click.unfCart', '.unf-cart-qty', function () {
            updateCartQty($(this).data('prodid'), $(this).data('delta'));
        });

    $(document)
        .off('click.unfCart', '.unf-cart-remove')
        .on('click.unfCart', '.unf-cart-remove', function () {
            removeFromCart($(this).data('prodid'));
        });

    $(document)
        .off('change.unfCart', '.unf-cart-old-size')
        .on('change.unfCart', '.unf-cart-old-size', function () {
            setCartOldProdId($(this).data('prodid'), $(this).val());
        });

    $(document)
        .off('click.unfCart', '#unf-cart-clear')
        .on('click.unfCart', '#unf-cart-clear', function () {
            clearCart();
        });

    $(document)
        .off('click.unfCart', '.unf-cat-tab')
        .on('click.unfCart', '.unf-cat-tab', function () {
            setCatalogFilter({ group: String($(this).data('group')) });
        });

    $(document)
        .off('input.unfCart', '#unf-catalog-search')
        .on('input.unfCart', '#unf-catalog-search', function () {
            setCatalogFilter({ search: $(this).val() });
        });

    $(document)
        .off('click.unfCart', '.unf-size-info')
        .on('click.unfCart', '.unf-size-info', function () {
            openSizeModal($(this).data('catid'));
        });
}
