// ==UserScript==
// @name         Динамическая ссылка со страницы Кинопоиска
// @namespace    http://tampermonkey.net
// @version      1.1
// @description  Добавляет на страницу фильма или сериала кнопку с динамической ссылкой на внешний ресурс
// @author       Вы
// @match        *://*.kinopoisk.ru/*
// @match        *://kinopoisk.ru/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const TARGET_ORIGIN = 'https://kinokino.red';
    const BUTTON_ID = 'kp-custom-external-link';

    function updateOrCreateButton() {
        if (!document.body) return;

        const currentPath = window.location.pathname;
        let btn = document.getElementById(BUTTON_ID);

        // Проверяем, что открыта страница фильма или сериала (/film/123/ или /series/123/)
        const match = currentPath.match(/^\/(film|series)\/\d+\/?/);

        if (!match) {
            if (btn) btn.remove();
            return;
        }

        const cleanPath = match[0].endsWith('/') ? match[0] : match[0] + '/';

        if (!btn) {
            btn = document.createElement('a');
            btn.id = BUTTON_ID;
            btn.target = '_blank';
            btn.rel = 'noopener noreferrer';
            btn.textContent = 'Смотреть ↗';

            Object.assign(btn.style, {
                position: 'fixed',
                bottom: '24px',
                right: '24px',
                zIndex: '2147483647',
                padding: '12px 18px',
                backgroundColor: '#ff5500',
                color: '#ffffff',
                borderRadius: '8px',
                textDecoration: 'none',
                fontFamily: 'system-ui, -apple-system, sans-serif',
                fontSize: '14px',
                fontWeight: '600',
                boxShadow: '0 4px 14px rgba(0, 0, 0, 0.25)',
                transition: 'background-color 0.2s ease'
            });

            btn.addEventListener('mouseenter', () => {
                btn.style.backgroundColor = '#e04b00';
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.backgroundColor = '#ff5500';
            });

            document.body.appendChild(btn);
        }

        const targetUrl = TARGET_ORIGIN + cleanPath;
        if (btn.href !== targetUrl) {
            btn.href = targetUrl;
        }
    }

    // Периодическая проверка защищает от удаления кнопки при перерисовке React-дерева и смене SPA-роутов
    updateOrCreateButton();
    setInterval(updateOrCreateButton, 1000);
})();
