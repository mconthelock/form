import '@flaticon/flaticon-uicons/css/all/all.css';
import { showLoader } from '@amec/webasset/preloader';
import { initApp, saveSidebarSnapshot } from './utils';

export const appReady = (window.appReady = initApp().catch((error) => {
    console.error(error);
    return false;
}));

$(document).on('click', '.mainmenu > details > summary', function () {
    const currentDetails = $(this).parent('details');
    $('.mainmenu > details').not(currentDetails).removeAttr('open');
});

$(document).on('click', '#mastermenu-close', function () {
    $('#mastermenu').prop('checked', false);
});

// Smooth Navigation UX: Top progress bar + sidebar collapse state sync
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

document.addEventListener(
    'click',
    (event) => {
        if (event.target?.closest?.('.logout, #delete-cookie')) {
            document.documentElement.classList.add('leaving-app');
        }
    },
    true,
);

const silenceViewTransition = (vt) => {
    vt?.ready?.catch(() => {});
    vt?.finished?.catch(() => {});
    vt?.updateCallbackDone?.catch(() => {});
};

window.addEventListener('pagereveal', (event) => {
    if (event.viewTransition) {
        silenceViewTransition(event.viewTransition);
    }
});

window.addEventListener('pageswap', (event) => {
    if (!event.viewTransition) return;
    silenceViewTransition(event.viewTransition);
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
        const nonShellRoute =
            destPath === basePath ||
            destPath === `${basePath}/authen` ||
            destPath.startsWith(`${basePath}/authen/`) ||
            destPath === `${basePath}/phone` ||
            destPath.startsWith(`${basePath}/phone/`);
        if (outsideApp || nonShellRoute) {
            event.viewTransition.skipTransition();
        }
    } catch {
        // Ignore malformed URLs
    }
});
