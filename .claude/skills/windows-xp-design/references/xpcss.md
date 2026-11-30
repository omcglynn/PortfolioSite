# Using XP.css well

`xp.css` (npm, v0.2.6, `import "xp.css/dist/XP.css"`) is an extension of 98.css. It styles semantic HTML: `button`, `input`, `select`, `textarea`, `fieldset`/`legend`, `menu[role=tablist]` tabs, `ul.tree-view`, `progress`, scrollbars, and a `.window` / `.title-bar` / `.window-body` / `.status-bar` structure. It ships no JavaScript and no shell (no taskbar, Start menu, menus, desktop, Explorer, icons). It is excellent at controls and caption buttons and incomplete for everything else.

## What to take from it

- Push buttons, checkboxes, radios, selects, text fields, sliders, group boxes, tabs, progress bars, tree views: use as-is. They're accurate.
- Caption button SVGs (`.title-bar-controls button[aria-label=Minimize|Maximize|Restore|Help|Close]`, each with hover and active variants): pixel-exact, use them.
- Scrollbars: the WebKit styles are good. Firefox can't be styled beyond `scrollbar-color`.
- The window frame `box-shadow` (6 inset lines) for active windows.

## What it lacks (you must add)

- Inactive window state: no styles at all. Add frame, title bar, text and caption button changes (components.md §1).
- Maximized state: corners stay rounded unless you reset them.
- Menu bars, dropdown and context menus, Start menu, taskbar, tray, tooltips, balloons, desktop icons, Explorer chrome, task panes, list views (details), message box layout.
- The correct UI font. Its XP theme sets `--sans-serif: "Pixelated MS Sans Serif", Arial` (the Windows 98 font) and the title bar to `"Trebuchet MS"`. Override `--sans-serif` with the Tahoma stack, and also set `font-family` on `button, input, select, textarea, label`, which XP.css sets explicitly.

## Gotchas that cause jank

1. **Global element selectors hit your shell parts.** XP.css styles every `button` (gradient, 1px `#003c74` border, 3px radius, min sizes from 98.css, `:hover` orange inset, `:focus` blue inset, `:active` pressed). Any taskbar button, Start menu item, desktop icon or toolbar button built from `<button>` inherits all of it, and the `:not(:disabled):hover` / `:active` rules have higher specificity than a plain class, so overrides "randomly" fail on hover or press. Fixes, best first:
   - Build shell parts from non-button elements with `role="button"` and `tabindex="0"` (what winXP does), handling Enter/Space in JS.
   - Or reset with matching specificity: `.shell-btn, .shell-btn:not(:disabled):hover, .shell-btn:not(:disabled):active, .shell-btn:focus { all: unset; box-sizing: border-box; ... }`, then re-add your styles with equally specific selectors. Repeating the triple selector everywhere is a smell that you should switch to the first approach.
   - Or import XP.css into a cascade layer (`@import url("xp.css/dist/XP.css") layer(xp);`) so every un-layered rule of yours wins automatically. This is the cleanest option with a bundler that supports it (Vite does).
   - Note that `.title-bar-controls button` is supposed to keep XP.css's look, so don't reset those.
2. **`.window-body` has `margin: 8px`.** Fine for dialogs, wrong for apps with white content edges, toolbars or task panes. Set `margin: 0` on app bodies and add padding where a dialog needs it.
3. **`.window` padding and frame.** XP.css's XP theme gives `.window` `padding: 0 0 3px 0` and draws the frame with inset shadows, so content placed edge to edge covers the side frame lines. Give the body `margin: 0 3px` (or pad the window `0 3px 3px`) so the 3px blue frame stays visible on the sides.
4. **`fieldset` is white with a border.** On a face-colored dialog it should usually be transparent; on a white document it's fine.
5. **Title bar height and borders.** `.title-bar` has `height: 28px`, 1px colored borders, and an 8px/7px radius. When you replace the gradient for inactive state, also change the border colors, or inactive windows keep a dark-blue outline.
6. **`body` font-size 12px Arial** from the GUI base. Set `body { font: 11px Tahoma... }` yourself.
7. **h1-h4 are huge** (5rem, 2.5rem...) in the GUI base. Inside windows you rarely want headings at all; when you do (IE pages, Wordpad), size them explicitly.
8. **`pre` is styled as a black DOS box** with a "Perfect DOS VGA" font. Good for Command Prompt, surprising elsewhere.
9. **`a` is `#0000ff` with a dotted focus outline.** Correct for IE pages; task pane links should be `#215dc6`.
10. **Version and CDN.** Pin the version (`xp.css@0.2.6`). The package bundles icons as inline SVG data URIs, so no extra asset hosting is needed.

## Minimal setup

```ts
// main.tsx
import './styles/xp-layer.css';   // @import url("xp.css/dist/XP.css") layer(xp);
import './styles/xp-tokens.css';  // from this skill's assets/
import './styles/shell.css';      // your shell, un-layered, wins over XP.css
```
```css
:root { --sans-serif: Tahoma, 'XP Tahoma', Verdana, sans-serif; }
html, body, #root { height: 100%; margin: 0; overflow: hidden; }
body { font: 11px var(--xp-font-ui); color: #000; user-select: none; overscroll-behavior: none; }
button, input, select, textarea, label { font-family: var(--xp-font-ui); font-size: 11px; }
```
