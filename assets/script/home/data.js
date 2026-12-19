import '@fancyapps/ui/dist/carousel/carousel.css';
import '@fancyapps/ui/dist/carousel/carousel.autoplay.css';
import { Carousel } from '@fancyapps/ui/dist/carousel/carousel.esm.js';
import { Autoplay } from '@fancyapps/ui/dist/carousel/carousel.autoplay.esm.js';
import ExcelJS from 'exceljs';
import {
    getLinks,
    setLinks,
    getAmecweb,
    setAmecweb,
} from '@amec/webasset/indexDB';
import { getApplication } from '@amec/webasset/api/docinv';
import { getNews } from '@amec/webasset/api/gpreport';
import { hexToRgb, initApp } from '../utils';

//สร้าง Link ของ Other Links section
export async function createLinks(id, data, obj) {
    let content = '';
    data.map((apps) => {
        //const apps = el.data;
        if (apps.group == id) {
            content += `<li class="min-w-62.5">
        <a class="link link-hover links-stamp block w-full"
            data-id="${apps.iid}"
            target="${apps.type == 1 ? '_self' : '_blank'}"
            href="${apps.url}">
                ${apps.name}
        </a>
    </li>`;
        }
    });
    obj.html(content);
}

export function getfileInPath(path, fileName = '') {
    return new Promise((resolve, reject) => {
        $.ajax({
            url: `${process.env.APP_ENV}/excel/getfileInPath/`,
            type: 'post',
            dataType: 'json',
            data: {
                path: path,
                fileName: fileName,
            },
            success: function (res) {
                res.forEach(async (file) => {
                    console.log(`Processing file: ${file.filename}`);
                    const binaryData = atob(file.content); // แปลง Base64 เป็น Binary
                    const buffer = new Uint8Array(binaryData.length);

                    for (let i = 0; i < binaryData.length; i++) {
                        buffer[i] = binaryData.charCodeAt(i);
                    }
                    file.buffer = buffer; // เอา buffer ไปใช้งานต่อ เขียนหรืออ่าน
                });
                resolve(res);
            },
            error: function (xhr, err) {
                console.log(xhr, err);
            },
        });
    });
}

export async function getModifyDate(path, fileName = '') {
    return new Promise((resolve, reject) => {
        $.ajax({
            url: `${process.env.APP_ENV}/excel/getModifyDate/`,
            type: 'post',
            dataType: 'json',
            data: {
                path: path,
                fileName: fileName,
            },
            success: function (res) {
                resolve(res);
            },
        });
    });
}

const appIconCache = new Map();
let amecwebPromise = null;

function getAmecwebApps(empno) {
    if (!amecwebPromise) {
        amecwebPromise = amecwebData(empno).catch((err) => {
            amecwebPromise = null;
            throw err;
        });
    }
    return amecwebPromise;
}

async function getAppIcon(id) {
    const key = String(id);
    if (!appIconCache.has(key)) {
        appIconCache.set(
            key,
            getApplication(id)
                .then((res) => res?.APP_ICON || null)
                .catch(() => null),
        );
    }
    return appIconCache.get(key);
}

export async function setRecentApps() {
    await initApp();
    const empno = $('#user-login').attr('empno');
    let recentApp = JSON.parse(localStorage.getItem('recentapp')) || [];
    if (!(recentApp.data && recentApp.data.length)) {
        $('.recent-apps').hide();
        return;
    }

    const seen = new Set();
    const userApps = recentApp.data
        .filter((el) => el.user == empno)
        .sort((a, b) => new Date(b.updateDate) - new Date(a.updateDate))
        .filter((el) => {
            const key = el.id != null && el.id !== '' ? String(el.id) : el.url || '';
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        })
        .slice(0, 10);

    if (userApps.length === 0) {
        $('.recent-apps').hide();
        return;
    }

    let appsWithIcon = new Set();
    try {
        const amecweb = await getAmecwebApps(empno);
        appsWithIcon = new Set(
            amecweb
                .filter((v) => v.application?.APP_ICON != null)
                .map((v) => String(v.application.APP_ID)),
        );
    } catch {
        // Fallback to text label if app list fails
    }

    const icons = await Promise.all(
        userApps.map((el) =>
            el.id != null && appsWithIcon.has(String(el.id))
                ? getAppIcon(el.id)
                : Promise.resolve(null),
        ),
    );

    let content = '';
    userApps.forEach((el, i) => {
        const color =
            el.color && el.color !== 'null' ? el.color : '#64748b';
        const label =
            el.label && el.label !== 'null' ? el.label : '';
        const icon = icons[i];
        const avatar = icon
            ? `<div class="flex items-center justify-center rounded-full w-12 h-12">
                    <img src="${icon}" class="w-12 h-12 object-contain" alt="${el.name || ''}" />
               </div>`
            : `<div
                    class="flex items-center justify-center text-xl font-bold rounded-full w-12 h-12"
                    style="background-color: rgba(${hexToRgb(
                        color,
                    )}, 0.5); color: ${color};"
               >
                    ${label}
               </div>`;
        content += `<a class="flex flex-col items-center gap-3 w-28 links-stamp"
        href="${el.url}"
        data-id="${el.id}"
        data-color="${color}"
        data-label="${label}"
        data-name="${el.name || ''}"
        data-type="${el.type || '2'}"
        target="${el.type == 1 ? '_self' : '_self'}"
        >
            ${avatar}
            <div class="text-sm text-gray-500 text-wrap text-center">
                ${
                    el.name.length > 8
                        ? el.name.substring(0, 8) + '...'
                        : el.name
                }
            </div>
        </a>`;
    });
    if (content == '') {
        $('.recent-apps').hide();
    } else {
        $('#recent-apps').html(content);
        $('.recent-apps').show();
    }
}

export async function setAmecwebLinks() {
    await initApp();
    let amecweb = [...(await getAmecwebApps($('#user-login').attr('empno')))];
    if (amecweb.length == 0) {
        $('#amecweb_links').html(
            `<h1 class="text-lg italic text-gray-400">No access right any system</h1>`,
        );
        return;
    }
    const obj = $('#amecweb_links');
    obj.html('');
    amecweb = amecweb.sort(
        (a, b) => a.application.APP_LABEL - b.application.APP_LABEL,
    );
    amecweb.map(async (val) => {
        const app = val.application;
        const groups = val.appsgroups;
        const appIcon =
            app.APP_ICON == null ? null : await getAppIcon(app.APP_ID);
        const url = `${process.env.APP_HOST}/${app.APP_LOCATION}/${
            app.APP_TYPE == '1' ? 'authen/move/' : ''
        }`;

        const bg =
            appIcon != null
                ? ''
                : `style="background-color: rgba(${hexToRgb(
                      app.APP_COLOR || '#64748b',
                  )}, 0.5); color:${app.APP_COLOR || '#64748b'};"`;
        const label = `<div class="flex flex-none rounded-full w-16 h-16 justify-center items-center" ${bg}>
            ${
                appIcon == null
                    ? app.APP_LABEL == null
                        ? ''
                        : `<span class="font-bold text-2xl">${app.APP_LABEL}</span>`
                    : `<img src="${appIcon}" class="w-16 h-16" />`
            }
        </div>`;
        const str = `<a class="card bg-white border border-slate-300 w-full h-auto shadow-xl flex gap-3 flex-row items-center p-3 lg:w-72 lg:max-w-[18rem] links-stamp"
        href="${url}"
        data-id="${app.APP_ID}"
        data-color="${app.APP_COLOR || '#64748b'}"
        data-label="${app.APP_LABEL || ''}"
        data-name="${app.APP_NAME}"
        data-type="${app.APP_TYPE}"
        data-location="${app.APP_LOCATION}"
        target="${app.APP_TYPE == '1' ? '_self' : '_self'}">
            ${label}
            <div class="flex-1 flex flex-col gap-0">
                <div class="font-bold">${app.APP_NAME}</div>
                <div class="text-md">${app.APP_LOCATION}</div>
            </div>
        </a>`;
        obj.append(str);
    });
}

export async function amecwebData(id) {
    return new Promise((resolve, reject) => {
        $.ajax({
            url: `${process.env.APP_API}/docinv/appsusers/user/${id}/`,
            type: 'get',
            dataType: 'json',
            success: function (res) {
                res = res.filter((el) => el.application.APP_ID != 1);
                resolve(res);
            },
            error: function (xhr, err) {
                console.log(xhr, err);
                reject(err);
            },
        });
    });
}

export async function formCounter(data) {
    return new Promise((resolve, reject) => {
        $.ajax({
            url: `${process.env.APP_API}/form/counter/${data}`,
            type: 'get',
            dataType: 'json',
            success: function (res) {
                resolve(res);
            },
            error: function (xhr, err) {
                console.log(xhr, err);
                reject(err);
            },
        });
    });
}

export async function createHomeCarousel() {
    const obj = $('#news-carousel');
    try {
        const news = await getNews();
        if (news.length > 0) {
            news.map((el) => {
                obj.append(`<div class="f-carousel__slide">
          <img class="w-full h-72 object-cover object-center" src="${el.NEWS_HEADER}" alt="title"/>
          <div
              class="absolute top-0 left-0 w-full h-72 p-10 overflow-hidden flex flex-col items-start justify-end lg:w-2/5 lg:min-w-2/5">
              <div class="bg-white/[0.75] p-3 w-full">
                  <h1 class="text-primary text-lg font-bold mb-3 line-clamp-1">${el.NEWS_TITLE}</h1>
                  <div class="line-clamp-2 mb-3">${el.NEWS_DETAIL.replace(
                      /<\/?[^>]+(>|$)/g,
                      '',
                  )}</div>
                  <a class="btn btn-sm btn-primary">Read More</a>
              </div>
          </div>
      </div>`);
            });
        }

        const container = document.getElementById('news-carousel');
        const options = {
            Navigation: false,
            Dots: {
                minCount: 2,
            },
            Autoplay: {
                timeout: 15000,
                showProgress: false,
            },
        };
        new Carousel(container, options, { Autoplay });
    } catch (error) {
        console.log(error);
    }
}
