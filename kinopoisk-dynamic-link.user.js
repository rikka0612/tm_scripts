// ==UserScript==
// @name         Kinopoisk Dynamic External Link
// @namespace    https://github.com
// @version      4.0
// @description  Adds a dynamic button linking to an external resource inline to the left of the "Буду смотреть" button
// @author       rikka0612
// @match        *://*.kinopoisk.ru/*
// @match        *://kinopoisk.ru/*
// @run-at       document-idle
// @grant        none
// @updateURL    https://raw.githubusercontent.com/rikka0612/tm_scripts/refs/heads/main/kinopoisk-dynamic-link.user.js
// @downloadURL  https://raw.githubusercontent.com/rikka0612/tm_scripts/refs/heads/main/kinopoisk-dynamic-link.user.js
// ==/UserScript==

(function () {
    'use strict';

    if (window.__kpExternalLinkInitialized) return;
    window.__kpExternalLinkInitialized = true;

    const CONFIG = {
        targetOrigin: 'https://kinokino.red',
        buttonId: 'kp-custom-external-link',
        buttonText: 'Смотреть ↗',
        iconPattern: /(?:M18\.7(?:\s|%20)9V6\.2h3\.05|M5\.25(?:\s|%20)3\.75h13\.5v17\.25)/
    };

    const PATH_REGEX = /^\/(film|series)\/(\d+)\/?$/;

    let host = null;
    let link = null;
    let rafId = 0;
    let syncedUrl = '';

    function getTargetUrl() {
        const match = location.pathname.match(PATH_REGEX);
        return match ? `${CONFIG.targetOrigin}/${match[1]}/${match[2]}/` : null;
    }

    function isVisible(el) {
        return el && el.offsetWidth > 0 && el.offsetHeight > 0;
    }

    function hasWatchlistIcon(btn) {
        const spans = btn.getElementsByTagName('span');
        for (let i = 0; i < spans.length; i++) {
            const bg = getComputedStyle(spans[i]).backgroundImage;
            if (bg && bg.includes('svg+xml') && CONFIG.iconPattern.test(bg)) {
                return true;
            }
        }
        return false;
    }

    function findWatchlistBtn() {
        const buttons = document.getElementsByTagName('button');
        let fallbackMatch = null;

        // 1. Поиск по видимой надписи "Буду смотреть" на самой кнопке
        for (let i = 0; i < buttons.length; i++) {
            const btn = buttons[i];
            if (!isVisible(btn)) continue;

            const text = btn.textContent.replace(/\s+/g, ' ').trim().toLowerCase();
            if (text === 'буду смотреть' || text.startsWith('буду смотреть')) {
                if (btn.getBoundingClientRect().top < window.innerHeight) return btn;
                if (!fallbackMatch) fallbackMatch = btn;
            }
        }
        if (fallbackMatch) return fallbackMatch;

        // 2. Если надписи нет — поиск по SVG-иконке закладки (с приоритетом первого экрана)
        for (let i = 0; i < buttons.length; i++) {
            const btn = buttons[i];
            if (!isVisible(btn)) continue;

            if (hasWatchlistIcon(btn)) {
                if (btn.getBoundingClientRect().top < window.innerHeight) return btn;
                if (!fallbackMatch) fallbackMatch = btn;
            }
        }

        return fallbackMatch;
    }

    function getButton() {
        if (host) return host;

        host = document.createElement('div');
        host.id = CONFIG.buttonId;

        const shadow = host.attachShadow({ mode: 'closed' });
        shadow.innerHTML = `
            <style>
                :host {
                    all: initial;
                    display: inline-flex;
                    align-items: center;
                    flex-shrink: 0;
                    font-family: system-ui, -apple-system, sans-serif;
                    margin-right: var(--mr, 12px);
                    vertical-align: middle;
                    --h: 52px;
                }
                :host(.fallback) {
                    position: fixed;
                    bottom: 24px;
                    right: 24px;
                    z-index: 2147483647;
                    margin-right: 0;
                }
                @keyframes kpPulse {
                    0%, 100% {
                        box-shadow: 0 4px 14px rgba(0, 0, 0, .2), 0 0 0 0 rgba(255, 85, 0, .65);
                    }
                    50% {
                        box-shadow: 0 4px 20px rgba(255, 85, 0, .55), 0 0 0 8px rgba(255, 85, 0, 0);
                    }
                }
                a {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    box-sizing: border-box;
                    height: var(--h);
                    padding: 0 24px;
                    background: #ff5500;
                    color: #fff;
                    border-radius: 100px;
                    text-decoration: none;
                    font-size: 16px;
                    font-weight: 600;
                    line-height: 1;
                    box-shadow: 0 4px 14px rgba(0, 0, 0, .2);
                    transition: transform .1s cubic-bezier(.25, .46, .45, .94), filter .1s ease, background-color .1s ease;
                    animation: kpPulse 2.4s ease-in-out infinite;
                    cursor: pointer;
                    white-space: nowrap;
                    will-change: transform;
                }
                a:hover {
                    background: #ff6214;
                    filter: brightness(1.06);
                    transform: scale(1.03);
                    animation-play-state: paused;
                }
                a:active {
                    transform: scale(.98);
                    filter: brightness(.96);
                }
                a:focus-visible {
                    outline: 3px solid #fff;
                    outline-offset: 3px;
                }
                @media (prefers-reduced-motion: reduce) {
                    a { transition: none; animation: none; }
                }
            </style>
            <a target="_blank" rel="noopener noreferrer" aria-label="Смотреть на внешнем ресурсе">${CONFIG.buttonText}</a>
        `;

        link = shadow.querySelector('a');
        return host;
    }

    function sync() {
        rafId = 0;
        if (!document.body) return;

        const currentHref = location.href;
        const targetUrl = getTargetUrl();

        if (!targetUrl) {
            if (host?.isConnected) host.remove();
            syncedUrl = '';
            return;
        }

        getButton();
        if (link.href !== targetUrl) link.href = targetUrl;

        const targetBtn = findWatchlistBtn();

        if (targetBtn) {
            const parent = targetBtn.parentElement;
            const grandParent = parent?.parentElement;

            let nativeChildrenCount = 0;
            if (parent) {
                for (let i = 0; i < parent.children.length; i++) {
                    if (parent.children[i] !== host) nativeChildrenCount++;
                }
            }

            const isWrapped = nativeChildrenCount === 1 && grandParent && getComputedStyle(grandParent).display.includes('flex');
            const insertBeforeEl = isWrapped ? parent : targetBtn;
            const row = isWrapped ? grandParent : parent;

            if (row) {
                host.classList.remove('fallback');

                const h = Math.round(targetBtn.offsetHeight);
                if (h >= 36 && h <= 72) host.style.setProperty('--h', `${h}px`);

                const rowStyle = getComputedStyle(row);
                if (!rowStyle.display.includes('flex') || rowStyle.flexDirection === 'column') {
                    Object.assign(row.style, { display: 'flex', alignItems: 'center', flexWrap: 'wrap' });
                    host.style.setProperty('--mr', '12px');
                } else {
                    const gap = parseFloat(rowStyle.columnGap);
                    host.style.setProperty('--mr', gap > 0 ? '0px' : '12px');
                }

                if (host.nextElementSibling !== insertBeforeEl) {
                    row.insertBefore(host, insertBeforeEl);
                }

                syncedUrl = currentHref;
                return;
            }
        }

        host.classList.add('fallback');
        host.style.removeProperty('--h');
        host.style.removeProperty('--mr');
        if (host.parentNode !== document.body) document.body.appendChild(host);
    }

    function scheduleSync() {
        if (!rafId) rafId = requestAnimationFrame(sync);
    }

    function onRouteChange() {
        if (host?.isConnected) host.remove();
        syncedUrl = '';
        scheduleSync();
    }

    const observer = new MutationObserver((mutations) => {
        if (syncedUrl === location.href && host?.isConnected && !host.classList.contains('fallback')) {
            return;
        }

        for (let i = 0; i < mutations.length; i++) {
            const m = mutations[i];
            if (m.type === 'attributes' || m.addedNodes.length > 0) {
                scheduleSync();
                break;
            }
        }
    });

    function init() {
        sync();

        if (document.body) {
            observer.observe(document.body, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['class', 'style']
            });
        }

        for (const method of ['pushState', 'replaceState']) {
            const orig = history[method];
            history[method] = function (...args) {
                const res = orig.apply(this, args);
                onRouteChange();
                return res;
            };
        }

        window.addEventListener('popstate', onRouteChange);
        window.addEventListener('hashchange', onRouteChange);
    }

    init();
})();
