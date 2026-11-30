# XP shell components

Markup and CSS recipes for each piece of the shell. They use plain HTML/CSS with the XP.css class names where XP.css has them (`.window`, `.title-bar`, `.title-bar-text`, `.title-bar-controls`, `.window-body`, `.status-bar`), so they work with or without XP.css. Values reference the variables in `assets/xp-tokens.css`. In React, the structure maps one-to-one onto components; keep state (active, maximized, open menu) in the window manager, not in CSS hover.

---

## 1. Window

```html
<section class="window xp-window is-active" role="dialog" aria-label="My Computer">
  <div class="title-bar">
    <img class="title-bar-icon" src="icons/my-computer-16.png" width="16" height="16" alt="">
    <div class="title-bar-text">My Computer</div>
    <div class="title-bar-controls">
      <button aria-label="Minimize"></button>
      <button aria-label="Maximize"></button>   <!-- "Restore" when maximized -->
      <button aria-label="Close"></button>
    </div>
  </div>
  <div class="window-body xp-window-body"> ...program UI... </div>
</section>
```

```css
.xp-window { display: flex; flex-direction: column; background: var(--xp-face);
  box-shadow: var(--xp-frame-active); border-radius: 8px 8px 0 0; padding: 0 3px 3px; }
.xp-window .title-bar { position: relative; display: flex; align-items: center; height: 29px;
  margin: 0 -3px; padding: 0 5px 0 6px; border-radius: 8px 8px 0 0; overflow: hidden;
  background: var(--xp-title-active); font: bold var(--xp-title-size) var(--xp-font-title);
  color: #fff; text-shadow: var(--xp-title-text-shadow); cursor: default; }
/* darker left/right ends of the title bar */
.xp-window .title-bar::before, .xp-window .title-bar::after { content: ""; position: absolute;
  top: 0; bottom: 0; width: 15px; pointer-events: none; }
.xp-window .title-bar::before { left: 0; background: linear-gradient(to right, var(--xp-title-edge), transparent); }
.xp-window .title-bar::after  { right: 0; background: linear-gradient(to left, var(--xp-title-edge), transparent); }
.title-bar-icon { width: 16px; height: 16px; margin-right: 4px; flex: none; position: relative; z-index: 1; }
.title-bar-text { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
  position: relative; z-index: 1; }
.title-bar-controls { display: flex; gap: 2px; position: relative; z-index: 1; }
.xp-window-body { flex: 1; min-height: 0; margin: 0; position: relative; overflow: hidden; }

/* inactive: every part changes, not just the title bar */
.xp-window.is-inactive { box-shadow: var(--xp-frame-inactive); }
.xp-window.is-inactive .title-bar { background: var(--xp-title-inactive); color: var(--xp-title-text-inactive); }
.xp-window.is-inactive .title-bar::before, .xp-window.is-inactive .title-bar::after { opacity: .35; }
.xp-window.is-inactive .title-bar-controls { opacity: .6; }

/* maximized: square corners, frame off-screen */
.xp-window.is-maximized { border-radius: 0; box-shadow: none; padding: 0; }
.xp-window.is-maximized .title-bar { border-radius: 0; margin: 0; }
```

Notes:
- If XP.css is loaded, its `.title-bar` already has a gradient and borders; the rules above override them. Check XP.css's own `border-top/left/right` on `.title-bar` too, because they keep the dark-blue border on inactive windows unless you reset them (`border-color: transparent` or the inactive blues).
- The window needs an *app-specific* body: a white document area, an Explorer layout, a dialog face. `.window-body` in XP.css has `margin: 8px`; reset it to 0 for anything that is not a plain dialog.
- Title text never wraps. Long titles ellipsize before the caption buttons.
- Dialog windows (message boxes, Properties) show only Close (and sometimes Help `?`), no icon or a small one, and are not resizable.
- Tool windows like Winamp draw their own chrome; winXP marks them `header.invisible` and removes the frame padding.

## 2. Desktop icons

```html
<div class="desktop-icon is-selected" role="button" tabindex="0" aria-label="My Computer">
  <img src="icons/my-computer-32.png" width="32" height="32" alt="">
  <span>My Computer</span>
</div>
```
```css
.desktop-icons { position: absolute; inset: 0 0 var(--xp-taskbar-h) 0; padding: 8px 4px;
  display: grid; grid-auto-flow: column; grid-template-rows: repeat(auto-fill, 72px);
  grid-auto-columns: 76px; align-content: start; }
.desktop-icon { display: flex; flex-direction: column; align-items: center; gap: 4px;
  width: 76px; padding-top: 2px; font: 11px var(--xp-font-ui); color: #fff; cursor: default; outline: none; }
.desktop-icon img { width: 32px; height: 32px; }
.desktop-icon span { max-width: 74px; padding: 0 2px 1px; text-align: center; line-height: 13px;
  text-shadow: 1px 1px 1px #000; overflow-wrap: anywhere;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.desktop-icon.is-selected span { background: var(--xp-selection); text-shadow: none; }
.desktop-icon.is-selected img { filter: drop-shadow(0 0 0 #316ac5) brightness(.75) sepia(1) hue-rotate(180deg) saturate(3); }
.desktop-icon:focus-visible span { outline: 1px dotted #fff; }
/* selection is only shown as "selected" while the desktop has focus; when a window is active,
   XP keeps the icon selected but with a dim caption: */
.desktop.is-unfocused .desktop-icon.is-selected span { background: transparent; outline: 1px dotted #fff; }
```
A more exact tint than the filter chain: render the icon twice with the second copy masked by the icon (`mask-image: url(icon)`) and filled `rgba(49,106,197,.5)`.

Marquee: on mousedown on empty desktop, draw an absolutely positioned box from the start point to the pointer with `border: 1px solid #316ac5; background: rgba(49,106,197,.3)` (winXP uses `1px dotted gray`), and select icons whose rects intersect it.

## 3. Taskbar

```html
<footer class="taskbar">
  <button class="start-button" aria-label="start" aria-expanded="false"></button>
  <div class="tasks">
    <div class="task is-active" role="button"><img src="icons/my-computer-16.png" alt=""><span>My Computer</span></div>
    <div class="task" role="button"><img src="icons/notepad-16.png" alt=""><span>resume.txt - Notepad</span></div>
  </div>
  <div class="tray">
    <img src="icons/volume-16.png" alt="Volume"><img src="icons/network-16.png" alt="Network">
    <time class="clock">6:29 PM</time>
  </div>
</footer>
```
```css
.taskbar { position: absolute; left: 0; right: 0; bottom: 0; height: var(--xp-taskbar-h);
  display: flex; background: var(--xp-taskbar); font: 11px var(--xp-font-ui); z-index: 1000; }
.start-button { all: unset; height: 30px; width: 99px; flex: none; margin-right: 10px; cursor: default;
  background: url(start-button.png) left center / auto 100% no-repeat; }
.start-button:hover { filter: brightness(1.05); }
.start-button:active, .start-button[aria-expanded="true"] { filter: brightness(.85); }
.tasks { flex: 1; min-width: 0; display: flex; gap: 2px; overflow: hidden; }
.task { position: relative; flex: 1; max-width: 160px; min-width: 0; height: 22px; margin-top: 4px;
  display: flex; align-items: center; gap: 4px; padding: 0 8px; border-radius: 2px; color: #fff;
  background: var(--xp-task); box-shadow: var(--xp-task-shadow); cursor: default; }
.task:hover { background: var(--xp-task-hover); }
.task.is-active { background: var(--xp-task-active); box-shadow: var(--xp-task-active-shadow); }
.task.is-active:hover { background: var(--xp-task-active-hover); }
.task img { width: 16px; height: 16px; flex: none; }
.task span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.tray { flex: none; display: flex; align-items: center; gap: 4px; padding: 0 10px; margin-left: 10px;
  background: var(--xp-tray); border-left: 1px solid var(--xp-tray-border);
  box-shadow: inset 1px 0 1px var(--xp-tray-glow); color: #fff; }
.tray img { width: 16px; height: 16px; }
.clock { margin: 0 5px; }
```
The Start button must be the real bitmap (winXP: `src/assets/windowsIcons/start.png`). CSS-drawn green pills with italic text never get the flag, the curve and the type right. When many windows are open, task buttons shrink equally; XP groups same-app buttons later, which you can skip.

## 4. Start menu

Structure (two columns between a header and a footer):
```html
<div class="start-menu" role="menu">
  <header class="sm-header"><img src="user.jpg" alt=""><span>Owen</span></header>
  <div class="sm-body">
    <div class="sm-orange"></div>
    <div class="sm-left">
      <div class="sm-item sm-pinned"><img src="ie-32.png"><div><b>Internet</b><small>Internet Explorer</small></div></div>
      <div class="sm-item sm-pinned"><img src="outlook-32.png"><div><b>E-mail</b><small>Outlook Express</small></div></div>
      <div class="sm-sep"></div>
      <div class="sm-item"><img src="...32.png"><span>Minesweeper</span></div>
      ...
      <div class="sm-spacer"></div>
      <div class="sm-sep"></div>
      <div class="sm-item sm-all"><span>All Programs</span><img src="all-programs-arrow.png"></div>
    </div>
    <div class="sm-right">
      <div class="sm-item sm-strong"><img src="my-documents-24.png"><span>My Documents</span></div>
      <div class="sm-item sm-strong has-sub"><img src="recent-24.png"><span>My Recent Documents</span></div>
      <div class="sm-item sm-strong"><img src="my-pictures-24.png"><span>My Pictures</span></div>
      <div class="sm-item sm-strong"><img src="my-music-24.png"><span>My Music</span></div>
      <div class="sm-item sm-strong"><img src="my-computer-24.png"><span>My Computer</span></div>
      <div class="sm-sep"></div>
      <div class="sm-item"><img src="control-panel-24.png"><span>Control Panel</span></div>
      ...
      <div class="sm-sep"></div>
      <div class="sm-item"><img src="help-24.png"><span>Help and Support</span></div>
      <div class="sm-item"><img src="search-24.png"><span>Search</span></div>
      <div class="sm-item"><img src="run-24.png"><span>Run...</span></div>
    </div>
  </div>
  <footer class="sm-footer">
    <div class="sm-foot-btn"><img src="logoff-22.png"><span>Log Off</span></div>
    <div class="sm-foot-btn"><img src="turnoff-22.png"><span>Turn Off Computer</span></div>
  </footer>
</div>
```
Key CSS:
```css
.start-menu { position: absolute; left: 0; bottom: var(--xp-taskbar-h); width: 380px; z-index: 1001;
  display: flex; flex-direction: column; background: var(--xp-start-bg);
  border-radius: 5px 5px 0 0; box-shadow: var(--xp-start-shadow); font: 11px var(--xp-font-ui); }
.sm-header { height: 54px; display: flex; align-items: center; gap: 6px; padding: 6px 5px 5px;
  background: var(--xp-start-header); border-radius: 5px 5px 0 0; color: #fff;
  font-size: 14px; font-weight: 700; text-shadow: 1px 1px rgba(0,0,0,.7); }
.sm-header img { width: 42px; height: 42px; border: 2px solid rgba(222,222,222,.8); border-radius: 3px; }
.sm-body { position: relative; display: flex; margin: 0 2px; border-top: 1px solid var(--xp-start-edge);
  box-shadow: 0 1px var(--xp-start-edge); }
.sm-orange { position: absolute; top: 0; left: 0; right: 0; height: 2px; background: var(--xp-start-orange); }
.sm-left { width: 190px; background: #fff; padding: 6px 5px 0; display: flex; flex-direction: column; }
.sm-right { width: 190px; background: var(--xp-start-right); color: var(--xp-start-right-text);
  border-left: 1px solid rgba(58,58,255,.37); padding: 6px 5px 5px; }
.sm-item { display: flex; align-items: center; gap: 3px; padding: 1px; margin-bottom: 4px; cursor: default; }
.sm-left .sm-item { height: 34px; } .sm-left .sm-item img { width: 30px; height: 30px; }
.sm-right .sm-item { height: 26px; } .sm-right .sm-item img { width: 22px; height: 22px; }
.sm-pinned b, .sm-strong span, .sm-all span { font-weight: 700; }
.sm-pinned small { display: block; color: rgba(0,0,0,.4); font-size: 11px; }
.sm-item:hover { background: var(--xp-start-hover); color: #fff; }
.sm-item:hover small { color: #fff; }
.sm-spacer { flex: 1; }
.sm-sep { height: 1px; margin: 3px 0; background: linear-gradient(to right, transparent, rgba(0,0,0,.1) 50%, transparent); }
.sm-right .sm-sep { background: linear-gradient(to right, transparent, #87b3e2b5 50%, transparent); }
.sm-all { height: 24px; justify-content: center; }
.sm-footer { height: 36px; display: flex; justify-content: flex-end; align-items: center;
  background: var(--xp-start-footer); color: #fff; }
.sm-foot-btn { display: flex; align-items: center; gap: 2px; padding: 3px; margin-right: 10px; cursor: default; }
.sm-foot-btn img { width: 22px; height: 22px; border-radius: 3px; }
.sm-foot-btn:hover { background: rgba(60,80,210,.5); }
```
- On a portfolio the left column's "pinned" pair can be the two most important things (for example "About Me / Owen McGlynn" and "Projects / My Projects") with grey subtitles, then the remaining programs. Keep the right column's XP folder names (My Documents, My Pictures, My Music, My Computer, Control Panel, Run...) because their familiarity is the point; map them to real content or a playful error.
- All Programs: hover (not click) opens a cascading menu to the right; nested folders cascade further. Hovering opens after a short delay (~300ms in XP) and the item stays highlighted while its submenu is open.
- Opening animation: XP's default was a quick slide/fade up (~150ms). Instant is also faithful. No bounce or scale.

## 5. Menu bar and dropdown menus

```html
<nav class="menubar" role="menubar">
  <div class="menubar-item is-open" role="menuitem">File
    <div class="menu" role="menu">
      <div class="menu-row"><span class="menu-check"></span><span>New</span><span class="menu-key">Ctrl+N</span><span></span></div>
      <div class="menu-row is-disabled"><span></span><span>Save</span><span class="menu-key">Ctrl+S</span><span></span></div>
      <div class="menu-sep"></div>
      <div class="menu-row has-sub"><span></span><span>Send To</span><span></span><span class="menu-arrow"></span></div>
      <div class="menu-row"><span></span><span>Close</span><span></span><span></span></div>
    </div>
  </div>
  <div class="menubar-item">Edit</div> <div class="menubar-item">View</div> ...
</nav>
```
```css
.menubar { display: flex; height: 21px; line-height: 21px; padding-left: 2px; font: 11px var(--xp-font-ui);
  background: var(--xp-toolbar); border-bottom: 1px solid #fff; }
.menubar-item { position: relative; padding: 0 7px; cursor: default; }
.menubar-item:hover, .menubar-item.is-open { background: var(--xp-selection); color: #fff; }
.menu { position: absolute; top: 100%; left: 0; z-index: 10; display: grid;
  grid-template-columns: 20px auto auto 15px; padding: 2px; background: #fff; color: #000;
  border: 1px solid var(--xp-border-menu); box-shadow: var(--xp-menu-shadow); line-height: 18px; }
.menu-row { display: contents; }
.menu-row > * { padding: 0 2px; white-space: nowrap; }
.menu-row > :nth-child(2) { padding-right: 16px; }
.menu-row:hover > * { background: var(--xp-selection); color: #fff; }
.menu-row.is-disabled > * { color: var(--xp-text-disabled); }
.menu-sep { grid-column: 1 / -1; height: 1px; margin: 3px 1px; background: var(--xp-border-menu); }
.menu-arrow::before { content: ""; display: inline-block; border: 4px solid transparent; border-right: 0;
  border-left-color: currentColor; }
```
Behavior: mousedown on a menubar item opens it; while one is open, hovering other menubar items switches menus (winXP implements exactly this); clicking an item or outside closes; Esc closes; Alt underlines access keys. Every app with a menu bar should have File / Edit / View / ... / Help with plausible items, and unimplemented items should do something believable (disabled, or an XP error box) rather than nothing.

## 6. Context menu

Same visuals as `.menu`, positioned at the pointer and clamped inside the viewport. Desktop context menu items in XP: **Arrange Icons By ▸**, Refresh, (sep), Paste (disabled), Paste Shortcut (disabled), (sep), New ▸, (sep), Properties. Icons: **Open** (bold default), Explore, Search..., (sep), Send To ▸, (sep), Cut, Copy, (sep), Create Shortcut, Delete, Rename, (sep), Properties. Prevent the browser menu with `contextmenu` + `preventDefault` only on the desktop and shell, not inside text fields.

## 7. Explorer window

Layout, top to bottom: menu bar row (with the Windows flag tile at the right) → Standard Buttons row (Back, Forward, Up | Search, Folders | Views) → Address bar → content split into task pane (left) and items (right) → status bar.

```html
<div class="explorer">
  <div class="ex-row ex-menus"><nav class="menubar">File Edit View Favorites Tools Help</nav><img class="ex-flag" src="windows-flag.png" alt=""></div>
  <div class="ex-row ex-buttons">
    <div class="tb-btn is-disabled"><img src="back-30.png"><span>Back</span><i class="tb-drop"></i></div>
    <div class="tb-btn is-disabled"><img src="forward-30.png"><i class="tb-drop"></i></div>
    <div class="tb-btn"><img src="up-22.png"></div>
    <div class="tb-sep"></div>
    <div class="tb-btn"><img src="search-22.png"><span>Search</span></div>
    <div class="tb-btn"><img src="folders-22.png"><span>Folders</span></div>
    <div class="tb-sep"></div>
    <div class="tb-btn"><img src="views-22.png"><i class="tb-drop"></i></div>
  </div>
  <div class="ex-row ex-address"><span class="ex-label">Address</span>
    <div class="ex-field"><img src="folder-16.png"><span>C:\Documents and Settings\Owen\My Projects</span><i class="ex-combo"></i></div>
    <div class="ex-go"><img src="go-green.png"><span>Go</span></div></div>
  <div class="ex-main">
    <aside class="taskpane">
      <section class="tp-group"><header>File and Folder Tasks<i class="tp-chevron"></i></header>
        <div class="tp-body"><a>Make a new folder</a><a>Publish this folder to the Web</a></div></section>
      <section class="tp-group"><header>Other Places</header>
        <div class="tp-body"><a><img src="my-documents-16.png">My Documents</a><a><img src="my-computer-16.png">My Computer</a></div></section>
      <section class="tp-group"><header>Details</header>
        <div class="tp-body"><b>My Projects</b><br>File Folder<br>Date Modified: Today, 6:29 PM</div></section>
    </aside>
    <div class="ex-items"> ...icons, tiles or details list... </div>
  </div>
  <div class="status-bar"><p class="status-bar-field">5 objects</p></div>
</div>
```
Values: menu row and toolbars use `--xp-toolbar`; toolbar buttons are borderless until hover (`border: 1px solid rgba(0,0,0,.1); border-radius: 3px; box-shadow: inset 0 -1px 1px rgba(0,0,0,.1)`), pressed `#dedede` with contents shifted 1px, disabled `filter: grayscale(1); opacity: .7`; separators `1px rgba(0,0,0,.2)`. Address field `1px solid var(--xp-border-field)` with grey "Address" label and green Go arrow. Task pane `--xp-pane` (180-210px, padding 12px); group header 25px, `--xp-pane-header`, radius 3px top, bold `--xp-pane-title`, round chevron at right; first "special" group uses `--xp-pane-header-special` with white title; group body `--xp-pane-body`, `1px solid #fff` without top, links `--xp-link-pane` (hover `--xp-link-pane-hover`, underline, hand cursor); 12-15px between groups. Right pane white; category headings bold with a `--xp-category-rule` underline. Things that sell it:
- Task pane groups depend on context: a folder gets "File and Folder Tasks / Other Places / Details"; My Computer gets "System Tasks / Other Places / Details"; My Pictures gets "Picture Tasks". Selecting an item updates Details (name, type, size, date).
- Item views: Tiles (48px icon, name, grey type/size lines) is XP's default for My Computer; Icons (32px) for folders; Thumbnails for pictures (96px framed squares); Details (list with column headers) for documents.
- Back/Forward/Up are greyed out when unavailable, and actually navigate when available. The address field updates with paths like `C:\Documents and Settings\Owen\My Documents`.
- Double-click opens items (folders navigate in the same window, documents open their program). Single click selects with the selection blue.

## 8. Message box / dialog

```html
<section class="window xp-window is-active dialog" style="width: 340px">
  <div class="title-bar"><div class="title-bar-text">Error</div>
    <div class="title-bar-controls"><button aria-label="Close"></button></div></div>
  <div class="window-body dialog-body">
    <div class="dialog-msg"><img src="error-32.png" width="32" height="32" alt=""><p>C:\WINDOWS\system32\portfolio.exe<br>Application not found.</p></div>
    <div class="dialog-buttons"><button autofocus>OK</button></div>
  </div>
</section>
```
```css
.dialog-body { margin: 0; padding: 12px 12px 12px; background: var(--xp-face); font: 11px var(--xp-font-ui); }
.dialog-msg { display: flex; gap: 14px; align-items: flex-start; } .dialog-msg p { margin: 2px 0 16px; line-height: 16px; }
.dialog-buttons { display: flex; justify-content: center; gap: 6px; }
```
Icons: error (red X), warning (yellow triangle), information (blue i), question (blue ?), all 32px. Play the matching sound (error/critical stop chord, exclamation, asterisk). The dialog is modal to its owner (owner window can't be focused while it's open), not resizable, centered on the owner or screen, and Enter activates the default button (with the blue focus inset).

## 9. Tabbed Properties dialog

`Title: "System Properties"`, ~410px wide, face background, XP.css tabs (`menu[role=tablist]` + `[role=tabpanel]`), each tab's panel containing group boxes, labels and a 48-64px image, then OK / Cancel / Apply buttons bottom-right with 6px gaps. Good for "About me" (General tab with photo and "Registered to:" block, Computer Name tab, Hardware tab listing skills as devices).

## 10. Tooltip and balloon

Tooltip: `#ffffe1`, 1px black border, 11px, offset ~16px below the pointer, shown after ~500ms hover, hides on mousedown. Set via a shared component, not the `title` attribute (the browser's native tooltip looks different per OS).

Balloon (pointing at a tray icon):
```html
<div class="balloon"><button class="balloon-x" aria-label="Close"></button>
  <div class="balloon-title"><img src="info-16.png" alt="">Welcome to Owen's PC</div>
  <p>Double-click an icon to open it.</p></div>
```
```css
.balloon { position: absolute; right: 8px; bottom: calc(var(--xp-taskbar-h) + 18px); padding: 6px 28px 10px 10px;
  background: var(--xp-tooltip); border: 1px solid #000; border-radius: 7px; font: 11px var(--xp-font-ui);
  filter: drop-shadow(2px 2px 1px rgba(0,0,0,.4)); white-space: nowrap; }
.balloon::before { content: ""; position: absolute; bottom: -19px; right: 14px;
  border-style: solid; border-width: 0 19px 19px 0; border-color: transparent #000 transparent transparent; }
.balloon::after { content: ""; position: absolute; bottom: -17px; right: 15px;
  border-style: solid; border-width: 0 18px 18px 0; border-color: transparent var(--xp-tooltip) transparent transparent; }
.balloon-title { display: flex; align-items: center; gap: 8px; font-weight: 700; }
.balloon p { margin: 5px 0 0; }
```

## 11. Log Off / Turn Off

Dialog: 300x190 at 30vh; header and footer `--xp-logoff-bar`, 42px, title "Log Off Windows" / "Turn off computer" 17px white with the flag at right; body `--xp-logoff-body`; 30-33px round icons (Stand By greyed, Turn Off red, Restart green; or Switch User, Log Off) with bold 11px white labels; Cancel bottom right. Render it in a portal over everything, block all pointer events to the desktop behind it, and animate the desktop to greyscale. Turn Off → "Turn Off" can lead to a black "It is now safe to turn off your computer" screen or a reboot sequence (boot screen → welcome screen → desktop), which is a good easter egg.

Other full-screen states: **BSOD** `--xp-bsod` background, white Lucida Console 14-16px, starting "A problem has been detected and Windows has been shut down to prevent damage to your computer."; **Boot** black, XP logo, three blue blocks marching in a small rounded track; **Welcome** blue (`#5a7edc` with `#00309c` bands), logo and "To begin, click your user name" left, user tiles (48px picture in a white rounded frame, 18px white name) right.

## 12. Controls

Use XP.css for buttons (75x23 min), checkboxes, radios, selects, text fields (`1px solid #7f9db9`), group boxes (`#d0d0bf` border, `#0046d5` legend), tabs, progress bars, sliders, scrollbars and tree views. Their values are accurate; the variables in `xp-tokens.css` mirror them for custom controls. Tooltips: `--xp-tooltip` background, 1px black border, 11px, after ~500ms hover (don't use the native `title` attribute).

## 13. Using XP.css (and its gotchas)

XP.css (npm `xp.css@0.2.6`) styles semantic HTML and the `.window/.title-bar/.window-body/.status-bar` structure, with pixel-exact caption button SVGs. It has no shell, menus, inactive state or maximized state. Gotchas behind most jank:
1. **Global `button` styles hit shell parts.** Taskbar buttons, Start items and desktop icons made from `<button>` inherit its gradient, border, min sizes and orange hover, and its `:not(:disabled):hover` rules outrank plain classes. Best fix: import it into a cascade layer (`@import url("xp.css/dist/XP.css") layer(xp);`) so your un-layered CSS always wins. Or build shell parts as `div role="button" tabindex="0"`. Leave `.title-bar-controls button` styled.
2. **Wrong font**: it sets `--sans-serif: "Pixelated MS Sans Serif"` (the Windows 98 font) and `body` to 12px Arial. Override both with the Tahoma stack at 11px, and set `font-family` on `button, input, select, textarea, label` too.
3. **`.window-body { margin: 8px }`**: reset to 0 for apps; keep only for plain dialogs.
4. **Frame coverage**: `.window` has `padding: 0 0 3px` and draws the frame with inset shadows, so edge-to-edge content hides the side frame. Pad the window `0 3px 3px`.
5. **No inactive styles**: when you add them, also change `.title-bar` border colors, or inactive windows keep a dark outline. Its caption buttons have `transition: background 100ms`; remove it.
6. `fieldset` is white (make it transparent on face-colored dialogs); h1-h4 are huge; `pre` is a black DOS box.
