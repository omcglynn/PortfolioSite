# XP Luna tokens

Exact values for the Windows XP "Luna Blue" theme at 96 DPI. Sources: XP.css (`themes/XP/*.scss`) for controls and frame, winXP (`src/WinXP/**`) for shell gradients, and the XP shell style values for Explorer task panes. Where a value is an approximation rather than taken from one of those, it says so. The same values exist as CSS variables in `assets/xp-tokens.css`.

## Contents
- Type
- Core colors
- Window frame and title bar
- Caption buttons
- Taskbar, Start button, tray
- Start menu
- Menus (menu bar, popups, context menus)
- Explorer chrome and task pane
- Controls (buttons, fields, group boxes, tabs, progress, sliders, scrollbars)
- Tooltips and balloons
- Desktop
- Full-screen states (Log Off, BSOD, boot)
- Sizes cheat sheet

## Type

| Use | Value |
|---|---|
| UI chrome (menus, buttons, labels, taskbar, captions, status bars, dialogs) | `Tahoma, "XP Tahoma", Verdana, sans-serif` 11px, regular |
| Title bar text | `"Trebuchet MS", Tahoma, sans-serif` bold 13px, white, `text-shadow: 1px 1px #0f1089` (inactive: color `#d8e4f8`, no shadow change needed) |
| Start menu user name | Tahoma (or Trebuchet MS) bold 14px, white, `text-shadow: 1px 1px rgba(0,0,0,.7)` |
| Start menu left-column pinned items | Tahoma 11px bold; subtitle line 11px regular `rgba(0,0,0,.4)` |
| Explorer task pane group titles | Tahoma bold 11px |
| Large dialog headings (wizards, Log Off) | Trebuchet MS / Franklin Gothic Medium 17-18px white |
| Notepad | `"Lucida Console", monospace` 13px (XP default is Lucida Console 10pt) |
| Command Prompt / BSOD | `"Lucida Console", "Perfect DOS VGA 437", monospace` |
| IE page content | Whatever the page uses. Early-2000s pages: Verdana/Arial/Times 12-13px |

Tahoma is not installed on macOS, Linux, iOS or Android. Bundle a Tahoma-metric webfont (bitmap-style 8px Tahoma fonts exist as woff2) under a distinct family name, and list real `Tahoma` first so Windows users get the system face. XP.css sets `--sans-serif: "Pixelated MS Sans Serif"`, which is the Windows 98 font and slightly wrong for XP; override it.

Bitmap-style Tahoma webfonts (files like `fs-tahoma-8px` / `ms-tahoma-bold-8px`) are drawn for one pixel size, and their em box rarely matches real Tahoma, so at `font-size: 11px` they render visibly too small or too big, and regular and bold don't match each other. Fix it once in `@font-face` with `size-adjust` (for example `size-adjust: 145%` on the regular face; measure, don't copy) so that 11px text has Tahoma's 8px cap height and a 13px line, and set it separately for the bold face. Check it by rendering "Hxg" at 11px next to a screenshot of real Tahoma. Don't fix it by changing `font-size` across the CSS, because then the real Tahoma on Windows machines renders at the wrong size.

Font smoothing: XP rendered chrome with ClearType or no anti-aliasing. `-webkit-font-smoothing: antialiased` is fine; don't add letter-spacing to chrome (winXP adds `0.5px` to titles; real XP has none).

## Core colors

| Token | Value | Use |
|---|---|---|
| face | `#ece9d8` | Dialog and window face, menu bar, toolbars, status bars |
| face-light | `#f1efe2` | Lighter panels, list headers |
| white | `#ffffff` | Content areas, menus, Start menu left column |
| selection | `#316ac5` | Selected list item and menu highlight background, with white text |
| selection-inactive | `#ece9d8` with black text (or `#d4d0c8`) | Selected item in an unfocused list |
| text | `#000000` | Default text |
| text-disabled | `#aca899` | Disabled menu items and labels |
| text-grey | `#808080` | Etched/disabled shadows, secondary text |
| link | `#0000ff` (IE pages), `#215dc6` (Explorer task pane) | Hyperlinks |
| border-field | `#7f9db9` | Text fields, list views, tree views, combo boxes |
| border-group | `#d0d0bf` | Group box (fieldset) border |
| legend | `#0046d5` | Group box legend text |
| border-menu | `#aca899` | Popup menu border |
| separator-dark / light | `#aca899` / `#ffffff` | Etched 1px+1px separators |
| tooltip-bg | `#ffffe1` | Tooltips and balloon tips |
| desktop-bg | `#004e98` | Desktop color behind the wallpaper |

## Window frame and title bar

Active frame (XP.css, 3 inset lines per side):
```css
box-shadow: inset -1px -1px #00138c, inset 1px 1px #0831d9,
            inset -2px -2px #001ea0, inset 2px 2px #166aee,
            inset -3px -3px #003bda, inset 3px 3px #0855dd;
border-radius: 8px 8px 0 0;
padding: 0 0 3px 0;          /* XP.css; content sits inside the 3px frame */
background: #ece9d8;
```
Active title bar gradient. winXP's is the more faithful one (bright top highlight, dark bottom edge), with darker left and right ends added by overlays:
```css
background: linear-gradient(to bottom, #0058ee 0%, #3593ff 4%, #288eff 6%, #127dff 8%, #036ffc 10%,
  #0262ee 14%, #0057e5 20%, #0054e3 24%, #0055eb 56%, #005bf5 66%, #026afe 76%, #0062ef 86%,
  #0052d6 92%, #0040ab 94%, #003092 100%);
/* ::before at left and ::after at right, 15px wide: */
background: linear-gradient(to right, #1638e6 0%, transparent 100%);   /* mirror for the right edge */
```
XP.css's simpler gradient, if you keep its title bar: `linear-gradient(180deg, #0997ff 0%, #0053ee 8%, #0050ee 40%, #06f 88%, #06f 93%, #005bff 95%, #003dd7 96%, #003dd7 100%)`, with borders `#0831d9` top/left and `#001ea0` right.

Title bar geometry: height 28-30px including the top frame (XP.css: `height: 28px; padding: 3px 5px 3px 3px`), 16x16 icon 3px from the left edge, title text 3-4px after the icon, caption buttons 2-3px from the right edge, vertically centered.

Inactive (winXP values):
```css
/* title bar */
background: linear-gradient(to bottom, #7697e7 0%, #7e9ee3 3%, #94afe8 6%, #97b4e9 8%, #82a5e4 14%,
  #7c9fe2 17%, #7996de 25%, #7b99e1 56%, #82a9e9 81%, #80a5e7 89%, #7b96e1 94%, #7a93df 97%, #abbae3 100%);
/* edge overlays at 30-40% opacity */
color: #d8e4f8;
/* frame: winXP uses a flat #6582f5. A 3-line version in the same family (approximation): */
box-shadow: inset -1px -1px #5a6fcf, inset 1px 1px #7b97ea,
            inset -2px -2px #6a82dc, inset 2px 2px #94acf0,
            inset -3px -3px #7d97e6, inset 3px 3px #8ea6ee;
/* caption buttons */
opacity: 0.6;   /* winXP; real XP shows lighter, desaturated glyph tiles */
```

Maximized: no radius, frame pushed off screen (winXP offsets the window by -3px on x/y and adds 6px to width), so the title bar starts at the screen's top edge and content meets the screen edges.

## Caption buttons

Use XP.css's SVGs (`themes/XP/icon/{minimize,maximize,restore,close,help}{,-hover,-active}.svg`, 21x21, pixel-exact) whenever possible. Spacing: 2px between buttons. If you must draw them in CSS (winXP's approach):
- Tile: 21-22px square, `border: 1px solid #fff; border-radius: 3px`.
- Blue tile: `background: radial-gradient(circle at 90% 90%, #0054e9 0%, #2263d5 55%, #4479e4 70%, #a3bbec 90%, #fff 100%); box-shadow: inset 0 -1px 2px 1px #4646ff`.
- Close tile: `radial-gradient(circle at 90% 90%, #cc4600 0%, #dc6527 55%, #cd7546 70%, #ffccb2 90%, #fff 100%); box-shadow: inset 0 -1px 2px 1px #da4600`.
- Hover `filter: brightness(1.2)`, pressed `brightness(0.9)`. Disabled maximize: `opacity: .5`.
- Glyphs are white: minimize is an 8x3 bar near the bottom-left; maximize is a 12x12 box with a 3px top; restore is two overlapping 8x8 boxes with 2px tops; close is an X of two 2px strokes.

## Taskbar, Start button, tray

| Part | Value |
|---|---|
| Height | 30px |
| Bar | `linear-gradient(to bottom, #1f2f86 0, #3165c4 3%, #3682e5 6%, #4490e6 10%, #3883e5 12%, #2b71e0 15%, #2663da 18%, #235bd6 20%, #2258d5 23%, #2157d6 38%, #245ddb 54%, #2562df 86%, #245fdc 89%, #2158d4 92%, #1d4ec0 95%, #1941a5 98%)` |
| Start button | Bitmap, 30px tall (about 99x30): green pill with rounded right end, Windows flag, italic bold "start". winXP ships it as `src/assets/windowsIcons/start.png`. Hover `brightness(1.05)`, pressed/open `brightness(0.85)`. 10px gap after it. |
| Task button, inactive | `background: #3c81f3; box-shadow: inset -1px 0 rgba(0,0,0,.3), inset 1px 1px 1px rgba(255,255,255,.2); border-radius: 2px; height: 22px; margin-top: 2px; padding: 0 8px; max-width: 150-160px; color: #fff; 11px` |
| Task button hover | `#53a3ff` |
| Task button active (focused window) | `background: #1e52b7; box-shadow: inset 0 0 1px 1px rgba(0,0,0,.2), inset 1px 0 1px rgba(0,0,0,.7)`; hover `#3576f3` |
| Task button pressed | `#1e52b7` |
| Task icon | 16x16 (winXP uses 15px; 16 is native), label starts ~27px from the button's left, ellipsis |
| Tray | `linear-gradient(to bottom, #0c59b9 1%, #139ee9 6%, #18b5f2 10%, #139beb 14%, #1290e8 19%, #0d8dea 63%, #0d9ff1 81%, #0f9eed 88%, #119be9 91%, #1392e2 94%, #137ed7 97%, #095bc9 100%); border-left: 1px solid #1042af; box-shadow: inset 1px 0 1px #18bbff; padding: 0 10px` |
| Tray icons | 16x16, ~4px apart |
| Clock | Tahoma 11px white, no shadow, format `h:mm AM` (no leading zero, no seconds) |

## Start menu

| Part | Value |
|---|---|
| Container | `background: #4282d6; border-radius: 5px 5px 0 0; box-shadow: 2px 4px 2px rgba(0,0,0,.5)`; about 380px wide (two 190px columns) and roughly 450-480px tall, anchored at bottom: 30px, left: 0 |
| Header | ~54-64px tall; `linear-gradient(to bottom, #1868ce 0%, #0e60cb 12%, #0e60cb 20%, #1164cf 32%, #1667cf 33%, #1b6cd3 47%, #1e70d9 54%, #2476dc 60%, #297ae0 65%, #3482e3 77%, #3786e5 79%, #428ee9 90%, #4791eb 100%)`; a 3px white-ish highlight line at the top: `linear-gradient(to right, transparent 0, rgba(255,255,255,.3) 1%, rgba(255,255,255,.5) 2%, rgba(255,255,255,.5) 95%, rgba(255,255,255,.3) 98%, rgba(255,255,255,.2) 99%, transparent 100%)` |
| User picture | 42-48px square, `border: 2px solid rgba(222,222,222,.8); border-radius: 3px` |
| Orange divider | 2px tall, `linear-gradient(to right, transparent 0%, #da884a 50%, transparent 100%)`, sitting on the top edge of the two columns |
| Body edge | `border-top: 1px solid #385de7; box-shadow: 0 1px #385de7; margin: 0 2px` |
| Left column | `#fff`, padding 6px 5px 0; items 34px tall with 30-32px icons; first two items (Internet, E-mail style "pinned") bold with a grey subtitle; a separator; recent programs regular; flexible space; separator; "All Programs" bold with green arrow icon, 24px tall |
| Right column | `#cbe3ff` (real XP is close to `#d3e5fa`), `border-left: 1px solid rgba(58,58,255,.37)`, text `#00136b`, items 26px tall with 22-24px icons; first group (My Documents, My Recent Documents, My Pictures, My Music, My Computer) bold |
| Item hover | `background: #2f71cd` (or selection `#316ac5`), white text, subtitle turns white |
| Separators | left: 1px `linear-gradient(to right, transparent, rgba(0,0,0,.1) 50%, transparent)` with 3px clear above and below; right: same with `#87b3e2b5` |
| Submenu arrow | 3.5px CSS triangle `#00136b`, white on hover |
| Footer | 36px; `linear-gradient(to bottom, #4282d6 0%, #3b85e0 3%, #418ae3 5%, #418ae3 17%, #3c87e2 21%, #3786e4 26%, #3482e3 29%, #2e7ee1 39%, #2374df 49%, #2072db 57%, #196edb 62%, #176bd8 72%, #1468d5 75%, #1165d2 83%, #0f61cb 88%)`; right-aligned "Log Off" and "Turn Off Computer" each with a 22px icon, white 11px; hover `rgba(60,80,210,.5)` |
| All Programs / cascading submenus | white, `box-shadow: inset 0 0 0 1px #72ade9, 2px 3px 3px rgba(0,0,0,.5)`, 3px `#4081ff` stripe at left (`box-shadow: inset 3px 0 #4081ff` on items), items 25px tall with 16px icons, hover `#1b65cc`/`#316ac5` white text, black 4px arrow on the right |

## Menus (menu bar, popups, context menus)

| Part | Value |
|---|---|
| Menu bar | height 20-21px on the window face (`#ece9d8`, or `linear-gradient(to right, #edede5, #ede8cd)` in Explorer/IE), items padded 0 7px, 11px; bottom 1px white line |
| Menu bar item hover/open | `background: #316ac5; color: #fff` (winXP: `#1660e8`) |
| Popup | `background: #fff; border: 1px solid #aca899; padding: 2px; box-shadow: 2px 2px 1px rgb(100,100,100)` (winXP) |
| Popup row | 17-18px line height, grid of: 16-20px check/icon gutter, label, shortcut (right-aligned, 8px+ gap), 15px arrow column |
| Popup hover | `background: #316ac5; color: #fff` |
| Disabled item | `color: #aca899`, still highlights on hover in XP |
| Separator | 1px `#aca899` line with 3px vertical padding (etched with a white line is the classic look) |
| Check / radio marks | small black checkmark, 6px black dot |
| Context menu | same as popup; default (bold) item first, e.g. "**Open**" |

## Explorer chrome and task pane

Toolbars and bars (winXP's Explorer/IE):
- Menu bar row: 23-24px, background `linear-gradient(to right, #edede5 0%, #ede8cd 100%)`, Windows flag logo tile at the far right (`border-left: 1px solid #fff`).
- Standard buttons row: 36px; Back (30px icon + "Back" label + dropdown arrow), Forward, Up, separator (`1px rgba(0,0,0,.2)`), Search, Folders, separator, Views. Button hover: `border: 1px solid rgba(0,0,0,.1); border-radius: 3px; box-shadow: inset 0 -1px 1px rgba(0,0,0,.1)`; pressed: `#dedede` background with contents shifted 1px down-right. Disabled: `filter: grayscale(1); opacity: .7`.
- Address bar: 20-22px; grey "Address" label `rgba(0,0,0,.5)`; white field with `1px solid #7f9db9` (winXP uses `rgba(122,122,255,.6)`), 14-16px icon, dropdown button at the right; green "Go" arrow button with label.
- Content border: `1px solid rgba(0,0,0,.4)`, no top.

Task pane (left side of Explorer, Control Panel, My Pictures). Real XP shell values:
| Part | Value |
|---|---|
| Pane | width 180-210px, `background: linear-gradient(to bottom, #7ba2e7, #6375d6)`, padding 12px 12px |
| Group header | height 25px, `border-radius: 3px 3px 0 0`, `background: linear-gradient(to right, #fff 0%, #c6d3f7 100%)`, title `#215dc6` bold 11px, padding-left 12px; hover title `#428eff`; collapse chevron button at the right (round, 18px) |
| Special group header (e.g. "System Tasks", "Picture Tasks") | `background: linear-gradient(to right, #0055e5, #2663e0)` (approximation), white bold title |
| Group body | `background: #d6dff7; border: 1px solid #fff; border-top: 0`, padding 10px 12px; rows of 16px icon + link |
| Group links | `#215dc6` 11px, hover `#428eff` underline, hand cursor (these really are links) |
| "Details" group | name bold black, then plain black lines (type, size, date) |
| Group spacing | 12-15px |

winXP's version is close but bluer: pane `linear-gradient(to bottom, #748aff, #4057d3)`, header `linear-gradient(to right, rgb(240,240,255), rgb(168,188,255))`, title `#0c327d`, body `rgba(198,211,255,.87)`.

Right side content: white. Category headers ("Files Stored on This Computer", "Hard Disk Drives") are bold 11px with a 1px underline `linear-gradient(to right, #70bfff, #fff)` about 300px long. Tile view items: 48px icon + name (+ grey type line), ~200px wide cells. Icons view: 32px icon above a centered caption, ~75px cells. Details view: list header `#ebeadb` with bottom border `#d6d2c2`, 17px rows.

Status bar: 20-22px, face color, `box-shadow: inset 0 1px 2px #808080` (XP.css), fields separated by `1px solid rgba(208,206,191,.75)` and a white line.

## Controls

These are XP.css's values; prefer using XP.css classes over retyping.

| Control | Value |
|---|---|
| Push button | `min-width: 75px; min-height: 23px; border: 1px solid #003c74; border-radius: 3px; background: linear-gradient(180deg, #fff 0%, #ecebe5 86%, #d8d0c4 100%); font: 11px Tahoma; padding: 0 12px` |
| Button hover | `box-shadow: inset -1px 1px #fff0cf, inset 1px 2px #fdd889, inset -2px 2px #fbc761, inset 2px -2px #e5a01a` |
| Button pressed | `background: linear-gradient(180deg, #cdcac3 0%, #e3e3db 8%, #e5e5de 94%, #f2f2f1 100%)` |
| Button focus / default | `box-shadow: inset -1px 1px #cee7ff, inset 1px 2px #98b8ea, inset -2px 2px #bcd4f6, inset 1px -1px #89ade4, inset 2px -2px #89ade4`; plus a dotted focus rectangle inside on keyboard focus |
| Button disabled | text `#aca899`, border `#c9c7ba`, flat `#f5f4ea` |
| Text field | `border: 1px solid #7f9db9; height: 21-23px; padding: 3px 4px; background: #fff`; selection `#2267cb` (XP.css `--dialog-blue`) or `#316ac5` |
| Checkbox / radio | 13px; `border: 1px solid #1d5281`; `background: linear-gradient(135deg, #dcdcd7 0%, #fff 100%)`; hover inner `inset -2px -2px #f8b636, inset 2px 2px #fedf9c`; green checkmark (XP.css SVG) |
| Select / combo | `border: 1px solid #7f9db9`; XP.css dropdown arrow SVG (blue button) |
| Group box | `border: 1px solid #d0d0bf; border-radius: 4px; padding-top: 10px`; legend `#0046d5` (XP.css also sets the fieldset background to white; on a face-colored dialog use transparent) |
| Tabs | tab `linear-gradient(180deg, #fff 0%, #fafaf9 26%, #f0f0ea 95%, #ecebe5 100%)`, `border: 1px solid #91a7b4; border-radius: 3px 3px 0 0; padding: 0 12px 3px`; selected tab `#fcfcfe`, `border-top: 1px solid #e68b2c; box-shadow: inset 0 2px #ffc73c`; panel `#fcfcfe` with `border: 1px solid #919b9c` and a soft right/bottom shadow `1px 2px 2px rgba(208,206,191,.75)` |
| Progress bar | 14px track, `border: 1px solid #686868; border-radius: 4px`, green segments: `linear-gradient(to bottom, #acedad 0%, #7be47d 14%, #4cda50 28%, #2ed330 42%, #42d845 57%, #76e275 71%, #8fe791 85%, #fff 100%)` with 2px white gaps every 10px |
| Slider | 2px etched track, 11x21 thumb SVG from XP.css |
| Scrollbar | 17px; track pale blue-white SVG; thumb `#c8d6fb` with `border: 1px solid #fff; border-radius: 2px; box-shadow: inset -3px 0 #bad1fc, inset 1px 1px #b7caf5` and grip lines; arrow buttons as XP.css SVGs. Firefox can only get `scrollbar-color: #c8d6fb #f4f3ee`. |
| List view / tree view | white, `border: 1px solid #7f9db9`; tree dotted connector lines; +/- boxes 9px |

## Tooltips and balloons

- Tooltip: `background: #ffffe1; border: 1px solid #000; padding: 2px 4px; font: 11px Tahoma; box-shadow: 2px 2px 2px rgba(0,0,0,.25)` (approximation of the XP shadow); appears after ~500ms hover, no animation or a quick fade.
- Balloon tip (winXP): `background: #ffffe1; border: 1px solid #000; border-radius: 7px; padding: 6px 28px 10px 10px; filter: drop-shadow(2px 2px 1px rgba(0,0,0,.4))`, a triangular tail drawn with two border triangles pointing at the tray icon, bold title with a 14-16px icon, 11px body, small close X (hover: `#ffa90c` tile with white X). Fades in over ~1s, stays ~10-15s.

## Desktop

| Part | Value |
|---|---|
| Wallpaper | Bliss (green hill, blue sky), `background: #004e98 url(...) center / cover no-repeat` |
| Icon cell | ~75px wide, 32x32 icon, caption below with 3-5px gap; grid step about 75px horizontal and 70-75px vertical; first icon ~8-10px from the top-left (winXP uses a looser 40px margin and 30px gaps, which looks less like XP) |
| Caption | Tahoma 11px white, `text-shadow: 1px 1px 1px #000` (winXP `0 1px 1px black`), wraps up to 2 lines then ellipsis, padding 0 2px |
| Selected | caption `background: #316ac5` (winXP `#0b61ff`), no shadow; icon tinted blue (winXP: `opacity: .5` plus `filter: drop-shadow(0 0 blue)`; a blue overlay masked to the icon also works); dotted focus rectangle around the caption when focused |
| Selection marquee | `border: 1px dotted gray` (real XP: translucent `rgba(49,106,197,.3)` fill with `#316ac5` border) |

## Full-screen states

- **Log Off / Turn Off dialog** (winXP): 300x190 centered at 30vh; header and footer `#092178`, 42px; title "Log Off Windows" / "Turn off computer" 17px white with the Windows flag at the right; body `linear-gradient(to right, #3349e0 0%, #617ee6 47%, #617ee6 53%, #3349e0 100%)` with a 2px highlight line; 30-33px round icons (Stand By greyed, Turn Off red, Restart green; Switch User, Log Off) with bold 11px white labels; Cancel button bottom right. While it's open the desktop behind animates to `filter: brightness(.6) grayscale(1)` over ~5s.
- **BSOD**: `background: #0000aa; color: #fff; font: 14-16px "Lucida Console", monospace`; plain text starting "A problem has been detected and Windows has been shut down to prevent damage to your computer."; any key or click to "restart".
- **Boot**: black screen, Windows XP logo centered, a small rounded progress track with three blue blocks marching left to right; "Copyright (c) Microsoft Corporation" bottom left, "Microsoft" bottom right.
- **Welcome / login**: `#5a7edc`-ish blue with darker top/bottom bands (`#00309c`) and a white-to-transparent horizontal rule; left half shows the Windows logo and "To begin, click your user name", right half lists user tiles (48px picture in a rounded white frame, name in 18px white).

## Sizes cheat sheet

| Thing | Size |
|---|---|
| Taskbar | 30px |
| Title bar | 28-30px |
| Caption button | 21x21 |
| Window frame | 3-4px sides and bottom |
| Menu bar | 20-21px |
| Menu row | 17-18px (popup), 25px (Start submenus) |
| Push button | 75x23 min |
| Text field | 21-23px tall |
| Status bar | 20-22px |
| Icons | 16 (small), 24 (Start menu right column), 32 (desktop/large), 48 (tiles) |
| Window top radius | 8px |
| Button radius | 3px |
