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
