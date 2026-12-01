
// ==UserScript==
// @name         Kinopoisk Dynamic External Link
// @namespace    https://github.com/rikka0612/tm_scripts/
// @version      2.3
// @description  Adds a dynamic button linking to an external resource on movie and TV series pages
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

    // Prevent multiple script initializations
    if (window.__kpExternalLinkInitialized) return;
    window.__kpExternalLinkInitialized = true;

    const CONFIG = {
        targetOrigin: 'https://kinokino.red',
        buttonId: 'kp-custom-external-link',
        buttonText: 'Смотреть ↗',
        position: {
            bottom: '24px',
            right: '24px'
        }
    };

    let observer = null;

    /**
     * Gets the URL of the current movie or TV series.
     * Supported URL formats:
     * /film/123/
     * /series/123/
     */
    function getTargetUrl() {
        try {
            const url = new URL(window.location.href);

            const match = url.pathname.match(
                /^\/(film|series)\/(\d+)\/?$/
            );

            if (!match) return null;

            const [, type, id] = match;

            return `${CONFIG.targetOrigin}/${type}/${id}/`;
        } catch (error) {
            console.error('[KP Link] URL error:', error);
            return null;
        }
    }

    /**
     * Creates the external link button.
     */
    function createButton() {
        const host = document.createElement('div');
        host.id = CONFIG.buttonId;

        const shadow = host.attachShadow({
            mode: 'closed'
        });

        const style = document.createElement('style');
        style.textContent = `
            :host {
                all: initial;
                position: fixed;
                bottom: ${CONFIG.position.bottom};
                right: ${CONFIG.position.right};
                z-index: 2147483647;
                display: block;
                font-family: system-ui, -apple-system, sans-serif;
            }

            a {
                display: inline-block;
                box-sizing: border-box;
                padding: 12px 18px;
                background: #ff5500;
                color: #ffffff;
                border-radius: 8px;
                text-decoration: none;
                font-size: 14px;
                font-weight: 600;
                line-height: 1.4;
                box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
                transition: background-color 0.2s ease,
                            transform 0.2s ease;
                cursor: pointer;
                white-space: nowrap;
            }

            a:hover {
                background: #e04b00;
                transform: translateY(-2px);
            }

            a:focus-visible {
                outline: 3px solid #ffffff;
                outline-offset: 3px;
            }

            @media (max-width: 600px) {
                :host {
                    bottom: 16px;
                    right: 16px;
                }
            }

            @media (prefers-reduced-motion: reduce) {
                a {
                    transition: none;
                }
            }
        `;

        const link = document.createElement('a');

        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = CONFIG.buttonText;

        link.setAttribute(
            'aria-label',
            'Смотреть на внешнем ресурсе'
        );

        shadow.append(style, link);

        // Store the link reference for subsequent updates
        host._kpLink = link;

        return host;
    }

    /**
     * Updates the button depending on the current page.
     */
    function updateButton() {
        if (!document.body) return;

        const targetUrl = getTargetUrl();

        let button = document.getElementById(CONFIG.buttonId);

        // Remove the button if the current page is not a movie or TV series page
        if (!targetUrl) {
            if (button) button.remove();
            return;
        }

        // Create the button if it does not exist
        if (!button) {
            button = createButton();
            document.body.appendChild(button);
        }

        // Check whether the internal link reference exists
        if (!button._kpLink) {
            button.remove();
            button = createButton();
            document.body.appendChild(button);
        }

        // Update the URL only when necessary
        if (button._kpLink.href !== targetUrl) {
            button._kpLink.href = targetUrl;
        }
    }

    /**
     * Monitors DOM changes.
     * Restores the button if it is removed by the website.
     */
    function observePage() {
        if (observer) {
            observer.disconnect();
        }

        observer = new MutationObserver(() => {
            updateButton();
        });

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true
        });
    }

    /**
     * Tracks navigation between pages without a full page reload.
     */
    function observeNavigation() {
        const originalPushState = history.pushState;
        const originalReplaceState = history.replaceState;

        history.pushState = function (...args) {
            const result = Reflect.apply(
                originalPushState,
                this,
                args
            );

            queueMicrotask(updateButton);

            return result;
        };

        history.replaceState = function (...args) {
            const result = Reflect.apply(
                originalReplaceState,
                this,
                args
            );

            queueMicrotask(updateButton);
            return result;
        };

        window.addEventListener('popstate', updateButton);
        window.addEventListener('hashchange', updateButton);
    }

    /**
     * Initializes the script.
     */
    function init() {
        updateButton();
        observePage();
        observeNavigation();

        console.log(
            '[KP Link] Script successfully initialized.'
        );
    }

    init();

})();
