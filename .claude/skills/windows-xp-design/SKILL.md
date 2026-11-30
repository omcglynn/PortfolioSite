---
name: windows-xp-design
description: Build and audit UI that faithfully recreates the Windows XP (Luna blue) desktop, from window chrome, taskbar, Start menu, menus, dialogs and Explorer panes down to the pixel tokens, fonts, cursors, sounds and window-manager behavior. Use this whenever someone is building or polishing an XP-style site, desktop shell, retro OS portfolio, XP.css page, or any single XP-looking component (title bar, start button, taskbar, balloon tip, BSOD, Explorer window, IE window, Notepad, Minesweeper-style app), and whenever they say an XP or retro-Windows UI looks janky, off, cheap or "not quite right", even if they never say "skill" or "design system".
---

# Windows XP design language

The goal of an XP recreation is that a visitor forgets they are on a website for a minute. That illusion is fragile: people spent thousands of hours in this OS, so their eyes know the exact blue of an active title bar and the fact that buttons never showed a hand cursor. One webby detail (a smooth hover fade, a soft drop shadow, a pointer cursor, a heading in a modern font, a card with 12px radius, a window whose content looks like a landing page) is enough to break it. "Jank" in these projects is almost never one big bug; it is twenty small departures from the real thing. So this skill is about precision: use the real values, the real behaviors, and real XP program layouts, and verify by looking.

## Reference files (read what the task needs)

| File | Read it when |
|---|---|
| `references/tokens.md` | Any styling at all. Exact colors, gradients, sizes and fonts for every shell part. |
| `references/components.md` | Building or fixing a specific piece: window frame, caption buttons, taskbar, Start button, Start menu, tray, balloon, menu bar, dropdown menus, context menu, Explorer task pane, toolbar, address bar, status bar, dialogs, Log Off/Turn Off screen, desktop icons. |
| `references/behavior.md` | Anything interactive: focus, z-order, taskbar clicks, drag/resize, maximize, minimize, desktop selection, keyboard, cursors, sounds, mobile. |
| `references/apps.md` | Deciding what goes *inside* a window. How to turn portfolio content (about, projects, resume, contact, photos) into believable XP programs. |
| `references/xpcss.md` | The project uses (or should use) the `xp.css` package. What it covers, what it lacks, and the gotchas that cause most of the jank. |
| `assets/xp-tokens.css` | Drop-in CSS custom properties with every token from `tokens.md`. Copy it into the project instead of retyping values. |
| `scripts/xp_lint.py` | After writing CSS/JSX. Flags modern-web tells (pointer cursors, transitions, big radii, blurred shadows, emoji icons, non-XP fonts). |
| `scripts/screenshot.mjs` | To look at the result. Takes Playwright screenshots of a page, plus zoomed crops. |

The two reference projects this skill was distilled from are worth knowing by name: **XP.css** (github.com/botoxparty/xp.css, MIT, CSS for XP controls: buttons, inputs, tabs, group boxes, progress bars, scrollbars, title-bar controls as pixel-exact SVGs) and **winXP** (github.com/ShizukuIchi/winXP, MIT code, a React recreation of the whole shell: windows, taskbar, Start menu, Explorer, IE, Notepad, Minesweeper, Log Off). XP.css is the better source for *controls*; winXP is the better source for the *shell* and app layouts. Neither is complete, and both have small inaccuracies, which the reference files point out.

## The core rules

These are the departures that most often make an XP recreation feel fake. Each one has a reason; keep the reason in mind when a case is not covered.

1. **One UI font, at one size.** XP used Tahoma 8pt, which is 11px, for nearly everything: menus, buttons, labels, taskbar, icon captions, status bars, dialog text. Title bars use Trebuchet MS bold 13px. That is the whole type system. Body text in documents (Notepad, Wordpad, IE pages) can differ, because that is document content, not chrome. Tahoma is missing on macOS, Linux and phones, so bundle a Tahoma-metric webfont and put `Tahoma` first in the stack. Never let chrome fall back to the browser's default sans or to a modern face like Inter, Segoe UI Variable or system-ui; that alone changes the whole texture.

2. **Exact colors, not "XP-ish blue".** The Luna palette is specific (title bar gradient, `#ece9d8` dialog face, `#316ac5` selection, `#0831d9` frame). Pull values from `tokens.md` or `assets/xp-tokens.css`. Eyeballed blues read as off even when no one can say why.

3. **Every state exists.** XP chrome has active and inactive states (title bar, frame, caption buttons, taskbar button), plus hover, pressed and disabled for every control. A window that looks the same focused and unfocused is the most common giveaway. Clicking the desktop deactivates *all* windows.

4. **State changes are instant.** XP had no hover fades or easing. Remove `transition` from chrome. The few real animations (Start menu slide, balloon fade, menu fade, minimize outline) are short and specific, and listed in `behavior.md`.

5. **Cursors are the system arrow.** Buttons, menu items, icons, tabs and title bars use `cursor: default`. Only real hyperlinks (blue underlined text in IE pages or the Explorer task pane) get the hand. Text fields get the I-beam. Resize edges get resize arrows.

6. **Shadows are hard, borders are pixel lines.** XP depth is built from 1px inset highlight and shadow lines (`box-shadow: inset ...` with no blur) and a few small, offset drop shadows (menus: `2px 2px 2px` grey). No `0 10px 30px rgba(0,0,0,.2)` elevation, no `backdrop-filter`, no glass. Radii are small: 8px on window tops only, 3px on buttons, 0 elsewhere.

7. **Real icons, real images.** Use actual XP icons at their native sizes (16px in title bars, taskbar, menus and small lists; 32px on the desktop, in large icon views and the Start menu's left column; 48px in tile views), never scaled to odd sizes, never emoji, never icon fonts like Lucide or Font Awesome. Use the real Start button bitmap rather than a CSS-drawn imitation, because the curved green shape and italic "start" are very hard to fake convincingly.

8. **Content looks like an XP program, not a web page in a frame.** This is the biggest one for portfolios. A window containing a hero image, big headline and centered paragraphs reads as "website with a blue border". Make each window a believable program: an Explorer folder, an IE window (inside which web-style content *is* allowed, since it is a web page), Notepad, Wordpad, Picture and Fax Viewer, a Properties dialog, Outlook Express. See `apps.md`.

9. **Behaviors match muscle memory.** Single click selects, double click opens. Clicking the focused window's taskbar button minimizes it. Double clicking a title bar maximizes. Maximized windows fill the screen above the taskbar with square corners. Start menu closes on outside click and Esc. Text is not selectable outside documents and inputs. Right click on the desktop gives a context menu, not the browser's. Details in `behavior.md`.

10. **Pixel alignment.** Use integer pixel sizes and positions, `px` units (not rem/em/vw for chrome), and avoid `transform: scale` on chrome, which blurs the 1px lines. For bitmap icons set `image-rendering: pixelated` only when scaling by whole multiples, and otherwise don't scale them at all.

## Workflow

### When building something new
1. Identify every shell part and program involved, then read the matching sections of `components.md` and `apps.md`.
2. Bring in tokens: copy `assets/xp-tokens.css` into the project (or merge its variables into the existing token file) and use the variables.
3. If the project uses XP.css, read `xpcss.md` first; it explains which classes to lean on and which global selectors you have to neutralize for custom shell parts.
4. Build with real markup patterns from `components.md`. Keep chrome sizes in px.
5. Verify (below).

### When the user says it looks janky
Audit before changing anything, because jank has many small causes and fixing one at random wastes effort.
1. Screenshot the current state (`scripts/screenshot.mjs`), including crops of a title bar (active and inactive), the taskbar, the Start menu open, a menu open, and a window's content.
2. Run `python3 scripts/xp_lint.py <src dir>` for the mechanical tells.
3. Walk the audit checklist below against the screenshots and write down each departure with the token or behavior it should match.
4. Fix in order of visibility: fonts and colors, then active/inactive states, then content-as-programs, then behaviors, then fine pixel detail.
5. Re-screenshot and compare.

### Verify by looking
CSS that "should" work often doesn't, especially when XP.css's global selectors interfere. Always render and look at the result: run the dev server (or open the HTML file) and take screenshots at 1280x800 with deviceScaleFactor 1, then zoom crops of the chrome. Compare against the checklist. If a reference screenshot of real XP is available in the project, put them side by side.

## Audit checklist

Use this list when reviewing, and report findings against it.

**Type**: chrome text is Tahoma 11px (check computed style, not just the stack); title bars Trebuchet MS bold 13px with 1px dark text shadow; no rem/em font sizes in chrome; no bold where XP has regular (taskbar buttons, menu items, desktop captions are regular).

**Window frame**: active title bar uses the Luna gradient and 3px blue frame on sides and bottom; inactive uses the faded gradient, lighter frame and dimmed caption buttons; window top corners 8px radius, bottom corners square; maximized windows square, no outer frame visible, Restore glyph shown; 16px icon at the left of the title; long titles ellipsize.

**Caption buttons**: 21x21, 2px apart, white 1px rounded border, blue glossy minimize/maximize, red-orange close; hover brightens, pressed darkens; when the window can't resize, Maximize is disabled-looking, not missing.

**Taskbar**: 30px high, Luna blue gradient; real Start button image, pressed state while menu is open; task buttons ~160px max, 16px icon plus 11px label, inactive light blue with highlight, active dark inset; light-blue tray with 1px dark left border, 16px tray icons and 11px white clock (`h:mm AM`).

**Start menu**: user header with 48px framed picture and bold white name; orange gradient divider under the header; white left column with bold 32px pinned items, separators, and "All Programs" with green arrow at the bottom; light-blue right column with dark-blue labels (top group bold); footer bar with "Log Off" and "Turn Off Computer" icons; small hard drop shadow; opens above the Start button.

**Menus**: menu bar items 11px on `#ece9d8` (or the app's face), highlight `#316ac5` with white text, popup white with 1px `#aca899` border and a `2px 2px` grey shadow, separators as 1px etched lines, shortcut text right-aligned, submenu arrows, disabled items grey `#aca899`.

**Controls**: buttons from XP.css or the token values (min 75x23, 3px radius, orange hover inset, blue focus inset); text fields 1px `#7f9db9` border; group boxes with `#d0d0bf` border and blue `#0046d5` legend; tabs with orange top on the selected tab; green segmented progress bar; XP scrollbars.

**Content**: every window is a recognizable XP program or dialog; no landing-page layouts outside IE; no modern cards, pills, gradients-as-decoration, or big centered headings; images in viewer chrome; links only where XP would have links.

**Behavior**: single click selects, double click opens; desktop click deactivates windows; focused taskbar button click minimizes; title double click maximizes; drag uses a full-screen shield so iframes don't swallow the mouse; windows can't be dragged fully off screen; Start menu closes on outside click, Esc, and item click; no text selection in chrome; desktop right click opens an XP context menu; no hand cursors on chrome; no transitions on hover.

**Polish that sells it**: the Bliss-style wallpaper fills the screen with `cover`; desktop captions have the 1px black text shadow; selected desktop icons get a blue tint and blue caption background; a balloon tip from the tray; error dialogs play the XP chord; startup and logoff sounds (only after a user gesture, since browsers block autoplay).

## Reporting

When you finish an audit or a build, report as a short list: what now matches (with the token or behavior), what still departs and why (for example, a missing asset), and the screenshots you took. When you are guessing a value that is not in `tokens.md`, say so; an approximate blue presented as exact is how jank creeps back in.
