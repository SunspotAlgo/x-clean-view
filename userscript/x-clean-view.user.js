// ==UserScript==
// @name         X 极简视图 (X Clean View)
// @namespace    https://sunspotalgo.com/
// @version      1.2.1
// @description  隐藏 X 右侧栏卡片与推荐关注，改为单栏居中布局，搜索框移至顶部一条；可按需隐藏左侧探索/呼叫/Grok/订阅入口。
// @author       SunspotAlgo
// @match        https://x.com/*
// @match        https://twitter.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  const style = document.createElement('style');
  style.id = 'x-clean-view-style';
  style.textContent = "/* ==========================================================================\n   X 极简视图 · 样式表\n   1) 隐藏右侧栏除搜索框以外的全部模块（直播 / 趋势 / 推荐关注 / Premium / 页脚等）\n   2) 去掉右侧栏后改为「左栏 + 主时间线」紧凑居中单栏布局，主时间线加宽到 680px\n   3) 把搜索框移到主时间线顶部，做成一条细窄的顶部搜索栏\n   4) 可隐藏时间线内的「推荐关注」模块，以及左侧导航中的探索 / 呼叫 / Grok / 订阅入口\n   5) 所有规则避开 Grok 页面（.grok-sidebar），防止其独立布局被破坏\n   ========================================================================== */\n\n/* 0. 首帧防闪烁：隐藏右侧栏（含搜索框的 aside）内所有不包含搜索框的直接模块 */\nhtml:not([data-xcv-enabled=\"false\"]) .group\\/app-frame aside:has([data-testid=\"SearchBox_Search_Input\"]) > div > div > :not(:has([data-testid=\"SearchBox_Search_Input\"])) {\n  display: none !important;\n}\n\n/* 兜底：右侧栏里的卡片（section）与页脚导航（nav）一律隐藏 */\nhtml:not([data-xcv-enabled=\"false\"]) .group\\/app-frame aside:has([data-testid=\"SearchBox_Search_Input\"]) section:not(:has([data-testid=\"SearchBox_Search_Input\"])),\nhtml:not([data-xcv-enabled=\"false\"]) .group\\/app-frame aside:has([data-testid=\"SearchBox_Search_Input\"]) nav:not(:has([data-testid=\"SearchBox_Search_Input\"])) {\n  display: none !important;\n}\n\n/* 兼容旧版 X DOM（仅针对含搜索框的 aside） */\nhtml:not([data-xcv-enabled=\"false\"]) aside[role=\"complementary\"]:has([data-testid=\"SearchBox_Search_Input\"]) > div > :not(:has([data-testid=\"SearchBox_Search_Input\"])):not(:has(form[role=\"search\"])) {\n  display: none !important;\n}\n\n/* JS 精确标记的非搜索分支 */\nhtml:not([data-xcv-enabled=\"false\"]) [data-xcv-hidden=\"true\"] {\n  display: none !important;\n}\n\n/* 时间线内「推荐关注」模块（由 content.js 精确标记） */\nhtml[data-xcv-hide-recommend=\"true\"] [data-xcv-recommend=\"hidden\"],\nhtml[data-xcv-hide-recommend=\"true\"] li[data-xcv-recommend-row=\"hidden\"] {\n  display: none !important;\n}\n\n/* 左侧导航中的探索 / 呼叫 / Grok / 订阅（按需开启） */\nhtml[data-xcv-hide-nav-extras=\"true\"] .group\\/app-frame a.group\\/sidebar-item[href=\"/explore\"],\nhtml[data-xcv-hide-nav-extras=\"true\"] .group\\/app-frame a.group\\/sidebar-item[href=\"https://x.com/explore\"],\nhtml[data-xcv-hide-nav-extras=\"true\"] .group\\/app-frame a.group\\/sidebar-item[href=\"/i/calls\"],\nhtml[data-xcv-hide-nav-extras=\"true\"] .group\\/app-frame a.group\\/sidebar-item[href=\"https://x.com/i/calls\"],\nhtml[data-xcv-hide-nav-extras=\"true\"] .group\\/app-frame a.group\\/sidebar-item[href=\"/i/grok\"],\nhtml[data-xcv-hide-nav-extras=\"true\"] .group\\/app-frame a.group\\/sidebar-item[href=\"https://x.com/i/grok\"],\nhtml[data-xcv-hide-nav-extras=\"true\"] .group\\/app-frame a.group\\/sidebar-item[href^=\"/i/premium\"],\nhtml[data-xcv-hide-nav-extras=\"true\"] .group\\/app-frame a.group\\/sidebar-item[href*=\"premium_sign_up\"],\nhtml[data-xcv-hide-nav-extras=\"true\"] .group\\/app-frame a.group\\/sidebar-item[aria-label=\"搜索和发现\"],\nhtml[data-xcv-hide-nav-extras=\"true\"] .group\\/app-frame a.group\\/sidebar-item[aria-label=\"Explore\"],\nhtml[data-xcv-hide-nav-extras=\"true\"] .group\\/app-frame a.group\\/sidebar-item[aria-label=\"呼叫\"],\nhtml[data-xcv-hide-nav-extras=\"true\"] .group\\/app-frame a.group\\/sidebar-item[aria-label=\"Calls\"],\nhtml[data-xcv-hide-nav-extras=\"true\"] .group\\/app-frame a.group\\/sidebar-item[aria-label=\"Grok\"],\nhtml[data-xcv-hide-nav-extras=\"true\"] .group\\/app-frame a.group\\/sidebar-item[aria-label=\"订阅\"],\nhtml[data-xcv-hide-nav-extras=\"true\"] .group\\/app-frame a.group\\/sidebar-item[aria-label=\"Premium\"] {\n  display: none !important;\n}\n\n/* 1. 主时间线宽度：默认加宽到 680px */\nhtml[data-xcv-widen=\"true\"] {\n  --x-main-column-width: 680px !important;\n}\n\nhtml[data-xcv-widen=\"true\"] .group\\/app-frame:not(:has(.grok-sidebar)) {\n  --x-main-column-width: 680px !important;\n}\n\n/* 2. 桌面端极简布局：单栏居中 + 顶部一条搜索框（避开 Grok 页面） */\n@media (min-width: 1024px) {\n  /* 外层网格只保留「左栏 + 主栏」，整体居中 */\n  html:not([data-xcv-enabled=\"false\"]) .group\\/app-frame:not(:has(.grok-sidebar)) > div.grid {\n    grid-template-columns: auto auto !important;\n    justify-content: center !important;\n  }\n\n  /* 主内容区去掉右侧栏列，只留时间线一列，并锁定加宽后的宽度 */\n  html:not([data-xcv-enabled=\"false\"]) .group\\/app-frame:not(:has(.grok-sidebar)) > div.grid > div[class*=\"col-start-2\"] {\n    grid-template-columns: var(--x-main-column-width) !important;\n    justify-content: center !important;\n    width: var(--x-main-column-width) !important;\n  }\n\n  html:not([data-xcv-enabled=\"false\"]) .group\\/app-frame:not(:has(.grok-sidebar)) > div.grid > div[class*=\"col-start-2\"] > main {\n    --x-main-column-width: 680px !important;\n    max-width: var(--x-main-column-width) !important;\n    width: 100% !important;\n  }\n\n  /* 保留搜索框时：主栏下移 56px 给顶部搜索条，页面标题/tabs 栏粘在搜索条下方 */\n  html:not([data-xcv-enabled=\"false\"]):not([data-xcv-keep-search=\"false\"]) .group\\/app-frame:has(aside [data-testid=\"SearchBox_Search_Input\"]) main {\n    margin-top: 56px !important;\n  }\n\n  html:not([data-xcv-enabled=\"false\"]):not([data-xcv-keep-search=\"false\"]) .group\\/app-frame:has(aside [data-testid=\"SearchBox_Search_Input\"]) main header.x-page-header-surface {\n    top: 56px !important;\n  }\n\n  /* 搜索框改为顶部一条：只作用于包含搜索框的右侧栏 aside */\n  html:not([data-xcv-enabled=\"false\"]):not([data-xcv-keep-search=\"false\"]) .group\\/app-frame aside:has([data-testid=\"SearchBox_Search_Input\"]) {\n    position: fixed !important;\n    top: 0 !important;\n    left: var(--xcv-main-left, calc(50% + 128px - var(--x-main-column-width) * 0.5)) !important;\n    width: var(--xcv-main-width, var(--x-main-column-width)) !important;\n    height: 56px !important;\n    min-height: 56px !important;\n    max-height: 56px !important;\n    display: flex !important;\n    flex-direction: column !important;\n    align-items: center !important;\n    justify-content: center !important;\n    padding: 0 20px !important;\n    margin: 0 !important;\n    background: #ffffff;\n    border-bottom: 1px solid #eff3f4;\n    border-left: 1px solid #eff3f4;\n    border-right: 1px solid #eff3f4;\n    box-sizing: border-box !important;\n    z-index: 60 !important;\n    --sidebar-pad: 0px;\n  }\n\n  html[data-theme=\"dim\"]:not([data-xcv-enabled=\"false\"]):not([data-xcv-keep-search=\"false\"]) .group\\/app-frame aside:has([data-testid=\"SearchBox_Search_Input\"]) {\n    background: #15202b;\n    border-color: #38444d;\n  }\n\n  html[data-theme=\"dark\"]:not([data-xcv-enabled=\"false\"]):not([data-xcv-keep-search=\"false\"]) .group\\/app-frame aside:has([data-testid=\"SearchBox_Search_Input\"]) {\n    background: #000000;\n    border-color: #2f3336;\n  }\n\n  /* 重置 aside 内部包裹层，让搜索框铺满这一条 */\n  html:not([data-xcv-enabled=\"false\"]):not([data-xcv-keep-search=\"false\"]) .group\\/app-frame aside:has([data-testid=\"SearchBox_Search_Input\"]) > div:has([data-testid=\"SearchBox_Search_Input\"]),\n  html:not([data-xcv-enabled=\"false\"]):not([data-xcv-keep-search=\"false\"]) .group\\/app-frame aside:has([data-testid=\"SearchBox_Search_Input\"]) > div > div:has([data-testid=\"SearchBox_Search_Input\"]) {\n    width: 100% !important;\n    height: 40px !important;\n    min-height: 0 !important;\n    padding: 0 !important;\n    margin: 0 !important;\n    display: flex !important;\n    align-items: center !important;\n    justify-content: center !important;\n    position: static !important;\n    gap: 0 !important;\n    flex: 0 0 auto !important;\n  }\n\n  html:not([data-xcv-enabled=\"false\"]):not([data-xcv-keep-search=\"false\"]) .group\\/app-frame aside:has([data-testid=\"SearchBox_Search_Input\"]) > div > div > :has([data-testid=\"SearchBox_Search_Input\"]) {\n    width: 100% !important;\n    height: 40px !important;\n    min-height: 0 !important;\n    margin: 0 !important;\n    padding: 0 !important;\n    position: static !important;\n    display: flex !important;\n    align-items: center !important;\n    overflow: visible !important;\n    flex: 0 0 auto !important;\n  }\n\n  /* 搜索胶囊与表单铺满整条 */\n  html:not([data-xcv-enabled=\"false\"]):not([data-xcv-keep-search=\"false\"]) .group\\/app-frame aside:has([data-testid=\"SearchBox_Search_Input\"]) div:has(> form[role=\"search\"]) {\n    width: 100% !important;\n    flex: 1 1 auto !important;\n  }\n\n  /* 禁用搜索容器自带的 sticky 背景伪元素，避免高度和背景冲突 */\n  html:not([data-xcv-enabled=\"false\"]):not([data-xcv-keep-search=\"false\"]) .group\\/app-frame aside:has([data-testid=\"SearchBox_Search_Input\"]) > div > div > :has([data-testid=\"SearchBox_Search_Input\"])::before {\n    display: none !important;\n    content: none !important;\n  }\n\n  html:not([data-xcv-enabled=\"false\"]):not([data-xcv-keep-search=\"false\"]) .group\\/app-frame aside:has([data-testid=\"SearchBox_Search_Input\"]) form[role=\"search\"],\n  html:not([data-xcv-enabled=\"false\"]):not([data-xcv-keep-search=\"false\"]) .group\\/app-frame aside:has([data-testid=\"SearchBox_Search_Input\"]) form[role=\"search\"] > div:first-child {\n    width: 100% !important;\n    height: 40px !important;\n  }\n\n  /* 搜索框轻微视觉打磨 */\n  html:not([data-xcv-enabled=\"false\"]):not([data-xcv-keep-search=\"false\"]) .group\\/app-frame aside:has([data-testid=\"SearchBox_Search_Input\"]) form[role=\"search\"] > div:first-child {\n    transition: background-color 0.15s ease, box-shadow 0.15s ease;\n  }\n\n  html:not([data-xcv-enabled=\"false\"]):not([data-xcv-keep-search=\"false\"]) .group\\/app-frame aside:has([data-testid=\"SearchBox_Search_Input\"]) form[role=\"search\"]:focus-within > div:first-child {\n    box-shadow: 0 0 0 1px rgba(29, 155, 240, 0.35), 0 4px 16px rgba(15, 20, 25, 0.08);\n  }\n\n  /* 关闭“保留搜索框”时，整个右侧栏隐藏，主栏占满单栏居中 */\n  html:not([data-xcv-enabled=\"false\"])[data-xcv-keep-search=\"false\"] .group\\/app-frame aside:has([data-testid=\"SearchBox_Search_Input\"]) {\n    display: none !important;\n  }\n}\n\n/* 最高优先级：JS 标记的非搜索分支始终隐藏，不被上方布局规则覆盖 */\nhtml:not([data-xcv-enabled=\"false\"]) .group\\/app-frame [data-xcv-hidden=\"true\"] {\n  display: none !important;\n}\n";
  (document.head || document.documentElement).appendChild(style);
})();

(() => {
  'use strict';

  const DEFAULTS = {
    hideCards: true,
    keepSearch: true,
    widenTimeline: true,
    hideRecommend: true,
    hideNavExtras: false
  };

  const RECOMMEND_TITLES = [
    '推荐关注',
    'Who to follow',
    '推薦跟隨',
    'Suggestions for you',
    'Suggested for you'
  ];

  let settings = { ...DEFAULTS };
  let rafId = 0;
  let observer = null;
  let resizeObserver = null;
  let observedMain = null;

  function root() {
    return document.documentElement;
  }

  function isGrokPage() {
    return Boolean(document.querySelector('.grok-sidebar')) || location.pathname.startsWith('/i/grok');
  }

  // 同步主栏的位置和宽度到 CSS 变量，供顶部搜索条对齐主栏使用
  function updateMainMetrics() {
    const html = root();
    if (!html || isGrokPage()) return;
    const main = document.querySelector('main');
    if (!main) return;
    if (resizeObserver && main !== observedMain) {
      resizeObserver.disconnect();
      resizeObserver.observe(main);
      observedMain = main;
    }
    if (!document.querySelector('[data-testid="SearchBox_Search_Input"]')) return;
    const rect = main.getBoundingClientRect();
    if (rect.width > 0) {
      html.style.setProperty('--xcv-main-left', Math.round(rect.left) + 'px');
      html.style.setProperty('--xcv-main-width', Math.round(rect.width) + 'px');
    }
  }

  function applyFlags() {
    const html = root();
    if (!html) return;
    html.setAttribute('data-xcv-enabled', settings.hideCards ? 'true' : 'false');
    html.setAttribute('data-xcv-keep-search', settings.keepSearch ? 'true' : 'false');
    html.setAttribute('data-xcv-widen', settings.widenTimeline ? 'true' : 'false');
    html.setAttribute('data-xcv-hide-recommend', settings.hideRecommend ? 'true' : 'false');
    html.setAttribute('data-xcv-hide-nav-extras', settings.hideNavExtras ? 'true' : 'false');
  }

  // 只查找包含搜索框的右侧栏，避免误伤 Grok 页面等独立 aside
  function findAside() {
    return (
      document.querySelector('.group\\/app-frame aside:has([data-testid="SearchBox_Search_Input"])') ||
      document.querySelector('aside[role="complementary"]:has([data-testid="SearchBox_Search_Input"])')
    );
  }

  function clearMarks(aside) {
    if (!aside) return;
    aside.querySelectorAll('[data-xcv-hidden="true"]').forEach((el) => {
      el.removeAttribute('data-xcv-hidden');
    });
  }

  // 标记时间线内的「推荐关注」模块，供 CSS 隐藏；同时记录虚拟列表行高度
  function markRecommendModules() {
    const main = document.querySelector('main');
    if (!main) return;

    if (!settings.hideRecommend) {
      document.querySelectorAll('[data-xcv-recommend="hidden"]').forEach((el) => {
        el.removeAttribute('data-xcv-recommend');
      });
      document.querySelectorAll('li[data-xcv-recommend-row="hidden"]').forEach((li) => {
        li.removeAttribute('data-xcv-recommend-row');
        delete li.dataset.xcvOrigHeight;
      });
      return;
    }

    // 清理已经失效或被复用的旧标记
    document.querySelectorAll('[data-xcv-recommend="hidden"]').forEach((el) => {
      const text = el.isConnected ? (el.textContent || '') : '';
      if (!el.isConnected || !RECOMMEND_TITLES.some((k) => text.includes(k))) {
        el.removeAttribute('data-xcv-recommend');
      }
    });
    document.querySelectorAll('li[data-xcv-recommend-row="hidden"]').forEach((li) => {
      if (!li.isConnected || !li.querySelector('[data-xcv-recommend="hidden"]')) {
        li.removeAttribute('data-xcv-recommend-row');
        delete li.dataset.xcvOrigHeight;
      }
    });

    const mainRect = main.getBoundingClientRect();
    if (mainRect.width < 200) return;

    // 快速跳过：主栏文本里没有推荐关注标题时不做精确扫描
    const rawText = main.textContent || '';
    if (!RECOMMEND_TITLES.some((k) => rawText.includes(k))) return;

    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    let node;
    const titleEls = [];
    while ((node = walker.nextNode())) {
      const txt = (node.textContent || '').trim();
      if (RECOMMEND_TITLES.includes(txt) && node.parentElement) {
        titleEls.push(node.parentElement);
      }
    }

    for (const titleEl of titleEls) {
      if (titleEl.closest('[data-xcv-recommend="hidden"]')) continue;
      let el = titleEl;
      for (let depth = 0; depth < 9 && el && el !== main; depth++) {
        const r = el.getBoundingClientRect();
        if (r.width >= mainRect.width * 0.7 && r.height >= 100 && r.height <= 1500) {
          const text = el.textContent || '';
          const hasFollow = text.includes('关注') || /Follow|Following|跟隨/i.test(text);
          const hasMore = /显示更多|Show more|顯示更多/.test(text);
          const btnCount = el.querySelectorAll('button, [role="button"]').length;
          if (hasFollow && (hasMore || btnCount >= 2)) {
            if (el !== main && el !== main.firstElementChild) {
              // 虚拟列表（UL > LI 绝对定位 + translateY）中需要先记录整行高度，再隐藏整行并压缩后续偏移
              const row = el.closest('li');
              if (row) {
                if (!row.dataset.xcvOrigHeight) {
                  const h = Math.round(row.getBoundingClientRect().height);
                  if (h > 0) row.dataset.xcvOrigHeight = String(h);
                }
                row.setAttribute('data-xcv-recommend-row', 'hidden');
              }
              el.setAttribute('data-xcv-recommend', 'hidden');
            }
            break;
          }
        }
        el = el.parentElement;
      }
    }
  }

  // 消除虚拟列表隐藏推荐关注行后留下的空白：后续行用负 margin 抵消被隐藏行的高度
  function collapseRecommendRows() {
    if (!settings.hideRecommend) {
      document.querySelectorAll('li[data-xcv-shifted="true"]').forEach((li) => {
        li.style.marginTop = '';
        li.removeAttribute('data-xcv-shifted');
      });
      return;
    }

    const hiddenRows = document.querySelectorAll('li[data-xcv-recommend-row="hidden"]');
    const uls = new Set();
    hiddenRows.forEach((li) => {
      if (li.parentElement) uls.add(li.parentElement);
    });

    // 清理不再属于含隐藏行列表的旧偏移
    document.querySelectorAll('li[data-xcv-shifted="true"]').forEach((li) => {
      const ul = li.parentElement;
      if (!ul || !ul.querySelector('li[data-xcv-recommend-row="hidden"]')) {
        li.style.marginTop = '';
        li.removeAttribute('data-xcv-shifted');
      }
    });

    for (const ul of uls) {
      // 仅 X 虚拟时间线（LI 绝对定位 + translateY）需要负 margin 压缩；普通流列表隐藏后会自动收缩
      const isVirtual = Array.from(ul.children).some((li) =>
        li.tagName === 'LI' && (getComputedStyle(li).position === 'absolute' || /translateY/i.test(li.style.transform || ''))
      );
      if (!isVirtual) {
        ul.querySelectorAll('li[data-xcv-shifted="true"]').forEach((li) => {
          li.style.marginTop = '';
          li.removeAttribute('data-xcv-shifted');
        });
        continue;
      }

      let cum = 0;
      for (const child of ul.children) {
        if (child.tagName !== 'LI') continue;
        if (child.hasAttribute('data-xcv-recommend-row')) {
          cum += Number(child.dataset.xcvOrigHeight || 0);
          if (child.hasAttribute('data-xcv-shifted')) {
            child.style.marginTop = '';
            child.removeAttribute('data-xcv-shifted');
          }
        } else if (cum > 0) {
          const val = `-${cum}px`;
          if (child.style.marginTop !== val) child.style.marginTop = val;
          if (!child.hasAttribute('data-xcv-shifted')) child.setAttribute('data-xcv-shifted', 'true');
        } else if (child.hasAttribute('data-xcv-shifted')) {
          child.style.marginTop = '';
          child.removeAttribute('data-xcv-shifted');
        }
      }
    }
  }

  function applyDomMarks() {
    updateMainMetrics();
    markRecommendModules();
    collapseRecommendRows();

    const aside = findAside();
    if (!aside) return;

    // 关闭屏蔽或关闭保留搜索框时，恢复 aside 内原生结构（由 CSS 控制整体隐藏）
    if (!settings.hideCards || !settings.keepSearch) {
      clearMarks(aside);
      return;
    }

    const input = aside.querySelector('[data-testid="SearchBox_Search_Input"]');
    if (!input) {
      return;
    }

    clearMarks(aside);

    // 以搜索表单为根，向上直到 aside，隐藏每一层中不属于搜索链的兄弟分支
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
    if (observer || !document.documentElement) return;
    observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'childList' && (m.addedNodes.length || m.removedNodes.length)) {
          scheduleApply();
          return;
        }
        // 虚拟列表滚动时会更新 LI 的 style，若外部样式被重置则及时补回负偏移
        if (m.type === 'attributes' && m.attributeName === 'style' && m.target && m.target.tagName === 'LI' && m.target.closest('ul')) {
          scheduleApply();
          return;
        }
      }
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style']
    });
  }

  function init() {
    // 默认先开启，避免首帧闪烁；随后异步读取本地存储
    applyFlags();
    applyDomMarks();
    startObserver();

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => updateMainMetrics());
    }
    window.addEventListener('resize', updateMainMetrics);

    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(DEFAULTS, (stored) => {
        settings = { ...DEFAULTS, ...stored };
        applyFlags();
        applyDomMarks();
      });

      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== 'local') return;
        let changed = false;
        for (const key of Object.keys(DEFAULTS)) {
          if (changes[key]) {
            settings[key] = Boolean(changes[key].newValue);
            changed = true;
          }
        }
        if (changed) {
          applyFlags();
          applyDomMarks();
        }
      });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', scheduleApply, { once: true });
    }
  }

  if (document.documentElement) {
    init();
  } else {
    document.addEventListener('readystatechange', init, { once: true });
  }
})();
