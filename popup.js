(() => {
  'use strict';

  const DEFAULTS = {
    hideCards: true,
    keepSearch: true,
    widenTimeline: true,
    hideRecommend: true,
    hideNavExtras: false
  };

  const KEYS = Object.keys(DEFAULTS);

  const I18N = {
    zh: {
      'app.title': 'X 极简视图',
      'app.subtitle': '清理右侧栏干扰，只留顶部搜索条',
      'section.features': '界面优化',
      'section.profile': '我的 X 主页',
      'opt.hideCards': '屏蔽右侧栏卡片',
      'opt.hideCardsHint': '直播 / 趋势 / 推荐关注 / 页脚',
      'opt.keepSearch': '保留顶部搜索框',
      'opt.keepSearchHint': '固定在主栏顶部一条，随时可搜索',
      'opt.widenTimeline': '加宽时间线',
      'opt.widenTimelineHint': '主栏 600px → 680px，单栏更舒展',
      'opt.hideRecommend': '隐藏推荐关注',
      'opt.hideRecommendHint': '隐藏时间线里的「推荐关注」模块',
      'opt.hideNavExtras': '隐藏左侧四个入口',
      'opt.hideNavExtrasHint': '探索 · 呼叫 · Grok · 订阅（按需开启）',
      'btn.reset': '恢复默认设置',
      'link.github': 'GitHub 仓库',
      'footer.made': '由 SunspotAlgo 开源维护'
    },
    en: {
      'app.title': 'X Clean View',
      'app.subtitle': 'Clean right sidebar, keep a top search bar',
      'section.features': 'Interface',
      'section.profile': 'My X Profile',
      'opt.hideCards': 'Hide right sidebar cards',
      'opt.hideCardsHint': 'Live / Trends / Who to follow / Footer',
      'opt.keepSearch': 'Keep top search bar',
      'opt.keepSearchHint': 'Pinned as a slim bar above the timeline',
      'opt.widenTimeline': 'Widen timeline',
      'opt.widenTimelineHint': 'Main column 600px → 680px, cleaner single column',
      'opt.hideRecommend': 'Hide follow recommendations',
      'opt.hideRecommendHint': 'Hide "Who to follow" blocks in the timeline',
      'opt.hideNavExtras': 'Hide 4 extra nav items',
      'opt.hideNavExtrasHint': 'Explore · Calls · Grok · Premium (opt-in)',
      'btn.reset': 'Reset to defaults',
      'link.github': 'GitHub Repo',
      'footer.made': 'Open source by SunspotAlgo'
    }
  };

  let language = 'zh';
  let theme = 'light';

  function t(key) {
    const table = I18N[language] || I18N.zh;
    return table[key] || I18N.zh[key] || key;
  }

  function applyLanguageUI() {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    const btnLang = document.getElementById('btnLang');
    if (btnLang) btnLang.textContent = language === 'zh' ? 'EN' : '中';
  }

  function applyThemeUI() {
    document.documentElement.setAttribute('data-theme', theme);
  }

  function load() {
    chrome.storage.local.get(
      { ...DEFAULTS, language: 'zh', theme: 'light' },
      (stored) => {
        for (const key of KEYS) {
          const el = document.getElementById(key);
          if (el) el.checked = Boolean(stored[key]);
        }
        language = stored.language === 'en' ? 'en' : 'zh';
        theme = stored.theme === 'dark' ? 'dark' : 'light';
        applyLanguageUI();
        applyThemeUI();
      }
    );
  }

  function saveFlags() {
    const data = {};
    for (const key of KEYS) {
      const el = document.getElementById(key);
      data[key] = el ? el.checked : DEFAULTS[key];
    }
    chrome.storage.local.set(data);
  }

  function bind() {
    for (const key of KEYS) {
      const el = document.getElementById(key);
      if (el) el.addEventListener('change', saveFlags);
    }

    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        chrome.storage.local.set(DEFAULTS, () => {
          for (const key of KEYS) {
            const el = document.getElementById(key);
            if (el) el.checked = DEFAULTS[key];
          }
        });
      });
    }

    const btnLang = document.getElementById('btnLang');
    if (btnLang) {
      btnLang.addEventListener('click', () => {
        language = language === 'zh' ? 'en' : 'zh';
        chrome.storage.local.set({ language });
        applyLanguageUI();
      });
    }

    const btnTheme = document.getElementById('btnTheme');
    if (btnTheme) {
      btnTheme.addEventListener('click', () => {
        theme = theme === 'light' ? 'dark' : 'light';
        chrome.storage.local.set({ theme });
        applyThemeUI();
      });
    }

    // 扩展弹窗内使用 tabs.create 打开外链，避免弹窗关闭导致新标签页空白
    document.querySelectorAll('a[href^="http"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        chrome.tabs.create({ url: a.href });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    load();
    bind();
  });
})();
