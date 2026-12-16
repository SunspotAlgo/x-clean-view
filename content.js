(() => {
  'use strict';

  const DEFAULTS = {
    hideCards: true,
    keepSearch: true,
    widenTimeline: true
  };

  let settings = { ...DEFAULTS };
  let rafId = 0;
  let observer = null;
  let resizeObserver = null;
  let observedMain = null;

  function root() {
    return document.documentElement;
  }

  // 同步主栏的位置和宽度到 CSS 变量，供顶部搜索条对齐主栏使用
  function updateMainMetrics() {
    const html = root();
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

  function applyFlags() {
    const html = root();
    if (!html) return;
    html.setAttribute('data-xcv-enabled', settings.hideCards ? 'true' : 'false');
    html.setAttribute('data-xcv-keep-search', settings.keepSearch ? 'true' : 'false');
    html.setAttribute('data-xcv-widen', settings.widenTimeline ? 'true' : 'false');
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

    // 关闭屏蔽或关闭保留搜索框时，恢复 aside 内原生结构（由 CSS 控制整体隐藏）
    if (!settings.hideCards || !settings.keepSearch) {
      clearMarks(aside);
      return;
    }

    const input = aside.querySelector('[data-testid="SearchBox_Search_Input"]');
    if (!input) {
      // 搜索框尚未渲染，不提前动 aside 内部；等待 MutationObserver 再次触发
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
          // 保留搜索框同级的隐藏辅助 input，不误伤表单控件
          if (child.tagName === 'INPUT') continue;
          // 跳过 sr-only / 无渲染节点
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
      }
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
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
