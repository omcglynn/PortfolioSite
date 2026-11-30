#!/usr/bin/env python3
"""Flag modern-web tells in an XP-style UI codebase.

Usage: python3 xp_lint.py <path> [<path> ...] [--all]

Scans .css/.scss/.less/.html/.jsx/.tsx/.js/.ts/.vue/.svelte files and prints
findings as  file:line  [rule]  message. Heuristic: every finding is a prompt to
look, not proof of a bug. By default skips files under node_modules, dist, build.
--all also reports low-severity "info" findings.

Exit code is 0 always (it's an audit aid, not a gate).
"""
import os
import re
import sys

EXTS = {'.css', '.scss', '.less', '.html', '.jsx', '.tsx', '.js', '.ts', '.vue', '.svelte'}
VENDORED = {'xp.css', '98.css', 'gui.css', 'xp-tokens.css'}  # vendored files, not yours to fix
SKIP_DIRS = {'node_modules', 'dist', 'build', '.git', '.next', 'coverage', '.vite'}

EMOJI = re.compile('[\U0001F300-\U0001FAFF\U00002600-\U000027BF\U0001F000-\U0001F2FF]')

RULES = [
    # (id, severity, regex, message)
    ('pointer-cursor', 'warn', re.compile(r'cursor\s*:\s*pointer|cursor-pointer'),
     'XP chrome uses the default arrow. Only real hyperlinks get the hand cursor.'),
    ('transition', 'warn', re.compile(r'\btransition\s*:|\btransition-(?:all|colors|opacity|transform)\b'),
     'XP state changes are instant. Remove transitions from chrome (menus/balloons excepted).'),
    ('soft-shadow', 'warn', re.compile(r'box-shadow\s*:[^;]*\b\d+px\s+\d+px\s+(?:[89]|[1-9]\d)px'),
     'Large blurred drop shadow is a modern elevation style. XP uses hard 1-3px shadows.'),
    ('backdrop', 'warn', re.compile(r'backdrop-filter|filter\s*:\s*blur'),
     'Blur/glass effects did not exist in XP (that is Vista/7 Aero).'),
    ('big-radius', 'warn', re.compile(r'border-(?:top-|bottom-)?(?:left-|right-)?radius\s*:\s*(?:1[2-9]|[2-9]\d|\d{3})px|border-radius\s*:\s*(?:50%|9999px)|\brounded-(?:lg|xl|2xl|3xl|full)\b'),
     'Large radii/pills read as modern. XP: 8px on window tops, 3px on buttons, 0 elsewhere (round radio buttons excepted).'),
    ('rem-font', 'info', re.compile(r'font-size\s*:\s*[\d.]+(?:rem|em|vw|vh)\b'),
     'Chrome text should be fixed px (11px Tahoma, 13px title). rem/em sizes drift.'),
    ('big-font', 'info', re.compile(r'font-size\s*:\s*(?:1[6-9]|[2-9]\d)px'),
     'Large text is rare in XP chrome. Fine inside IE pages or documents; check it is not chrome.'),
    ('modern-font', 'warn', re.compile(r'font-family\s*:[^;]*\b(?:Inter|Roboto|Poppins|Montserrat|Open Sans|Lato|Nunito|system-ui|-apple-system|BlinkMacSystemFont|SF Pro|Segoe UI Variable|Helvetica Neue)\b', re.I),
     'Modern font in the stack. XP chrome is Tahoma 11px; titles Trebuchet MS bold 13px.'),
    ('focus-ring', 'warn', re.compile(r'outline\s*:\s*[2-9]px\s+solid|box-shadow\s*:\s*0\s+0\s+0\s+[2-9]px|\bring-\d\b'),
     'Modern focus ring. XP uses a 1px dotted focus rectangle.'),
    ('icon-font', 'warn', re.compile(r'lucide|react-icons|font-?awesome|heroicons|material-icons|material-symbols|@phosphor', re.I),
     'Icon font/library. XP used bitmap icons at 16/24/32/48px.'),
    ('scale-hover', 'warn', re.compile(r':hover[^{]*\{[^}]*transform\s*:\s*scale|hover:scale-'),
     'Scale-on-hover is a modern micro-interaction. XP hover only changes color/border.'),
    ('gradient-text', 'warn', re.compile(r'background-clip\s*:\s*text|bg-clip-text'),
     'Gradient text is a modern style.'),
    ('tailwind-gray', 'info', re.compile(r'\b(?:bg|text|border)-(?:slate|gray|zinc|neutral|stone)-\d{2,3}\b'),
     'Tailwind neutral palette. XP greys are warm: #ece9d8, #aca899, #d0d0bf, #808080.'),
    ('xp98-font', 'info', re.compile(r'Pixelated MS Sans Serif'),
     'That is the Windows 98 font (XP.css default). XP used Tahoma.'),
]

def scan_file(path, show_info):
    findings = []
    try:
        with open(path, encoding='utf-8', errors='replace') as f:
            lines = f.readlines()
    except OSError:
        return findings
    is_markup = os.path.splitext(path)[1] in {'.html', '.jsx', '.tsx', '.vue', '.svelte'}
    for i, line in enumerate(lines, 1):
        for rid, sev, rx, msg in RULES:
            if sev == 'info' and not show_info:
                continue
            if rx.search(line):
                if rid == 'pointer-cursor' and re.search(r'\ba\b|link|href|anchor', line, re.I):
                    continue
                if rid == 'transition' and re.search(r'transition\s*:\s*(none|0s?)\b', line):
                    continue
                findings.append((path, i, rid, sev, msg, line.strip()[:120]))
        if is_markup and EMOJI.search(line):
            findings.append((path, i, 'emoji-icon', 'warn',
                             'Emoji in markup. If used as an icon or decoration, replace with an XP bitmap icon.',
                             line.strip()[:120]))
    return findings

def walk(paths):
    for p in paths:
        if os.path.isfile(p):
            yield p
            continue
        for root, dirs, files in os.walk(p):
            dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
            for name in files:
                if os.path.splitext(name)[1] in EXTS and name.lower() not in VENDORED:
                    yield os.path.join(root, name)

def main(argv):
    show_info = '--all' in argv
    paths = [a for a in argv if not a.startswith('--')] or ['.']
    total = {}
    for path in walk(paths):
        for (p, ln, rid, sev, msg, src) in scan_file(path, show_info):
            total[rid] = total.get(rid, 0) + 1
            print(f'{p}:{ln}  [{rid}/{sev}]  {msg}\n    {src}')
    if total:
        print('\nSummary: ' + ', '.join(f'{k}={v}' for k, v in sorted(total.items())))
    else:
        print('No modern-web tells found.' + ('' if show_info else ' (run with --all for info-level checks)'))
    return 0

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
