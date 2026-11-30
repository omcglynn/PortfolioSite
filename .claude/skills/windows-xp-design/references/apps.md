# What goes inside a window

The frame can be pixel-perfect and the illusion still collapses if the window's content looks like a modern web page: a hero photo, a 28px heading in a display font, centered paragraphs, rounded cards, pill tags, a carousel with "< Back  Next >" buttons. In XP every window is a *program* with that program's own chrome and conventions. Pick the program that fits the content, then lay the content out the way that program would.

## Contents
- The one exception: Internet Explorer
- Program archetypes (layout recipes)
- Mapping portfolio content to programs
- Writing in the XP voice
- Fake file system
- Assets

## The one exception: Internet Explorer

Modern-ish web content is allowed inside an IE 6 window, because there it *is* a web page. Even then, the page reads best styled like 2003-2006: 760px fixed-width layout, Verdana/Arial 11-13px, blue underlined links that turn purple when visited, simple table layouts, a GeoCities or early-blog feel. IE chrome: menu bar (File Edit View Favorites Tools Help) with the Windows flag tile, Standard Buttons (Back, Forward, Stop, Refresh, Home | Search, Favorites, History | Mail, Print), Address bar with the page icon, URL and "Go", and a status bar with "Done" and the Internet zone globe on the right. IE can show an external site in an `<iframe>`; many sites block framing (X-Frame-Options), so plan a fallback page, which can be a faithful IE error page ("The page cannot be displayed").

## Program archetypes

**Explorer folder** (My Computer, My Documents, My Projects, My Pictures, Recycle Bin): the Explorer layout from components.md. The right pane lists items as Tiles, Icons, Thumbnails or Details. Selecting updates the Details group in the task pane. Double click opens. This is the natural home for a list of projects or files.

**Notepad**: menu bar (File Edit Format View Help), white textarea with `1px solid #96abff` border (winXP), Lucida Console 13px, word wrap toggled from Format, optional status bar with "Ln 1, Col 1". Title "name.txt - Notepad". Plain text only, which is perfect for READMEs, contact info and changelogs. ASCII art welcome.

**Wordpad**: menu bar, toolbar row (New Open Save Print | Find | Cut Copy Paste | Undo | Date/Time), format bar (font name select "Arial", size "10", B I U, color, align, bullets), a ruler, then a white page area with document text in Arial/Times 10-12pt. Title "Resume - WordPad". Good for a resume or long-form "about".

**Windows Picture and Fax Viewer**: grey-white image area with the picture centered and scaled to fit, a bottom toolbar of small round buttons (Previous / Next image, Best Fit, Actual Size, Slide Show | Zoom in / out | Rotate | Delete, Print, Copy, Save, Edit, Help). Title "image.jpg - Windows Picture and Fax Viewer". Use this for screenshots and photos instead of a carousel.

**Properties dialog**: tabs (General, Details, ...), group boxes, label/value rows ("Type of file:", "Location:", "Size:", "Created:"), OK / Cancel / Apply. Great for project metadata (tech stack, dates, role, links) and the "about me" as System Properties ("Registered to: Owen McGlynn, UMass Amherst" under a big Windows-logo-like picture).

**Message box**: errors, confirmations and jokes. Short text, one icon, one to three buttons.

**Command Prompt**: black, `#c0c0c0` Lucida Console 13-14px, title "C:\WINDOWS\system32\cmd.exe", prompt `C:\Documents and Settings\Owen>`, blinking underscore cursor, a few commands (`help`, `dir`, `cd`, `type resume.txt`, `cls`, `exit`). Window chrome is a normal XP frame with a black body.

**Outlook Express "New Message"**: toolbar (Send, Cut, Copy, Paste, Undo, Check, Spelling, Attach, Priority, Sign, Encrypt, Offline), header grid (From, To, Cc, Subject) with XP text fields, a body area, a format bar. A good contact form (the Send button can open `mailto:` or post to a form service).

**Windows Media Player / Winamp**: skinned apps that draw their own chrome (no XP frame; winXP uses `header.invisible`). Winamp can be the real thing via the `webamp` package (winXP does this).

**Minesweeper, Solitaire, Pinball, Paint**: classic program chrome, often non-resizable (Minesweeper, Solitaire) or with a tool palette (Paint; winXP embeds jspaint in an iframe).

**Control Panel**: Category View with large task links on a white pane and a task pane at left. "Pick a category" with 32px category icons. Useful for settings like wallpaper, sounds, or a joke "Add or Remove Programs" listing skills.

**Help and Support Center**: blue gradient header, search box, topic links. Good for an FAQ or "how to use this site".

## Mapping portfolio content

| Content | Program | Notes |
|---|---|---|
| About me | System Properties dialog, or IE showing a 2004-style homepage, or Wordpad document | Photo as the "Registered to" picture; education and experience in group boxes or tabs |
| Projects list | Explorer folder "My Projects" in Tiles view | Each tile: 48px project icon, name, grey "Web Application" type line. Task pane: "Project Tasks" (View on GitHub, Open live site), Other Places, Details (selected project's stack, dates) |
| A single project | Properties dialog (General: description, tech; Screenshots tab), plus Picture and Fax Viewer for screenshots, plus Notepad for README | Or an IE window showing the live site |
| Resume | Wordpad or a PDF in an IE/Adobe Reader-style window | Offer File > Save As... that downloads the real PDF |
| Contact | Outlook Express New Message, or Notepad `contact.txt` | Never publish a phone number |
| Photos | My Pictures in Thumbnails view, opening Picture and Fax Viewer | Generate small thumbnails; don't load full photos in the grid |
| Skills | Device Manager tree, or Add or Remove Programs list | Each skill as an installed program with "Size" and "Used: frequently" |
| GitHub / LinkedIn | IE window (with fallback page) or desktop shortcut that opens a new browser tab | Shortcut icons get the little arrow overlay |
| Music taste | Winamp / WMP playlist | |
| Easter eggs | BSOD, Clippy-style assistant, Recycle Bin contents, Minesweeper high scores, Run dialog commands | |

## Writing in the XP voice

UI text should sound like Windows XP: sentence case labels, "Click here to...", "Are you sure you want to...", file paths with backslashes (`C:\Documents and Settings\Owen\My Documents`), sizes like "2.4 MB", dates like "11/30/2026 6:29 PM", status texts like "5 objects" or "Done". Avoid modern copy patterns ("Let's build something together 🚀", "Hey there 👋"). Personality is great, delivered through XP idioms: an error box that says "owen.exe has encountered a problem and needs to close. We are sorry for the inconvenience." beats a quirky banner.

## Fake file system

Model a small tree (`C:\`, `Documents and Settings\<User>\My Documents`, `My Pictures`, `My Music`, `Program Files`, `WINDOWS`) with typed nodes (folder, shortcut, txt, image, pdf, app). Every Explorer view, the address bar, Recent Documents, Run dialog and file-open icons read from it. Generating it from the real public assets at build time (a script that walks the folder) keeps it honest. Items without a handler should open an XP error box ("Windows cannot open this file") rather than nothing.

## Assets

- Icons: winXP ships many real XP icons as PNGs named by shell32 index (`src/assets/windowsIcons/676(32x32).png` = My Computer, `308` = My Documents, `307` = My Pictures, `550` = My Music, `300` = Control Panel, `318` = folder, `327` = Notepad, `896`/`ie.png` = IE, `887` = Outlook Express, `846` = Windows Media Player, `897` = error, `299` = Search, `743` = Run, `747` = Help, `546` = Log Off, `310` = Turn Off, `690` = volume, `394` = USB, `229` = security warning, `start.png` = Start button, `user.png` = user picture, `windows.png` = flag tile, `back.png`/`forward.png`/`up.png`/`go` = Explorer toolbar). Use the native size each icon was made for.
- Larger icon sets exist online as "Windows XP icon pack" PNGs at 16/24/32/48px. Pick one set and stay consistent.
- Use the owner's real photo as the Start menu and Welcome screen user picture on a portfolio. XP let users set their own picture, and it personalizes the shell; the stock chess/duck pictures are only for placeholders.
- When an icon doesn't exist at the size a slot needs (16px title icon from a 32px-only asset), prefer a different real XP icon that does exist at that size, or pre-resize the image once with a good downscaler (sharp, ImageMagick) into a separate file, rather than letting the browser scale it in CSS.
- Wallpaper: Bliss at a reasonable size (a 1920px JPEG around 300-500KB is plenty).
- Sounds: the XP .wav set (startup, logoff, error, chord, ding, notify, recycle, tada). Convert to small mp3/ogg.
- Fonts: an 8px Tahoma bitmap-style webfont (regular and bold).
- Note these are Microsoft's assets; fan recreations commonly use them, but they are not MIT just because a repo that includes them is.
