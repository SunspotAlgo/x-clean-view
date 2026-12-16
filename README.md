# X Clean View · X 极简视图

**A clean, distraction-free layout extension for X (Twitter).**  
**一款为 X（Twitter）打造的极简阅读布局浏览器扩展。**

[English](#english) · [简体中文](#简体中文)

## English

X Clean View hides the distracting modules in X's right sidebar — Live, Trends / What's happening, Who to follow, Premium promo, and footer links — removes the entire right column, and moves the search box into a slim top bar aligned with the main timeline.

### Features

- **Hide right sidebar cards**: Live, Trends, Who to follow, Premium promo, and footer links are all hidden automatically.
- **Hide timeline follow recommendations**: Removes "Who to follow" / Suggested modules inside the timeline and collapses the virtualized row offset so no blank gap is left behind.
- **Top search bar**: The search box no longer takes up a whole right column. It is pinned at the top of the main timeline, stays accessible while scrolling, and opens its suggestion dropdown at full width.
- **Clean single-column layout**: Left navigation + centered 680px timeline, with the page title/tabs bar sticking neatly below the search bar. Keeps its width on Creator Studio and other standard pages while leaving the Grok page untouched.
- **Optional left-nav cleanup**: An opt-in toggle hides Explore / Calls / Grok / Premium in the left sidebar.
- **Light / Dark themes** and **Chinese / English UI** in the settings popup.
- **Author profile link**: The settings popup shows the maintainer's X profile (`https://x.com/SunspotAlgo`) along with the GitHub repository and website.
- **Tampermonkey userscript included**: `userscript/x-clean-view.user.js` offers the same layout without installing the extension.

### Installation

1. Download this repository using **Code → Download ZIP** and extract it.
2. Open `chrome://extensions/` in Chrome or a compatible Chromium browser.
3. Enable **Developer mode** and click **Load unpacked**.
4. Select the extracted folder containing `manifest.json`.
5. Open or refresh [X](https://x.com), then click the extension icon in the toolbar to open the settings panel.

### Userscript (optional)

Install [Tampermonkey](https://www.tampermonkey.net/) and add `userscript/x-clean-view.user.js`.

### Notes

- Only affects `https://x.com/*` and `https://twitter.com/*`.
- All settings are stored locally in `chrome.storage.local`; the extension does not collect or transmit any data.
- X occasionally updates its DOM structure. If a future redesign changes the sidebar or search box markup, update selectors in `content.css` / `content.js` accordingly.

## 简体中文

**X 极简视图** 会隐藏 X 右侧栏里的干扰模块——「X 上的直播」「有什么新鲜事 / 趋势」「推荐关注」「Premium 订阅」以及页脚链接——去掉整个右侧栏，并把搜索框移到主时间线顶部，做成一条细窄的顶部搜索栏。

### 功能

- **屏蔽右侧栏卡片**：直播、趋势、推荐关注、Premium 推广、页脚链接全部自动隐藏。
- **隐藏时间线推荐关注**：隐藏时间线里插入的「推荐关注 / Who to follow」模块，并同步压缩虚拟列表行偏移，不留大块空白。
- **顶部一条搜索框**：搜索框不再占用右侧整列，固定在主栏顶部，滚动页面时始终可用，输入时下拉建议列表与搜索条同宽展开。
- **极简单栏布局**：左侧导航 + 中间 680px 时间线居中，页面标题 / tabs 栏自动贴在搜索条下方；创作者工作室等标准页面保持 680px 宽度，Grok 页面保持原生布局不受影响。
- **按需隐藏左侧四个入口**：可开启隐藏左侧导航中的「探索 / 呼叫 / Grok / 订阅」。
- **浅色 / 深色主题**与**中文 / 英文界面**切换（在扩展弹窗中）。
- **我的 X 主页入口**：设置面板展示维护者 X 主页地址 `https://x.com/SunspotAlgo`，同时提供 GitHub 仓库与官网链接。
- **附带油猴脚本**：`userscript/x-clean-view.user.js` 可提供相同布局，无需安装扩展。

### 安装

1. 点击仓库页面的 **Code → Download ZIP**，下载并解压。
2. 在 Chrome 或兼容的 Chromium 浏览器中打开 `chrome://extensions/`。
3. 打开右上角的**开发者模式**，点击**加载已解压的扩展程序**。
4. 选择解压后包含 `manifest.json` 的文件夹。
5. 打开或刷新 [X](https://x.com)，点击浏览器工具栏中的扩展图标打开设置面板。

### 油猴脚本（备选）

安装 [Tampermonkey](https://www.tampermonkey.net/)，新建脚本并粘贴 `userscript/x-clean-view.user.js`。

### 使用前请留意

- 仅作用于 `https://x.com/*` 与 `https://twitter.com/*`。
- 所有设置仅保存在本地 `chrome.storage.local`，扩展不会收集或上传任何数据。
- X 偶尔会调整网页 DOM 结构；如果未来改版导致侧栏或搜索框位置变化，可相应更新 `content.css` / `content.js` 中的选择器。

## Credits & License / 致谢与许可

- Maintained by / 开源维护: [SunspotAlgo](https://github.com/SunspotAlgo) · [X](https://x.com/SunspotAlgo) · [Website / 官网](https://sunspotalgo.com/).
- Open-source structure and settings panel style are inspired by [SunspotAlgo/x-unfollowers](https://github.com/SunspotAlgo/x-unfollowers).
- [MIT License](LICENSE).
