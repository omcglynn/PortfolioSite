# XP behavior

How the shell should *act*. Visitors notice behavior jank as fast as visual jank: a window that stays bright blue after you click away, a taskbar button that does nothing when clicked twice, a hand cursor over a menu.

## Contents
- Window manager model
- Focus and activation
- Taskbar interaction
- Opening, cascading, closing
- Drag and resize
- Maximize, minimize, restore
- Desktop: selection, marquee, context menu
- Start menu and menus
- Keyboard
- Cursors
- Animation and timing
- Sounds
- Text selection, scrolling, images
- Mobile and small screens

## Window manager model

Keep one store (Zustand, a reducer, etc.) with:
```ts
type Win = { id: string; appId: string; title: string; icon: string;
  x: number; y: number; w: number; h: number; z: number;
  minimized: boolean; maximized: boolean; resizable: boolean; args?: unknown };
type Shell = { windows: Win[]; nextZ: number;
  focus: 'window' | 'desktop' | 'icon';     // what has focus right now
  selectedIcons: string[]; startOpen: boolean; power: 'on' | 'logoff' | 'turnoff' };
```
The active window is the highest-z non-minimized window *only while* `focus === 'window'` (this is winXP's `getFocusedAppId`). Computing "active" purely from z-order is the common mistake: it leaves a window looking active after the user clicks the desktop.

Single-instance apps (My Computer, Minesweeper, About) focus the existing window when launched again; multi-instance apps (Notepad, IE, error boxes) open another. winXP stores this per app as `multiInstance`.

## Focus and activation

- Mousedown anywhere in a window (title bar, body, frame) brings it to the top and activates it. Use mousedown, not click, so activation happens before a drag starts.
- Mousedown on empty desktop, or on the taskbar background: `focus = 'desktop'`, every window goes inactive, selected icons clear.
- Mousedown on a desktop icon: `focus = 'icon'`, windows inactive, icon selected.
- Closing or minimizing the active window activates the next-highest window (or the desktop if none).
- A modal dialog (message box) owned by a window keeps the owner inactive; clicking the owner flashes the dialog's title bar and plays the default beep rather than focusing the owner.

## Taskbar interaction

- Each open window has one task button, in opening order (not z order).
- Click a task whose window is active → minimize it.
- Click a task whose window is inactive or minimized → restore and activate.
- The active window's button shows the pressed dark style. With focus on the desktop, no button is pressed.
- Right click on a task button: Restore / Move / Size / Minimize / Maximize / Close menu (optional but nice).
- Long titles ellipsize; buttons shrink evenly as more open.

## Opening, cascading, closing

- New windows cascade: each opens about 25-30px right and down from the previous default position, wrapping back to the top-left when it would go off screen. Use the app's default size, clamped to the viewport.
- Opening is instant. XP had no zoom/fade on open.
- Close removes the window and its task button immediately.
- An app can refuse or confirm close ("Do you want to save the changes to Untitled?") which is a fun Notepad detail.

## Drag and resize

- Drag only from the title bar, excluding the caption buttons. Double click on the title bar (not on the buttons) toggles maximize. winXP also closes the window on double click of the title icon, which matches XP.
- While dragging or resizing, put a transparent full-viewport shield over everything (winXP's `cover` div). Without it, an iframe in an IE window or a PDF viewer swallows `mousemove` and the window sticks.
- Clamp so the title bar can't be dragged above the screen top or entirely off the sides or below the taskbar (winXP boundary: top 1, left 1, right innerWidth-1, bottom innerHeight-31).
- Resize from all four edges and corners with an ~8-10px hit zone; minimum size around 200x120 (winXP `constraintSize: 200`). Fixed-size apps (Minesweeper, dialogs, Calculator) are not resizable and their Maximize button is disabled.
- Use `transform: translate()` for position to avoid layout thrash, but keep the values integers so 1px lines stay sharp.

## Maximize, minimize, restore

- Maximize fills the desktop area above the taskbar: the frame sits just off screen (x/y = -3, width + 6), corners square, Maximize swaps to Restore. Restore returns to the exact previous bounds.
- Dragging a maximized window is disabled.
- Minimize hides the window (keep it mounted so state such as a Minesweeper game or Winamp playback survives). XP animated a brief outline rectangle shrinking toward the task button (~200ms); it's optional, and skipping it is fine. Never fade or scale the actual window content.
- On window resize of the browser, keep maximized windows filling the screen and clamp others back into view.

## Desktop: selection, marquee, context menu

- Single click selects an icon; double click opens. Enter opens the selected icon. Arrow keys move selection.
- Ctrl+click toggles; marquee drag on empty desktop selects intersecting icons.
- Icons can be dragged to new positions (snap to the grid) — optional, but XP users will try it.
- Right click on empty desktop: XP desktop context menu (see components.md). Right click on an icon: icon menu with **Open** bold.
- Clicking empty desktop deselects icons and deactivates windows.

## Start menu and menus

- Start button toggles the menu on mousedown. While open the button shows pressed.
- Closes on: item click, outside mousedown, Esc, Start button again, Windows key (Meta).
- Hover moves the highlight immediately; cascading submenus open on hover after ~300-400ms and stay while the pointer travels toward them.
- Menu bar menus: mousedown opens; while open, hovering another top-level item switches; click outside or Esc closes; click an item runs it and closes.
- Disabled items highlight on hover but do nothing.

## Keyboard

Support at least: Enter to open the selected icon; Esc to close menus and dialogs; Tab moves focus between controls with XP's dotted focus rectangle (`outline: 1px dotted #000` inside buttons, offset -4px); Alt+F4 closes the active window if you can intercept it (browsers usually won't let you; Ctrl+W can't be overridden, so don't try). Do not show modern blue focus rings (`outline: 2px solid` or `box-shadow: 0 0 0 3px`).

## Cursors

| Where | Cursor |
|---|---|
| Everything in the chrome: title bars, buttons, menus, icons, tabs, taskbar, Start menu | `default` |
| Hyperlinks (IE content, task pane links, blue underlined text) | `pointer` |
| Text fields, Notepad, selectable document text | `text` |
| Window edges | `ns-resize`, `ew-resize`, `nwse-resize`, `nesw-resize` |
| Busy (app launching) | `progress` for ~0.5-1s when opening heavier apps is a nice touch |

Real XP cursor images (the white arrow with black outline, the hourglass) can be applied with `cursor: url(arrow.cur), default`. Browsers' default arrow on Windows is close; on macOS it's different, so custom cursors are worth it for fidelity.

## Animation and timing

XP chrome is instant: hover, press, focus and selection changes have no transition. Remove any `transition` on chrome elements. Exceptions that XP actually had:
- Start menu and menus: optional ~100-150ms slide/fade.
- Balloon tips: ~1s fade in/out.
- Tooltips: ~500ms delay before showing.
- Minimize/restore outline: ~200ms.
- Log Off: desktop fades to greyscale over a few seconds.
- Boot progress: three blue blocks sliding, looped.
No springy easing, no scale-on-hover, no skeleton shimmer.

## Sounds

XP sounds are part of the experience: Startup, Logoff, Shutdown, Critical Stop/chord (error boxes), Exclamation, Notify (balloons), Recycle (emptying the bin), Navigation start (IE click), Minimize/Restore (optional, XP's defaults were silent for these), Tada (achievement). Rules:
- Browsers block audio until a user gesture. Play startup on the first click (for example after a welcome or boot screen the visitor clicks through), not on load.
- Preload short sounds and reuse `Audio` objects; play from start on each trigger.
- Provide a way to mute (the tray volume icon is the perfect place: click → small volume slider popup with a Mute checkbox).

## Text selection, scrolling, images

- `user-select: none` on the whole shell; re-enable in text fields, Notepad, and document bodies (IE pages, Wordpad, PDF viewer).
- `-webkit-user-drag: none` / `draggable={false}` on chrome images, so icons don't ghost-drag.
- Scrolling happens inside windows (with XP scrollbars), never the page. The body is `overflow: hidden`, height 100%.
- Disable the browser's own pinch zoom/scroll bounce on the desktop (`overscroll-behavior: none`).

## Mobile and small screens

The illusion still matters on phones, but fixed 11px Tahoma on a 390px screen is hard to use. Options, in order of faithfulness:
1. Keep the desktop and taskbar exactly as-is, open every window maximized, and allow single tap to open icons (double tap is unreliable on touch). This is what winXP does (`maximized: window.innerWidth < 800`).
2. Render the desktop at a fixed logical size (e.g., 800x600 or 1024x768) and scale the whole thing to fit with `zoom` or a canvas-like transform, accepting a little blur. Good for a "real monitor" look.
Don't redesign the shell into a mobile app layout; it stops being XP.
