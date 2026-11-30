---
name: windows-xp-design
description: Build and audit UI that faithfully recreates the Windows XP (Luna blue) desktop, from window chrome, taskbar, Start menu, menus, dialogs and Explorer panes down to the pixel tokens, fonts, cursors, sounds and window-manager behavior. Use this whenever someone is building or polishing an XP-style site, desktop shell, retro OS portfolio, XP.css page, or any single XP-looking component (title bar, start button, taskbar, balloon tip, BSOD, Explorer window, IE window, Notepad, Minesweeper-style app), and whenever they say an XP or retro-Windows UI looks janky, off, cheap or "not quite right", even if they never say "skill" or "design system".
---

# Windows XP design language

An XP recreation works when visitors forget they're on a website. People know this OS by heart, so one webby detail (a hover fade, a soft shadow, a hand cursor, a modern font, a window that looks like a landing page) breaks it. Jank is rarely one bug; it's many small departures. Use the real values and behaviors, and verify by looking.

## Files

| File | Use |
|---|---|
| `assets/xp-tokens.css` | Every color, gradient and size as CSS variables. Copy it into the project; don't retype values. |
| `references/components.md` | Markup + CSS for window, taskbar, Start menu, menus, Explorer, dialogs, balloon, desktop icons, Log Off; plus XP.css gotchas. |
| `references/behavior.md` | Focus, taskbar clicks, drag/resize, maximize, menus, cursors, animation, sounds, mobile. |
| `references/apps.md` | What goes inside windows: turning portfolio content into real XP programs. |
| `scripts/xp_lint.py <src>` | Flags modern-web tells (pointer cursors, transitions, big radii, soft shadows, emoji, modern fonts). |
| `scripts/screenshot.mjs <url> <outdir>` | Playwright screenshot plus zoomed crops of title bars, taskbar, Start menu. |

Sources: XP.css (github.com/botoxparty/xp.css) for controls and caption buttons; winXP (github.com/ShizukuIchi/winXP) for the shell and app layouts.

## Rules

1. **Type**: Tahoma 11px for all chrome; title bars Trebuchet MS bold 13px with a 1px dark text shadow. Bundle a Tahoma webfont for non-Windows visitors and size it with `size-adjust` in `@font-face` (bitmap 8px Tahoma fonts render at the wrong size otherwise). px units only in chrome.
2. **Exact colors** from `xp-tokens.css` (`#ece9d8` face, `#316ac5` selection, the Luna gradients). Eyeballed blues read as off.
3. **Every state**: active and inactive windows differ in frame, title bar, text and caption buttons; clicking the desktop deactivates all windows. Controls have hover, pressed, disabled.
4. **Instant**: no `transition` on chrome. Only menus, balloons, tooltips and Log Off fade have timing.
5. **Default cursor** everywhere except real hyperlinks (IE pages, task pane links).
6. **Hard edges**: 1px inset highlight/shadow lines, small offset shadows, radius 8px on window tops and 3px on buttons only. No blur, glass or elevation shadows.
7. **Real icons** at native sizes (16/24/32/48px), the real Start button bitmap, never emoji or icon fonts.
8. **Windows are programs**: Explorer, Notepad, WordPad, Picture Viewer, Properties dialog, Outlook Express, IE. Web-style content only inside IE. See `apps.md`.
9. **Muscle-memory behavior**: single click selects, double click opens; focused task button click minimizes; title double click maximizes; Start menu closes on outside click and Esc; right click gives XP menus. See `behavior.md`.
10. **Pixel-crisp**: integer positions, no `transform: scale` on chrome.

## Workflow

- **Building**: copy `xp-tokens.css`, read the matching sections of `components.md` (and its XP.css section if the project uses XP.css), build, then verify.
- **"It looks janky"**: screenshot first, run the lint script, list each departure against the rules above with the token or behavior it should match, then fix in order: fonts and colors, active/inactive states, window content, behavior, pixel detail.
- **Verify**: render it and look. Screenshot at 1280x800, zoom into title bars (active and inactive), taskbar, an open Start menu and an open menu. Check computed fonts.

When reporting, say what now matches, what still departs and why, and flag any value you guessed rather than took from the tokens.
