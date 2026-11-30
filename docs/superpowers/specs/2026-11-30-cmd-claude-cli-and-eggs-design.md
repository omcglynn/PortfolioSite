# CMD, mini Claude CLI, and new easter eggs — design

Date: 2026-11-30 · Status: awaiting owen's approval

## Intent
Add more things to do and find on the XP desktop without the site becoming "too much".
owen's filter: **visitors won't dig**, so nothing should depend on being discovered by
accident. Every egg is either listed (CMD `help`) or pointed to (the quest checklist).

## Goals
- A CMD app that feels like real XP `cmd.exe` and drives the rest of the desktop.
- A `claude` command inside CMD that opens a tiny, scripted Claude Code-style CLI.
- Five small eggs, each tied into the "Explore My Computer" quest.

## Non-goals / anti-goals
- No real AI, no backend, no API key. The site stays static on GitHub Pages.
- No screensaver (owen ruled it out).
- No LimeWire app (dropped).
- Nothing pops up uninvited beyond one login screen and one balloon tip per visit.
- Nothing that gets between a recruiter and the resume/About window.

## Approach
One sensible way: build everything on the pieces the rebuild already has, namely
`src/generated/fileSystem.json` (the virtual disk), `launch(appId, args)` for opening
windows, the Zustand stores, and the quest checklist. A separate fake file system for
CMD or a real LLM behind the CLI were considered and dropped: the first would drift from
My Computer, the second needs a paid, abusable backend.

## CMD
- Classic black console window, `C:\Documents and Settings\Owen>` prompt, blinking caret,
  up/down history, `cls`, `exit` closes the window.
- **`help` lists every command**, formatted like real cmd (`NAME    description`),
  including `claude`. Nothing is hidden.
- File commands over the same virtual disk as My Computer: `dir`, `cd`, `tree`, `type`
  (prints text files; for PDFs/images it opens the matching viewer).
- `start <app>` opens real windows (`start minesweeper`, `start about`, `start ie`...).
- Flavor commands: `whoami` (short bio), `ver`, `ipconfig` (joke network),
  `ping owenmc.me` (four fake replies), `color 0a` etc. (changes console colors),
  `shutdown` (XP shutdown screen), `format c:` / `del system32` (existing BSOD).
- Unknown command: the real XP "is not recognized as an internal or external command" line.

## Mini Claude CLI (`claude`)
- Switches the CMD window into a Claude Code-style prompt; `/exit` returns to cmd.
- Fully scripted: intent matching on keywords (projects, resume, contact, skills,
  experience, about, hire, help...). Each reply shows a short "thinking" spinner, then
  one or two fake tool lines (e.g. `Read(projects/storme.md)`), then a canned answer,
  and where it fits actually opens the window (projects -> My Projects, resume -> PDF).
- Off-topic or unrecognized input gets a friendly "that's outside what I can do here"
  plus a list of things it can do. `/help` lists them too.
- Visual style is its own: no Anthropic logo or brand art; it reads as a homage.

## Easter eggs (all approved)
1. **Working tray.** Volume icon mutes/unmutes every site sound (remembered per visitor).
   One balloon tip per visit points at the quest ("New quest items available").
2. **Desktop right-click menu.** Arrange Icons By, Refresh, Properties. Properties opens
   Display Properties where the wallpaper can be switched to one of owen's photos
   (remembered per visitor).
3. **XP login screen.** Once per visit: owen's user tile, click to log in, startup sound.
   One click skips; never shown again in the same session.
4. **Minesweeper win.** Tada sound and a quest item ticked.
5. **Konami code.** BonziBuddy leaves the Recycle Bin and walks across the desktop.

## Quest checklist additions
Each new thing adds one item: open CMD, talk to the Claude CLI, change the wallpaper,
win Minesweeper, mute the PC, find BonziBuddy's walk (the item text hints at the Konami
code). Completing all still plays the tada.

## Left to the builder
Exact command output text, keyword lists and canned answers (pull facts from
`src/content/profile.ts` and `projects.ts`, never hard-code them twice), wallpaper photo
choices, mobile behavior (CMD needs an on-screen keyboard friendly input; login screen
skipped on mobile is fine).
