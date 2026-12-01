
// ==UserScript==
// @name         Динамическая ссылка со страницы Кинопоиска
// @namespace    https://github.com/rikka0612/tm_scripts/
// @version      2.2
// @description  Добавляет динамическую кнопку перехода на внешний ресурс со страниц фильмов и сериалов
// @author       Вы
// @match        *://*.kinopoisk.ru/*
// @match        *://kinopoisk.ru/*
// @run-at       document-idle
// @grant        none
// @updateURL    https://raw.githubusercontent.com/rikka0612/tm_scripts/refs/heads/main/kinopoisk-dynamic-link.user.js
// @downloadURL  https://raw.githubusercontent.com/rikka0612/tm_scripts/refs/heads/main/kinopoisk-dynamic-link.user.js
// ==/UserScript==

(function () {
    'use strict';

    // Защита от повторной инициализации скрипта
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
     * Получает ссылку на фильм или сериал.
     * Поддерживает:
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
            console.error('[KP Link] Ошибка URL:', error);
            return null;
        }
    }

    /**
     * Создает кнопку.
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

        // Сохраняем ссылку для последующего обновления
        host._kpLink = link;

        return host;
    }

    /**
     * Обновляет кнопку в зависимости от текущей страницы.
     */
    function updateButton() {
        if (!document.body) return;

        const targetUrl = getTargetUrl();

        let button = document.getElementById(CONFIG.buttonId);

        // Если открыта не страница фильма или сериала
        if (!targetUrl) {
            if (button) button.remove();
            return;
        }

        // Создаем кнопку, если ее нет
        if (!button) {
            button = createButton();
            document.body.appendChild(button);
        }

        // Проверяем наличие внутренней ссылки
        if (!button._kpLink) {
            button.remove();
            button = createButton();
            document.body.appendChild(button);
        }

        // Обновляем URL только при необходимости
        if (button._kpLink.href !== targetUrl) {
            button._kpLink.href = targetUrl;
        }
    }

    /**
     * Следит за изменениями DOM.
     * Восстанавливает кнопку, если сайт удалил ее.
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
     * Отслеживает переходы между страницами без перезагрузки.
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
     * Запуск скрипта.
     */
    function init() {
        updateButton();
        observePage();
        observeNavigation();

        console.log(
            '[KP Link] Скрипт успешно запущен.'
        );
    }

    init();

})();
