// ==UserScript==
// @name         X 极简视图 (X Clean View)
// @namespace    https://sunspotalgo.com/
// @version      1.1.0
// @description  隐藏 X 右侧栏的直播、趋势、推荐关注等干扰卡片，改为单栏居中布局，并把搜索框做成顶部一条搜索栏。
// @author       SunspotAlgo
// @match        https://x.com/*
// @match        https://twitter.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const DEFAULTS = {
    hideCards: true,
    keepSearch: true,
    widenTimeline: true
  };

  const settings = { ...DEFAULTS };
  let rafId = 0;
  let resizeObserver = null;
  let observedMain = null;

  function applyFlags() {
    const html = document.documentElement;
    if (!html) return;
    html.setAttribute('data-xcv-enabled', settings.hideCards ? 'true' : 'false');
    html.setAttribute('data-xcv-keep-search', settings.keepSearch ? 'true' : 'false');
    html.setAttribute('data-xcv-widen', settings.widenTimeline ? 'true' : 'false');
  }

  function updateMainMetrics() {
    const html = document.documentElement;
    const main = document.querySelector('main');
    if (!html || !main) return;
    if (resizeObserver && main !== observedMain) {
      resizeObserver.disconnect();
      resizeObserver.observe(main);
      observedMain = main;
    }
    const rect = main.getBoundingClientRect();
    if (rect.width > 0) {
      html.style.setProperty('--xcv-main-left', Math.round(rect.left) + 'px');
      html.style.setProperty('--xcv-main-width', Math.round(rect.width) + 'px');
    }
  }

  function findAside() {
    return (
      document.querySelector('.group\\/app-frame aside') ||
      document.querySelector('aside[role="complementary"]') ||
      document.querySelector('aside')
    );
  }

  function clearMarks(aside) {
    if (!aside) return;
    aside.querySelectorAll('[data-xcv-hidden="true"]').forEach((el) => {
      el.removeAttribute('data-xcv-hidden');
    });
  }

  function applyDomMarks() {
    updateMainMetrics();
    const aside = findAside();
    if (!aside) return;

    if (!settings.hideCards || !settings.keepSearch) {
      clearMarks(aside);
      return;
    }

    const input = aside.querySelector('[data-testid="SearchBox_Search_Input"]');
    if (!input) return;

    clearMarks(aside);

    const searchRoot = input.closest('form[role="search"]') || input;
    let cur = searchRoot;
    while (cur && cur !== aside) {
      const parent = cur.parentElement;
      if (!parent) break;
      if (parent === aside || aside.contains(parent)) {
        for (const child of parent.children) {
          if (child === cur || child.contains(cur)) continue;
          if (child.tagName === 'INPUT') continue;
          if (child.classList && child.classList.contains('sr-only')) continue;
          child.setAttribute('data-xcv-hidden', 'true');
        }
      }
      cur = parent;
    }
  }

  function scheduleApply() {
    if (rafId) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      applyDomMarks();
    });
  }

  function startObserver() {
    if (!document.documentElement) return;
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'childList' && (m.addedNodes.length || m.removedNodes.length)) {
          scheduleApply();
          return;
        }
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  function injectStyle() {
    const style = document.createElement('style');
    style.id = 'x-clean-view-style';
    style.textContent = `
      html:not([data-xcv-enabled="false"]) .group\\/app-frame aside > div > div > :not(:has([data-testid="SearchBox_Search_Input"])) {
        display: none !important;
      }
      html:not([data-xcv-enabled="false"]) .group\\/app-frame aside section:not(:has([data-testid="SearchBox_Search_Input"])),
      html:not([data-xcv-enabled="false"]) .group\\/app-frame aside nav:not(:has([data-testid="SearchBox_Search_Input"])) {
        display: none !important;
      }
      html:not([data-xcv-enabled="false"]) aside[role="complementary"] > div > :not(:has([data-testid="SearchBox_Search_Input"])):not(:has(form[role="search"])) {
        display: none !important;
      }
      html[data-xcv-widen="true"],
      html[data-xcv-widen="true"] .group\\/app-frame {
        --x-main-column-width: 680px !important;
      }
      @media (min-width: 1024px) {
        html:not([data-xcv-enabled="false"]) .group\\/app-frame > div.grid {
          grid-template-columns: auto auto !important;
          justify-content: center !important;
        }
        html:not([data-xcv-enabled="false"]) .group\\/app-frame > div.grid > div[class*="col-start-2"] {
          grid-template-columns: var(--x-main-column-width) !important;
          justify-content: center !important;
        }
        html:not([data-xcv-enabled="false"]):not([data-xcv-keep-search="false"]) main {
          margin-top: 56px !important;
        }
        html:not([data-xcv-enabled="false"]):not([data-xcv-keep-search="false"]) main header.x-page-header-surface {
          top: 56px !important;
        }
        html:not([data-xcv-enabled="false"]):not([data-xcv-keep-search="false"]) .group\\/app-frame aside {
          position: fixed !important;
          top: 0 !important;
          left: var(--xcv-main-left, calc(50% + 128px - var(--x-main-column-width) * 0.5)) !important;
          width: var(--xcv-main-width, var(--x-main-column-width)) !important;
          height: 56px !important;
          min-height: 56px !important;
          max-height: 56px !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 0 20px !important;
          margin: 0 !important;
          background: #ffffff;
          border-bottom: 1px solid #eff3f4;
          border-left: 1px solid #eff3f4;
          border-right: 1px solid #eff3f4;
          box-sizing: border-box !important;
          z-index: 60 !important;
          --sidebar-pad: 0px;
        }
        html[data-theme="dim"]:not([data-xcv-enabled="false"]):not([data-xcv-keep-search="false"]) .group\\/app-frame aside {
          background: #15202b;
          border-color: #38444d;
        }
        html[data-theme="dark"]:not([data-xcv-enabled="false"]):not([data-xcv-keep-search="false"]) .group\\/app-frame aside {
          background: #000000;
          border-color: #2f3336;
        }
        html:not([data-xcv-enabled="false"]):not([data-xcv-keep-search="false"]) .group\\/app-frame aside > div:has([data-testid="SearchBox_Search_Input"]),
        html:not([data-xcv-enabled="false"]):not([data-xcv-keep-search="false"]) .group\\/app-frame aside > div > div:has([data-testid="SearchBox_Search_Input"]) {
          width: 100% !important;
          height: 40px !important;
          min-height: 0 !important;
          padding: 0 !important;
          margin: 0 !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          position: static !important;
          gap: 0 !important;
          flex: 0 0 auto !important;
        }
        html:not([data-xcv-enabled="false"]):not([data-xcv-keep-search="false"]) .group\\/app-frame aside > div > div > :has([data-testid="SearchBox_Search_Input"]) {
          width: 100% !important;
          height: 40px !important;
          min-height: 0 !important;
          margin: 0 !important;
          padding: 0 !important;
          position: static !important;
          display: flex !important;
          align-items: center !important;
          overflow: visible !important;
          flex: 0 0 auto !important;
        }
        html:not([data-xcv-enabled="false"]):not([data-xcv-keep-search="false"]) .group\\/app-frame aside div:has(> form[role="search"]) {
          width: 100% !important;
          flex: 1 1 auto !important;
        }
        html:not([data-xcv-enabled="false"]):not([data-xcv-keep-search="false"]) .group\\/app-frame aside > div > div > :has([data-testid="SearchBox_Search_Input"])::before {
          display: none !important;
          content: none !important;
        }
        html:not([data-xcv-enabled="false"]):not([data-xcv-keep-search="false"]) .group\\/app-frame aside form[role="search"],
        html:not([data-xcv-enabled="false"]):not([data-xcv-keep-search="false"]) .group\\/app-frame aside form[role="search"] > div:first-child {
          width: 100% !important;
          height: 40px !important;
        }
        html:not([data-xcv-enabled="false"]):not([data-xcv-keep-search="false"]) .group\\/app-frame aside form[role="search"] > div:first-child {
          transition: background-color 0.15s ease, box-shadow 0.15s ease;
        }
        html:not([data-xcv-enabled="false"]):not([data-xcv-keep-search="false"]) .group\\/app-frame aside form[role="search"]:focus-within > div:first-child {
          box-shadow: 0 0 0 1px rgba(29, 155, 240, 0.35), 0 4px 16px rgba(15, 20, 25, 0.08);
        }
        html:not([data-xcv-enabled="false"])[data-xcv-keep-search="false"] .group\\/app-frame aside {
          display: none !important;
        }
      }
      html:not([data-xcv-enabled="false"]) .group\\/app-frame [data-xcv-hidden="true"] {
        display: none !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function init() {
    applyFlags();
    injectStyle();
    applyDomMarks();
    startObserver();
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => updateMainMetrics());
    }
    window.addEventListener('resize', updateMainMetrics);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', scheduleApply, { once: true });
    }
  }

  if (document.documentElement) init();
  else document.addEventListener('readystatechange', init, { once: true });
})();
