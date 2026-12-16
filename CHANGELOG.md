# Changelog

## 1.2.1 — 2026-12-16

- Fixed large blank gaps left in X's virtualized timeline after hiding "Who to follow" rows: hidden rows are collapsed and subsequent `translateY` rows are shifted up with negative margins (reverted automatically when the toggle is turned off).

## 1.2.0 — 2026-12-16

- Fixed Grok page (`/i/grok`) layout breaking: all layout overrides now exclude pages containing `.grok-sidebar` and only target the sidebar that contains the search box.
- Kept the 680px main column width consistent on Creator Studio and other non-Grok pages.
- Added an opt-out toggle to hide "Who to follow" / 推荐关注 modules inside the timeline.
- Added an opt-in toggle to hide Explore / Calls / Grok / Premium entries in the left navigation.
- Updated the bundled Tampermonkey userscript.

## 1.1.0 — 2026-12-16

- Moved the search box from the right sidebar into a slim top search bar aligned with the main timeline.
- Switched to a centered single-column layout (left navigation + 680px timeline) after hiding the right sidebar.
- Added a settings popup with light/dark themes, Chinese/English switching, and a link to the author's X profile (`https://x.com/SunspotAlgo`).
- Added `homepage_url` and open-source project documentation (MIT License, bilingual README).
- Updated the bundled Tampermonkey userscript to match the new layout.

## 1.0.0 — 2026-12-16

- Initial release: hide right sidebar cards (Live, Trends, Who to follow, Premium, Footer) while keeping the search box.
- Added popup toggles for hiding sidebar cards, keeping search, and widening the timeline.
