// ==UserScript==
// @name         Flicksbar Mirror Clean Fullscreen Player
// @namespace    https://github.com
// @version      1.8
// @description  Cleans ads and Telegram banners and expands the player to fullscreen on any mirror domain
// @author       rikka0612
// @match        *://*/*
// @run-at       document-start
// @grant        none
// @updateURL    https://raw.githubusercontent.com/rikka0612/tm_scripts/refs/heads/main/flicksbar-player-cleaner.user.js
// @downloadURL  https://raw.githubusercontent.com/rikka0612/tm_scripts/refs/heads/main/flicksbar-player-cleaner.user.js
// ==/UserScript==

(function () {
    'use strict';

    if (window.top !== window.self) return;
    if (/(?:^|\.)kinopoisk\.ru$/i.test(location.hostname)) return;

    const CONFIG = {
        storageKey: '__kp_mirror_clean',
        junkSelectors: '.topAdPad, #movie_video, .brand, .adDown, #tgWrapper, #TopAdMb'
    };

    const PATH_REGEX = /^\/(film|series)\/(\d+)\/?$/;
    const isPlayerPage = PATH_REGEX.test(location.pathname);

    let activated = false;

    function activate(reason) {
        if (activated) return;
        activated = true;

        console.log(
            `%c[KP Clean Player]%c Активирован на ${location.hostname} (${reason})`,
            'background: #ff5500; color: #fff; font-weight: bold; padding: 2px 5px; border-radius: 3px;',
            'color: inherit;'
        );

        try {
            localStorage.setItem(CONFIG.storageKey, '1');
        } catch (e) {}

        const playerLayoutCss = isPlayerPage ? `
            html,
            body,
            .wrapper,
            .mainContainer,
            .content,
            .kinobox {
                width: 100% !important;
                max-width: none !important;
                height: 100vh !important;
                height: 100dvh !important;
                min-height: 100vh !important;
                margin: 0 !important;
                padding: 0 !important;
                overflow: hidden !important;
                background: #000 !important;
            }

            .kinobox_section {
                display: flex !important;
                flex-direction: column !important;
                width: 100% !important;
                height: 100% !important;
            }

            .kinobox_container {
                flex: 1 1 auto !important;
                width: 100% !important;
                height: 100% !important;
                min-height: 0 !important;
            }

            .kinobox_iframe_container,
            .kinobox_iframe {
                width: 100% !important;
                height: 100% !important;
                border: none !important;
            }

            .kinobox_menu {
                flex: 0 0 auto !important;
            }
        ` : '';

        const style = document.createElement('style');
        style.id = 'kp-mirror-clean-css';
        style.textContent = `
            ${CONFIG.junkSelectors} {
                display: none !important;
                visibility: hidden !important;
                width: 0 !important;
                height: 0 !important;
                margin: 0 !important;
                padding: 0 !important;
            }
            ${playerLayoutCss}
        `;
        (document.head || document.documentElement).appendChild(style);

        const cleanupDom = () => {
            if (document.head && style.parentNode !== document.head) {
                document.head.appendChild(style);
            }
            const junk = document.querySelectorAll(CONFIG.junkSelectors);
            for (let i = 0; i < junk.length; i++) {
                junk[i].remove();
            }
        };

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                cleanupDom();

                if (document.body) {
                    const adObserver = new MutationObserver(cleanupDom);
                    adObserver.observe(document.body, { childList: true, subtree: true });
                    setTimeout(() => adObserver.disconnect(), 10000);
                }
            }, { once: true });
        } else {
            cleanupDom();
        }
    }

    let isKnownMirror = false;
    try {
        isKnownMirror = localStorage.getItem(CONFIG.storageKey) === '1';
    } catch (e) {}

    if (isKnownMirror) {
        activate('localStorage');
        return;
    }

    if (isPlayerPage) {
        document.addEventListener('DOMContentLoaded', () => {
            const hasKinobox = Boolean(document.querySelector('.kinobox[data-kinopoisk]'));
            const hasMirrorLayout = Boolean(document.querySelector('.topAdPad, #tgWrapper, .mainContainer'));

            if (hasKinobox && hasMirrorLayout) {
                activate('DOM-детектор');
            }
        }, { once: true });
    }
})();
