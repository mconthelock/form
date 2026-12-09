# AI Implementation Brief: Post-Login Loading, Zero-Flicker Sidebar & MPA Navigation

> **Target Stack:** `@amec/webasset` + Blade Layout (`template.blade.php`) + Tailwind CSS v4 / DaisyUI + Rspack/Webpack (MPA)
> **Goal:** ทำให้การโหลดหน้าหลัง Login และเปลี่ยนหน้าระหว่างเมนูในระบบไม่มีอาการ sidebar กะพริบ (flicker), ไม่มี layout shift (CLS), เมนูลูกไม่หุบก่อนเปลี่ยนหน้า, และมี View Transition / Progress Bar ที่ลื่นไหล

---

## 1. Event Lifecycle Checklist (ลำดับการทำงานหลัง Login)

ให้ตรวจสอบและทำให้ครบทุกข้อตามลำดับเวลา:

### Phase A: ก่อน Render เนื้อหา (`<head>` — Synchronous)
- [ ] **Sync สถานะย่อ/ขยาย Sidebar ทันทีใน `<head>`**: อ่าน `localStorage.getItem('pin')` (ถ้ายังเป็น `null` ให้ตั้งเป็น `'true'`) และถ้าเป็น `'false'` ให้ใส่ class `sidebar-collapsed` บน `<html>` ทันทีเพื่อกัน sidebar กว้างแล้วหุบทีหลัง

### Phase B: ระหว่าง Parse HTML (`<body>` — Synchronous)
- [ ] **กันพื้นที่ `#navbar` บนมือถือ**: ใส่ `class="h-16 md:hidden!"` ให้ `<div id="navbar">` เพื่อกัน Layout Shift (`4rem`) ก่อนที่ JS/CSS ของ navbar จะโหลดเสร็จ
- [ ] **วาง `<div id="nav-progress-bar" aria-hidden="true"></div>`**: สำหรับแสดงแถบโหลดด้านบนทันทีที่คลิกลิงก์ภายในระบบ
- [ ] **Restore `#sidebar` จาก `sessionStorage` ทันทีด้วย inline `<script>`**:
  - อ่าน `sessionStorage.getItem('amec_sidebar_html')` มาแทนที่ `<div id="sidebar">`
  - Sync class `collapsed` ตาม `localStorage.getItem('pin') === 'false'` และลบ `collapsed-hover`
  - เคลียร์ `.menu-focus` และ `details[open]` เดิม แล้วเปิด `<details>` + ใส่ `.menu-focus` ให้ตรงกับ `document.body.getAttribute('menuTitle')` ของหน้าปัจจุบัน

### Phase C: หลังโหลด `apps.js` (`initApp()` → `initFromCache()` — Asynchronous)
- [ ] **Deduplicate `initApp()`**: เก็บ Promise ไว้ใน `window.__APP_INIT_PROMISE__` กันเรียกซ้ำ
- [ ] **ตรวจ Cookie และต่ออายุ**: ถ้าไม่มี cookie ให้ล้าง cache (`sessionStorage` + IndexedDB), ใส่ `html.leaving-app` แล้ว `window.location.replace(...)` ไปหน้า login
- [ ] **โหลด IndexedDB แบบขนาน (`Promise.all`)**: ดึง `getMenu(indexedDBID)`, `getGroup(indexedDBID)` และ `displayEmpInfo(empno)` พร้อมกันในรอบเดียว (ถ้าตัวใดตัวหนึ่งไม่มีให้ `return null` เพื่อ fallback ไป `initAuthen()`)
- [ ] **อัปเดต `<div id="user-login">` และ `localStorage('amecUserLogin')`**
- [ ] **Hydrate `#sidebar` แบบไม่รื้อ DOM ทิ้ง (Zero-Flicker)**:
  - ตรวจสอบด้วย `isSidebarHydrated(indexedDBID, lang)` ว่า `#sidebar` ที่กู้มาจาก `sessionStorage` มี `#sidebar-menu`, `#profile` และ metadata (`amec_sidebar_meta`) ตรงกับ `id` และ `lang` ปัจจุบันหรือไม่
  - **ถ้าตรง (Hot path):** **ห้าม** เรียก `initSidebar()` / `setSidebarMenu()` (เพราะ `initSidebar()` ทำ `$('#sidebar').replaceWith(...)` ทำให้รูปและ DOM กะพริบ) ให้เติมเฉพาะส่วนที่ขาด:
    1. `<label class="drawer-overlay">` (ถ้ายังไม่มีใน `.drawer-side`)
    2. `timeOutLayout()` modal (`#handleTimeout`) (ถ้ายังไม่มีใน `body`)
    3. รูปโปรไฟล์ใน `#nav-profile` (สำหรับ mobile navbar)
  - **ถ้าไม่ตรง (Cold path):** เรียก `initSidebar(opt)` + `await setSidebarMenu(menu, info, lang)` แล้วเรียก `saveSidebarSnapshot({ id: indexedDBID, lang })`
- [ ] **Fallback `initAuthen()`**: เมื่อ `initFromCache()` คืน `null` ให้เรียก `initAuthen(mergedOpt)` และหลังสำเร็จให้เรียก `saveSidebarSnapshot({ id: $('#user-login').attr('program'), lang })`
- [ ] **Session Watcher & Logout Cleanup**:
  - ผูก event `.logout` และ `#delete-cookie` ให้เรียก `clearSidebarSnapshot()` + `clearAuth(indexedDBID)`
  - ตั้ง `window.__APP_SESSION_WATCHER__` เช็ก cookie ทุก 5 วินาที (ถ้าหมดอายุให้ใส่ `html.leaving-app`, ล้าง cache และ reload; ถ้าเหลือ ≤ 30 วินาทีให้เรียก `sessionTimeOut()`)

### Phase D: User Interaction & Navigation Events (`apps.js`)
- [ ] **Accordion เฉพาะ `<summary>` (ไม่หุบตอนคลิกเมนูลูก)**: ผูก click ที่ `.mainmenu > details > summary` (ห้ามผูกที่ `.mainmenu`) แล้วปิดเฉพาะ `.mainmenu > details` ตัวอื่น (`.not(currentDetails)`)
- [ ] **Sync ปุ่มย่อ/ขยาย `#sidebarToggle`**: เมื่อคลิก ให้ sync class `sidebar-collapsed` บน `<html>` และเรียก `saveSidebarSnapshot()` เพื่อให้ไอคอน/สถานะล่าสุดถูกเก็บไว้สำหรับหน้าถัดไป
- [ ] **Top Progress Bar & Sidebar `showLoader()`**:
  - แสดง `#nav-progress-bar.is-loading` เมื่อคลิกลิงก์ภายใน origin เดียวกัน
  - ถ้าเป็นลิงก์ใน `#sidebar-menu` ให้เรียก `showLoader()` ทันทีเพื่อให้ผู้ใช้เห็นชัดเจนว่าระบบกำลังโหลดหน้าใหม่
  - ใน `window.addEventListener('pageshow', ...)` ให้รีเซ็ต `#nav-progress-bar` และถ้า `event?.persisted` (bfcache Back/Forward) ให้เรียก `showLoader({ show: false })` เพื่อไม่ให้ loader ค้าง (โดยไม่ไปปิด loader ของ AJAX ตอนโหลดหน้าปกติ)
- [ ] **View Transition Guard (`leaving-app` + `pageswap`)**:
  - ใส่ `html.leaving-app` ใน capture phase เมื่อคลิก `.logout` / `#delete-cookie`
  - ใน `pageswap` event ให้ `event.viewTransition.skipTransition()` เมื่อออกจากแอปหรือไปหน้า non-shell route (เช่น `/authen`, หน้า login)

---

## 2. Reference Code (โค้ดตัวอย่างพร้อมนำไปปรับใช้)

### 2.1 Layout Template (`application/views/layouts/template.blade.php`)

```html
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
    <!-- ... meta & stylesheets ... -->
    <script>
        if (localStorage.getItem('pin') === null) {
            localStorage.setItem('pin', 'true');
        }
        if (localStorage.getItem('pin') === 'false') {
            document.documentElement.classList.add('sidebar-collapsed');
        }
    </script>
    @yield('styles')
</head>

<body id="top" menuTitle="{{ $title ?? '' }}" class="flex flex-col min-h-screen">
    <div id="nav-progress-bar" aria-hidden="true"></div>
    <input type="hidden" id="appid" value="{{ $_ENV['APP_ID'] }}">
    <input type="checkbox" id="loading-box" class="modal-toggle" checked />

    <!-- Reserve h-16 on mobile to prevent CLS before navbar.js loads -->
    <div id="navbar" class="h-16 md:hidden!"></div>

    <div class="drawer md:drawer-open">
        <input id="my-drawer-2" type="checkbox" class="drawer-toggle" />
        <div class="drawer-content flex flex-col items-center justify-start w-full h-full">
            <div class="flex-1 flex flex-col w-full px-4 md:px-8 lg:mt-5" id="main-contents">
                @yield('contents')
            </div>
            @include('layouts.footer')
        </div>

        <div class="drawer-side z-51!">
            <div id="sidebar" class="size-xl h-full"></div>
            <script>
                (function () {
                    try {
                        var html = sessionStorage.getItem('amec_sidebar_html');
                        var el = document.getElementById('sidebar');
                        if (!html || !el) return;
                        el.outerHTML = html;
                        var sb = document.getElementById('sidebar');
                        if (!sb) return;
                        var collapsed = localStorage.getItem('pin') === 'false';
                        sb.classList.toggle('collapsed', collapsed);
                        sb.classList.remove('collapsed-hover');
                        sb.querySelectorAll('.menu-focus').forEach(function (a) {
                            a.classList.remove('menu-focus');
                        });
                        sb.querySelectorAll('details[open]').forEach(function (d) {
                            d.removeAttribute('open');
                        });
                        var title = document.body.getAttribute('menuTitle');
                        if (title) {
                            var item = sb.querySelector('.' + CSS.escape(title));
                            if (item) {
                                var det = item.closest('details');
                                if (det) det.setAttribute('open', '');
                                var link = item.querySelector('a');
                                if (link) link.classList.add('menu-focus');
                            }
                        }
                    } catch (e) {}
                })();
            </script>
        </div>
    </div>

    <script src="{{ $_ENV['APP_JS'] }}/apps.js?ver={{ $GLOBALS['version'] }}"></script>
    @yield('scripts')
</body>
</html>
```

---

### 2.2 Auth & Zero-Flicker Sidebar Hydration (`assets/script/utils.js`)

```js
import { initAuthen, sessionTimeOut, clearAuth } from '@amec/webasset/authen';
import { getConfig } from '@amec/webasset/config';
import { decryptText } from '@amec/webasset/crypto';
import {
    getMenu,
    getGroup,
    deleteMenu,
    deleteGroup,
    displayEmpInfo,
} from '@amec/webasset/indexDB';
import { getCookie, setCookie, getTimeLeft } from '@amec/webasset/jsCookie';
import { initNavbar } from '@amec/webasset/navbar';
import { showbgLoader } from '@amec/webasset/preloader';
import {
    initSidebar,
    setSidebarMenu,
    expandMenu,
    timeOutLayout,
} from '@amec/webasset/sidebar';
import { root } from '@amec/webasset/utils';

const SIDEBAR_CACHE_KEY = 'amec_sidebar_html';
const SIDEBAR_CACHE_META_KEY = 'amec_sidebar_meta';

export const saveSidebarSnapshot = (meta = null) => {
    try {
        const sb = document.getElementById('sidebar');
        if (sb && sb.querySelector('#sidebar-menu')) {
            sessionStorage.setItem(SIDEBAR_CACHE_KEY, sb.outerHTML);
            if (meta) {
                sessionStorage.setItem(
                    SIDEBAR_CACHE_META_KEY,
                    JSON.stringify(meta),
                );
            }
        }
    } catch {
        // Ignore storage quota or private mode errors
    }
};

export const clearSidebarSnapshot = () => {
    try {
        sessionStorage.removeItem(SIDEBAR_CACHE_KEY);
        sessionStorage.removeItem(SIDEBAR_CACHE_META_KEY);
    } catch {
        // Ignore storage errors
    }
};

const isSidebarHydrated = (expectedId, expectedLang) => {
    try {
        const sb = document.getElementById('sidebar');
        if (
            !sb ||
            !sb.querySelector('#sidebar-menu') ||
            !sb.querySelector('#profile')
        ) {
            return false;
        }
        const rawMeta = sessionStorage.getItem(SIDEBAR_CACHE_META_KEY);
        if (!rawMeta) return false;
        const meta = JSON.parse(rawMeta);
        return meta.id === expectedId && meta.lang === expectedLang;
    } catch {
        return false;
    }
};

const clearCachedAuth = async (id) => {
    clearSidebarSnapshot();
    if (!id) return;
    await Promise.all([deleteGroup(id), deleteMenu(id)]).catch(() => {});
};

const initFromCache = async (opt) => {
    const { APP_NAME, APP_ID, TIMEOUT } = getConfig();
    const cookie = getCookie(APP_NAME);
    if (!cookie) {
        const lastEmpno = localStorage.getItem('amecUserLogin');
        await clearCachedAuth(lastEmpno ? `${APP_ID}-${lastEmpno}` : null);
        document.documentElement.classList.add('leaving-app');
        window.location.replace(`${root}/form/authen/index/${APP_ID}`);
        return false;
    }

    setCookie(APP_NAME, cookie, TIMEOUT || 30);
    const indexedDBID = decryptText(cookie, APP_NAME);
    const [appid, empno] = indexedDBID.split('-');

    // Parallel IndexedDB reads (single round-trip)
    const [cachedMenu, cachedGroup, info] = await Promise.all([
        getMenu(indexedDBID),
        getGroup(indexedDBID),
        displayEmpInfo(empno),
    ]);
    if (!cachedMenu?.data || !cachedGroup?.data || !info) {
        return null;
    }

    const menu = cachedMenu.data;
    const group = cachedGroup.data;

    localStorage.setItem('amecUserLogin', empno);
    if ($('#user-login').length === 0) {
        $('body').prepend('<div id="user-login"></div>');
    }
    $('#user-login')
        .attr('empno', empno)
        .attr('empname', info.SNAME)
        .attr('appid', appid)
        .attr('groupcode', group.GROUP_CODE)
        .attr('program', indexedDBID);

    const lang = opt.lang || 'en';
    if (opt.navbar !== false) {
        initNavbar(opt);
    }
    if (opt.sidebar !== false) {
        if (isSidebarHydrated(indexedDBID, lang)) {
            // Skip initSidebar() + setSidebarMenu() to avoid DOM teardown / flicker
            const toggleId = opt.toggleId || 'my-drawer-2';
            if (!$('.drawer-side > .drawer-overlay').length) {
                $('#sidebar').before(
                    `<label for="${toggleId}" aria-label="close sidebar" class="drawer-overlay"></label>`,
                );
            }
            if (!$('#handleTimeout').length) {
                $('body').append(timeOutLayout());
            }
            if (opt.navbar !== false && info) {
                const { APP_IMG } = getConfig();
                const profileImg = info.image
                    ? info.image
                    : `${APP_IMG}/avatar.png`;
                $('#nav-profile').html(
                    `<img alt="${info.SNAME}" src="${profileImg}" />`,
                );
            }
        } else {
            initSidebar(opt);
            await setSidebarMenu(menu, info, lang);
            saveSidebarSnapshot({ id: indexedDBID, lang });
        }
    }

    if ($('#bgpreload').length) {
        showbgLoader({ show: false });
    }

    const pin = localStorage.getItem('pin');
    if (pin === undefined || pin === null) {
        expandMenu();
    }

    $(document)
        .off('click.webformAuth', '#delete-cookie')
        .on('click.webformAuth', '#delete-cookie', async function (e) {
            e.preventDefault();
            clearSidebarSnapshot();
            await clearAuth(indexedDBID);
        });

    $(document)
        .off('click.webformAuth', '.logout')
        .on('click.webformAuth', '.logout', async function (e) {
            e.preventDefault();
            clearSidebarSnapshot();
            await clearAuth(indexedDBID);
            localStorage.removeItem('amecUserLogin');
        });

    if (!window.__APP_SESSION_WATCHER__) {
        window.__APP_SESSION_WATCHER__ = setInterval(async () => {
            const ck = await getCookie(APP_NAME);
            if (!ck) {
                document.documentElement.classList.add('leaving-app');
                await clearCachedAuth(indexedDBID);
                window.location.reload();
                return;
            }
            const timeLeft = await getTimeLeft(APP_NAME);
            if (timeLeft > 0 && timeLeft <= 0.5 * 60 * 1000) {
                sessionTimeOut();
            }
        }, 1000 * 5);
    }

    return true;
};

export const initApp = async (opt = {}) => {
    if (window.__APP_INIT_PROMISE__) {
        return window.__APP_INIT_PROMISE__;
    }

    const mergedOpt = {
        icon: `${process.env.APP_ENV}/assets/images/logo_yellow.png`,
        iconLogo: `${process.env.APP_ENV}/assets/images/logo_yellow.png`,
        programName: 'YOUR_APP_NAME',
        sidebarClass: `size-xl text-gray-50 bg-primary!`,
        ...opt,
    };

    window.__APP_INIT_PROMISE__ = (async () => {
        try {
            const cached = await initFromCache(mergedOpt);
            if (cached === null) {
                const res = await initAuthen(mergedOpt);
                if (res) {
                    const program = $('#user-login').attr('program') || '';
                    saveSidebarSnapshot({
                        id: program,
                        lang: mergedOpt.lang || 'en',
                    });
                }
                return res;
            }
            return cached;
        } catch (error) {
            window.__APP_INIT_PROMISE__ = null;
            console.error(error);
            return false;
        }
    })();

    return window.__APP_INIT_PROMISE__;
};
```

---

### 2.3 App Shell & Sidebar Events (`assets/script/apps.js`)

```js
import { showLoader } from '@amec/webasset/preloader';
import { initApp, saveSidebarSnapshot } from './utils';

export const appReady = (window.appReady = initApp().catch((error) => {
    console.error(error);
    return false;
}));

// Accordion: bind ONLY on summary so clicking child links does NOT collapse the menu
$(document).on('click', '.mainmenu > details > summary', function () {
    const currentDetails = $(this).parent('details');
    $('.mainmenu > details').not(currentDetails).removeAttr('open');
});

// Top progress bar on internal navigation
const startNavProgress = () => {
    const bar = document.getElementById('nav-progress-bar');
    if (!bar) return;
    bar.classList.remove('is-done');
    bar.classList.add('is-loading');
};

const resetNavProgress = (event) => {
    const bar = document.getElementById('nav-progress-bar');
    if (bar) {
        bar.classList.remove('is-loading', 'is-done');
    }
    if (event?.persisted && $('#preload').length) {
        showLoader({ show: false });
    }
};

window.addEventListener('pageshow', resetNavProgress);

$(document).on('click', 'a[href]', function (e) {
    if (
        e.isDefaultPrevented() ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.which === 2
    ) {
        return;
    }
    const href = $(this).attr('href');
    const target = $(this).attr('target');
    if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('javascript:') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        (target && target !== '_self') ||
        $(this).is('[download]')
    ) {
        return;
    }
    try {
        const dest = new URL(href, window.location.href);
        if (
            dest.origin === window.location.origin &&
            dest.href !== window.location.href
        ) {
            startNavProgress();
            if ($(this).closest('#sidebar-menu').length) {
                showLoader();
            }
        }
    } catch {
        // Ignore malformed URLs
    }
});

// Sync sidebar-collapsed state on <html> & persist updated toggle icon to snapshot
$(document).on('click', '#sidebarToggle', function () {
    setTimeout(() => {
        const isCollapsed = localStorage.getItem('pin') === 'false';
        document.documentElement.classList.toggle(
            'sidebar-collapsed',
            isCollapsed,
        );
        saveSidebarSnapshot();
    }, 0);
});

// Skip view transition when logging out
document.addEventListener(
    'click',
    (event) => {
        if (event.target?.closest?.('.logout, #delete-cookie')) {
            document.documentElement.classList.add('leaving-app');
        }
    },
    true,
);

// Skip view transition when leaving app or going to non-shell routes
window.addEventListener('pageswap', (event) => {
    if (!event.viewTransition) return;
    if (document.documentElement.classList.contains('leaving-app')) {
        event.viewTransition.skipTransition();
        return;
    }
    const destUrl = event.activation?.entry?.url || '';
    const appBase = (
        document.querySelector('meta[name="base_url"]')?.content || ''
    ).replace(/\/+$/, '');
    if (!destUrl || !appBase) return;
    try {
        const dest = new URL(destUrl);
        const base = new URL(appBase);
        const destPath = dest.pathname.replace(/\/+$/, '');
        const basePath = base.pathname.replace(/\/+$/, '');
        const outsideApp =
            dest.origin !== base.origin ||
            (destPath !== basePath && !destPath.startsWith(`${basePath}/`));
        // Customize non-shell routes per project
        const nonShellRoute =
            destPath === basePath ||
            destPath === `${basePath}/authen` ||
            destPath.startsWith(`${basePath}/authen/`);
        if (outsideApp || nonShellRoute) {
            event.viewTransition.skipTransition();
        }
    } catch {
        // Ignore malformed URLs
    }
});
```

---

### 2.4 CSS (`assets/style/tailwind.css`)

```css
/* Top navigation progress bar */
#nav-progress-bar {
    position: fixed;
    top: 0;
    left: 0;
    height: 2px;
    width: 0;
    background-color: var(--color-primary);
    z-index: 9999;
    opacity: 0;
    pointer-events: none;
    transition:
        width 260ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 180ms ease;
}

#nav-progress-bar.is-loading {
    width: 78%;
    opacity: 1;
}

#nav-progress-bar.is-done {
    width: 100%;
    opacity: 0;
}

/* Pre-reserve Navbar & Sidebar Dimensions (Unlayered — beats DaisyUI .menu) */
@media (width >= 48rem) {
    #navbar {
        display: none !important;
    }
}

#sidebar {
    background-color: var(--color-primary);
    min-height: 100vh;
    height: 100vh;
    width: 100%;
}

#sidebar .sidebar-head,
#sidebar #menu {
    width: 100%;
}

#sidebar .sidebar-text,
#sidebar .sidebar-title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

@media (width >= 48rem) {
    #sidebar {
        width: 16rem;
    }
}

@media (width >= 64rem) {
    #sidebar.size-xl,
    #sidebar {
        width: 20rem;
    }
}

html.sidebar-collapsed #sidebar:not(.collapsed-hover) {
    width: 75px !important;
}

html.sidebar-collapsed #sidebar:not(.collapsed-hover) #sidebarToggle,
html.sidebar-collapsed #sidebar:not(.collapsed-hover) .sidebar-profile-menu,
html.sidebar-collapsed #sidebar:not(.collapsed-hover) .sidebar-text,
html.sidebar-collapsed #sidebar:not(.collapsed-hover) .sidebar-title,
html.sidebar-collapsed #sidebar:not(.collapsed-hover) .list-disc {
    display: none !important;
}

/* Cross-Document View Transitions (Smooth MPA Navigation) */
@media (prefers-reduced-motion: no-preference) {
    @view-transition {
        navigation: auto;
    }

    .drawer-side {
        view-transition-name: app-sidebar;
    }

    #main-contents {
        view-transition-name: app-main;
    }

    ::view-transition-old(app-sidebar),
    ::view-transition-new(app-sidebar) {
        animation: none;
    }

    html.leaving-app .drawer-side,
    html.leaving-app #main-contents {
        view-transition-name: none !important;
    }

    ::view-transition-old(app-sidebar):only-child {
        animation: 100ms ease-out both amec-page-out;
    }

    ::view-transition-old(app-main) {
        animation: 140ms ease-out both amec-page-out;
    }

    ::view-transition-new(app-main) {
        animation: 200ms cubic-bezier(0.22, 1, 0.36, 1) both amec-page-in;
    }
}

@keyframes amec-page-out {
    from { opacity: 1; }
    to { opacity: 0; }
}

@keyframes amec-page-in {
    from {
        opacity: 0;
        transform: translateY(4px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
```

---

## 3. Verification Checklist (ตรวจหลังแก้เสร็จ)

- [ ] **First Login (Cold cache):** ล้าง IndexedDB + `sessionStorage` → เข้าหน้าแรก → `initAuthen()` ทำงาน, บันทึกทั้ง `amec_sidebar_html` และ `amec_sidebar_meta`
- [ ] **เปลี่ยนหน้า (Hot cache):** คลิกเปลี่ยนเมนู → `#sidebar` แสดงทันทีไม่กะพริบ, logo/avatar ไม่โหลดซ้ำ, `#handleTimeout` modal และ `.drawer-overlay` มีครบใน DOM
- [ ] **คลิกเมนูลูก (Submenu) & Sidebar Loader:** เมนูไม่หุบก่อนโหลดหน้าใหม่, `showLoader()` แสดงทันทีระหว่างรอโหลดหน้า, เมื่อหน้าใหม่โหลดเสร็จเมนูนั้นยังเปิดค้างพร้อม `.menu-focus`, และถ้ากดปุ่ม Back ของ browser (bfcache) `showLoader` ไม่ค้าง
- [ ] **Accordion เมนูหลัก:** คลิกเปิดเมนูหลักอื่น → เมนูหลักเก่าปิดลง; คลิกซ้ำที่เมนูหลักเดิม → หุบปิดได้
- [ ] **Collapse / Expand Sidebar:** กด `#sidebarToggle` แล้วเปลี่ยนหน้า → ความกว้าง (`75px` / `20rem`) และไอคอนปุ่มตรงกับสถานะล่าสุดตั้งแต่ frame แรก
- [ ] **Mobile Viewport (`< 768px`):** `#navbar` ไม่ดัน `#main-contents` ลงทีหลัง (ไม่มี CLS), รูป `#nav-profile` แสดงปกติ, กดเปิด/ปิด drawer overlay ได้
- [ ] **Logout / Session Timeout:** ล้าง `amec_sidebar_html` และ `amec_sidebar_meta` ออกเรียบร้อย, ไม่เกิด View Transition ค้างตอน redirect ไปหน้า login
