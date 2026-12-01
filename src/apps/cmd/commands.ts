import { profile } from '../../content/profile';
import { launch, openFile, runShortcut } from '../../lib/launch';
import { TEXT_EXTS } from '../../lib/fileSystem';
import { nodeAt, resolvePath, formatPath, HOME, type VDir, type VFile, type VNode } from './vfs';
import { findProgram, runnables } from './programs';

export interface Seg {
  t: string;
  /** Class for this run of text. */
  c?: string;
  /** Class for the whole line, read from the line's first segment. */
  line?: string;
}
export type Line = Seg[];

export interface Ctx {
  cwd: string[];
  setCwd: (p: string[]) => void;
  out: (...lines: (string | Line)[]) => void;
  clear: () => void;
  exit: () => void;
  setColor: (bg: number, fg: number) => void;
  setTitle: (t: string) => void;
  /** Ask a (Y/N) question; the next line typed answers it. */
  confirm: (question: string, yes: () => void, no?: () => void) => void;
  enterKlaus: () => void;
  shutdown: () => Promise<void>;
  sleep: (ms: number) => Promise<void>;
}

interface Command {
  help: string;
  usage?: string[];
  run: (args: string[], rest: string, ctx: Ctx) => void | Promise<void>;
}

export const VERSION = 'Microsoft Windows XP [Version 5.1.2600]';
const SERIAL = '0A1B-2C3D';
const notFound = (ctx: Ctx) => ctx.out('The system cannot find the path specified.');

function bsod() {
  // Next tick: the BSOD closes on any keydown, and the Enter that confirmed this is still bubbling.
  // Same path as My Network Places, so the "Trigger the BSOD" quest item ticks too.
  setTimeout(() => runShortcut({ label: 'BSOD', icon: '', action: 'bsod' }), 0);
}

// ---------- dir / tree helpers ----------

const pad = (s: string | number, n: number) => String(s).padStart(n);
const commas = (n: number) => n.toLocaleString('en-US');
const STAMP_DIR = '11/30/2026  07:09 PM';
const stampFor = (name: string) => {
  // Every file gets its own plausible, stable date in 2025-26.
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const m = 1 + (h % 12);
  const d = 1 + ((h >>> 4) % 28);
  const hr = 1 + ((h >>> 9) % 12);
  const min = (h >>> 13) % 60;
  const yr = m > 10 ? 2025 : 2026;
  const two = (n: number) => String(n).padStart(2, '0');
  return `${two(m)}/${two(d)}/${yr}  ${two(hr)}:${two(min)} ${(h >>> 19) % 2 ? 'PM' : 'AM'}`;
};

function dirListing(path: string[], folder: VDir, ctx: Ctx) {
  ctx.out(' Volume in drive C has no label.', ` Volume Serial Number is ${SERIAL}`, '', ` Directory of ${formatPath(path)}`, '');
  const rows: string[] = [];
  if (path.length) rows.push(`${STAMP_DIR}    <DIR>          .`, `${STAMP_DIR}    <DIR>          ..`);
  let files = 0;
  let bytes = 0;
  let dirs = path.length ? 2 : 0;
  for (const c of folder.children) {
    if (c.type === 'dir') {
      dirs++;
      rows.push(`${STAMP_DIR}    <DIR>          ${c.name}`);
    } else {
      files++;
      bytes += c.size;
      rows.push(`${stampFor(c.name)}    ${pad(commas(c.size), 14)} ${c.name}`);
    }
  }
  ctx.out(...rows);
  ctx.out(`${pad(files, 16)} File(s) ${pad(commas(bytes), 14)} bytes`, `${pad(dirs, 16)} Dir(s)  13,370,420,069 bytes free`);
}

function treeLines(folder: VDir, withFiles: boolean, prefix = ''): string[] {
  const out: string[] = [];
  const dirs = folder.children.filter((c): c is VDir => c.type === 'dir');
  if (withFiles) {
    const files = folder.children.filter((c): c is VFile => c.type === 'file');
    const bar = dirs.length ? '│   ' : '    ';
    for (const f of files) out.push(prefix + bar + f.name);
    if (files.length) out.push(prefix + bar.trimEnd());
  }
  dirs.forEach((d, i) => {
    const last = i === dirs.length - 1;
    out.push(prefix + (last ? '└───' : '├───') + d.name);
    out.push(...treeLines(d, withFiles, prefix + (last ? '    ' : '│   ')));
  });
  return out;
}

/** Strip /switches and surrounding quotes; XP's cd/type accept names with spaces unquoted. */
const target = (rest: string) =>
  rest
    .replace(/(^|\s)\/[a-z?]+/gi, ' ')
    .trim()
    .replace(/^"|"$/g, '');

function lookup(ctx: Ctx, name: string): { path: string[]; node?: VNode } | undefined {
  const path = resolvePath(ctx.cwd, name);
  if (!path) return undefined;
  return { path, node: nodeAt(path) };
}

function openNode(node: VFile, path: string[], ctx: Ctx): boolean {
  if (node.shortcut) {
    runShortcut(node.shortcut);
    return true;
  }
  if (node.program) {
    const p = node.program === 'klaus' ? undefined : findProgram(node.program);
    if (node.program === 'klaus') ctx.enterKlaus();
    else if (p) p.run();
    else ctx.out(`Windows cannot find '${formatPath(path)}'. Make sure you typed the name correctly, and then try again.`);
    return true;
  }
  if (node.url) {
    openFile(node.url, node.name);
    return true;
  }
  return false;
}

// ---------- color ----------

export const PALETTE = [
  '#000000', '#000080', '#008000', '#008080', '#800000', '#800080', '#808000', '#c0c0c0',
  '#808080', '#0000ff', '#00ff00', '#00ffff', '#ff0000', '#ff00ff', '#ffff00', '#ffffff',
];
const COLOR_NAMES = [
  'Black', 'Blue', 'Green', 'Aqua', 'Red', 'Purple', 'Yellow', 'White',
  'Gray', 'Light Blue', 'Light Green', 'Light Aqua', 'Light Red', 'Light Purple', 'Light Yellow', 'Bright White',
];

// ---------- ping ----------

function ipFor(host: string) {
  const h = host.toLowerCase();
  if (h === 'localhost' || h === '127.0.0.1') return '127.0.0.1';
  if (h === 'owenmc.me' || h === 'www.owenmc.me') return '185.199.108.153';
  let n = 7;
  for (const ch of h) n = (n * 33 + ch.charCodeAt(0)) >>> 0;
  return [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >> 24) & 255].map((x, i) => (i === 0 ? 20 + (x % 180) : x)).join('.');
}

// ---------- the commands ----------

export const COMMANDS: Record<string, Command> = {
  cd: {
    help: 'Displays the name of or changes the current directory.',
    usage: ['CD [path]', 'CD ..', '', '  ..   Specifies that you want to change to the parent directory.', '', 'Type CD without parameters to display the current drive and directory.'],
    run: (_a, rest, ctx) => {
      const t = target(rest);
      if (!t) return ctx.out(formatPath(ctx.cwd), '');
      const hit = lookup(ctx, t);
      if (!hit) return; // other drives: cd d:\ silently does nothing on XP either
      if (!hit.node) return notFound(ctx);
      if (hit.node.type !== 'dir') return ctx.out('The directory name is invalid.');
      ctx.setCwd(hit.path);
    },
  },
  klaus: {
    help: 'Starts Klaus Code, a scripted crab who answers questions about Owen.',
    run: (_a, _r, ctx) => ctx.enterKlaus(),
  },
  cls: { help: 'Clears the screen.', run: (_a, _r, ctx) => ctx.clear() },
  color: {
    help: 'Sets the default console foreground and background colors.',
    usage: [
      'COLOR [attr]',
      '',
      '  attr        Specifies color attribute of console output',
      '',
      'Color attributes are specified by TWO hex digits -- the first',
      'corresponds to the background; the second the foreground.',
      '',
      ...COLOR_NAMES.slice(0, 8).map((n, i) => `    ${i.toString(16).toUpperCase()} = ${n.padEnd(14)}${(i + 8).toString(16).toUpperCase()} = ${COLOR_NAMES[i + 8]}`),
      '',
      'If no argument is given, this command restores the color to what it was',
      'when CMD.EXE started. Example: "COLOR 0A" makes green text on black.',
    ],
    run: (args, _r, ctx) => {
      const a = (args[0] ?? '').toLowerCase();
      if (!a) return ctx.setColor(0, 7);
      if (!/^[0-9a-f]{1,2}$/.test(a)) return ctx.out(...COMMANDS.color.usage!);
      const [bg, fg] = a.length === 1 ? [0, parseInt(a, 16)] : [parseInt(a[0], 16), parseInt(a[1], 16)];
      if (bg === fg) return; // XP refuses identical colors without a word
      ctx.setColor(bg, fg);
    },
  },
  date: {
    help: 'Displays the date.',
    run: (_a, _r, ctx) => {
      const d = new Date();
      const day = d.toLocaleDateString('en-US', { weekday: 'short' });
      ctx.out(`The current date is: ${day} ${d.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}`);
    },
  },
  del: {
    help: 'Deletes one or more files.',
    usage: ['DEL names', 'ERASE names'],
    run: (_a, rest, ctx) => {
      const t = target(rest);
      if (!t) return ctx.out('The syntax of the command is incorrect.');
      const hit = lookup(ctx, t);
      const path = hit?.path ?? [];
      if (/system32/i.test(t) || path.some((p) => p.toLowerCase() === 'system32')) {
        return ctx.confirm('C:\\WINDOWS\\system32\\*, Are you sure (Y/N)? ', () => bsod());
      }
      if (!hit?.node) return ctx.out(`Could Not Find ${formatPath(path)}`);
      ctx.out('Access is denied.', "(Owen's portfolio is read-only. Nice try though.)");
    },
  },
  dir: {
    help: 'Displays a list of files and subdirectories in a directory.',
    run: (_a, rest, ctx) => {
      const t = target(rest);
      const hit = t ? lookup(ctx, t) : { path: ctx.cwd, node: nodeAt(ctx.cwd) };
      if (!hit) return ctx.out('The system cannot find the drive specified.');
      if (!hit.node) return ctx.out(' Volume in drive C has no label.', ` Volume Serial Number is ${SERIAL}`, '', ` Directory of ${formatPath(hit.path.slice(0, -1))}`, '', 'File Not Found');
      if (hit.node.type === 'dir') return dirListing(hit.path, hit.node, ctx);
      dirListing(hit.path.slice(0, -1), { type: 'dir', name: '', children: [hit.node] }, ctx);
    },
  },
  echo: {
    help: 'Displays messages.',
    run: (_a, rest, ctx) => ctx.out(rest.trim() ? rest.replace(/^\s/, '') : 'ECHO is on.'),
  },
  exit: { help: 'Quits the CMD.EXE program (command interpreter).', run: (_a, _r, ctx) => ctx.exit() },
  format: {
    help: 'Formats a disk for use with Windows.',
    run: (args, _r, ctx) => {
      const drive = (args[0] ?? '').toLowerCase();
      if (!drive) return ctx.out('Required parameter missing -');
      if (drive !== 'c:') return ctx.out('Invalid drive specification.');
      ctx.out('The type of the file system is NTFS.', '');
      ctx.confirm('WARNING, ALL DATA ON NON-REMOVABLE DISK\nDRIVE C: WILL BE LOST!\nProceed with Format (Y/N)? ', () => bsod());
    },
  },
  help: {
    help: 'Provides Help information for Windows commands.',
    run: (args, _r, ctx) => {
      const name = (args[0] ?? '').toLowerCase();
      if (name) return helpFor(name, ctx);
      ctx.out('For more information on a specific command, type HELP command-name');
      for (const [n, c] of Object.entries(COMMANDS)) ctx.out(`${n.toUpperCase().padEnd(12)}${c.help}`);
      ctx.out('', 'You can also type the name of a program to run it, for example NOTEPAD.', 'Type START with no parameters to list every program.');
    },
  },
  hostname: { help: 'Prints the name of this computer.', run: (_a, _r, ctx) => ctx.out(`${profile.shortName.toUpperCase()}-XP`) },
  ipconfig: {
    help: 'Displays the network configuration of this computer.',
    run: (_a, _r, ctx) =>
      ctx.out(
        '',
        'Windows IP Configuration',
        '',
        '',
        'Ethernet adapter Local Area Connection:',
        '',
        '        Connection-specific DNS Suffix  . : owenmc.me',
        '        IP Address. . . . . . . . . . . . : 127.0.0.1',
        '        Subnet Mask . . . . . . . . . . . : 255.255.255.0',
        '        Default Gateway . . . . . . . . . : 192.168.1.1 (the router in the closet)',
        '',
        'PPP adapter 56k Dial-Up:',
        '',
        '        Media State . . . . . . . . . . . : Media disconnected',
        '        Description . . . . . . . . . . . : Someone picked up the phone',
      ),
  },
  ping: {
    help: 'Sends four echo requests to a network host.',
    run: async (args, _r, ctx) => {
      const host = args.find((a) => !a.startsWith('-') && !a.startsWith('/'));
      if (!host) return ctx.out('', 'Usage: ping target_name', '', 'Example: ping owenmc.me');
      if (!host.includes('.') && host.toLowerCase() !== 'localhost') {
        return ctx.out(`Ping request could not find host ${host}. Please check the name and try again.`);
      }
      const ip = ipFor(host);
      const local = ip === '127.0.0.1';
      ctx.out('', `Pinging ${host} [${ip}] with 32 bytes of data:`, '');
      const times: number[] = [];
      for (let i = 0; i < 4; i++) {
        await ctx.sleep(i === 0 ? 300 : 900);
        const t = local ? 1 : 9 + Math.floor(Math.random() * 30);
        times.push(t);
        ctx.out(`Reply from ${ip}: bytes=32 time${local ? '<' : '='}${t}ms TTL=${local ? 128 : 57}`);
      }
      const avg = Math.round(times.reduce((a, b) => a + b, 0) / 4);
      ctx.out(
        '',
        `Ping statistics for ${ip}:`,
        '    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),',
        'Approximate round trip times in milli-seconds:',
        `    Minimum = ${Math.min(...times)}ms, Maximum = ${Math.max(...times)}ms, Average = ${avg}ms`,
      );
    },
  },
  shutdown: { help: 'Shuts down the computer.', run: (_a, _r, ctx) => ctx.shutdown() },
  start: {
    help: 'Starts a program or opens a file in a new window.',
    run: (args, rest, ctx) => {
      const t = target(rest);
      if (!t) {
        ctx.out('Programs you can START:', '');
        for (const r of runnables()) ctx.out(`  ${r.name.padEnd(14)}${r.about}`);
        return ctx.out('', 'You can also START a file or folder, or a web address.');
      }
      if (/^https?:\/\//i.test(t) || /^www\./i.test(t)) {
        window.open(t.startsWith('www.') ? `https://${t}` : t, '_blank', 'noopener');
        return;
      }
      const program = findProgram(t) ?? findProgram(args[0] ?? '');
      if (program) return program.run();
      const hit = lookup(ctx, t);
      if (hit?.node?.type === 'file' && openNode(hit.node, hit.path, ctx)) return;
      if (hit?.node?.type === 'dir') {
        const docs = [...HOME, 'My Documents'];
        const inDocs = hit.path.length >= docs.length && docs.every((p, i) => p === hit.path[i]);
        if (inDocs) return launch('explorer', { path: hit.path.slice(docs.length).join('/') });
      }
      ctx.out(`Windows cannot find '${t}'. Make sure you typed the name correctly, and then try again.`);
    },
  },
  time: {
    help: 'Displays the system time.',
    run: (_a, _r, ctx) => ctx.out(`The current time is: ${new Date().toLocaleTimeString('en-US', { hour12: false })}.00`),
  },
  title: {
    help: 'Sets the window title for a CMD.EXE session.',
    run: (_a, rest, ctx) => ctx.setTitle(rest.trim() || 'C:\\WINDOWS\\system32\\cmd.exe'),
  },
  tree: {
    help: 'Graphically displays the folder structure of a drive or path. Add /F for files.',
    run: (_a, rest, ctx) => {
      const t = target(rest);
      const withFiles = /\/f\b/i.test(rest);
      const hit = t ? lookup(ctx, t) : { path: ctx.cwd, node: nodeAt(ctx.cwd) };
      if (!hit?.node || hit.node.type !== 'dir') return ctx.out(`Invalid path - ${t.toUpperCase()}`, 'No subfolders exist');
      ctx.out('Folder PATH listing', `Volume serial number is ${SERIAL}`, hit.path.length ? formatPath(hit.path) : 'C:.');
      const lines = treeLines(hit.node, withFiles);
      ctx.out(...(lines.length ? lines : ['No subfolders exist', '']));
    },
  },
  type: {
    help: 'Displays the contents of a text file, or opens a document or picture in its viewer.',
    run: async (_a, rest, ctx) => {
      const t = target(rest);
      if (!t) return ctx.out('The syntax of the command is incorrect.');
      const hit = lookup(ctx, t);
      if (!hit?.node) return ctx.out('The system cannot find the file specified.');
      const node = hit.node;
      if (node.type === 'dir') return ctx.out('Access is denied.');
      if (node.url && TEXT_EXTS.includes(node.ext)) {
        try {
          const res = await fetch(node.url);
          if (!res.ok) throw new Error();
          ctx.out(...(await res.text()).replace(/\r/g, '').split('\n'));
        } catch {
          ctx.out('The system cannot read from the specified device.');
        }
        return;
      }
      if (node.url) {
        ctx.out(`${node.name} is not a text file. Opening it in its viewer...`);
        openFile(node.url, node.name);
        return;
      }
      if (node.shortcut) return ctx.out('L\u0000\u0000\u0000\u0001\u0014\u0002\u0000 (it is a shortcut; START it instead)');
      if (node.ext === 'exe' || node.ext === 'dll') return ctx.out('MZ\u0090\u0000\u0003\u0000\u0000\u0000\u0004\u0000\u0000\u0000\u00ff\u00ffThis program cannot be run in DOS mode.');
      if (node.name === 'README.txt') return ctx.out('Klaus Code', '', 'Type KLAUS at the prompt to start it. Type /exit to come back.');
      if (node.name === 'boot.ini') return ctx.out('[boot loader]', 'timeout=30', 'default=multi(0)disk(0)rdisk(0)partition(1)\\WINDOWS', '[operating systems]', 'multi(0)disk(0)rdisk(0)partition(1)\\WINDOWS="Owen\'s Portfolio XP" /fastdetect');
      if (node.name === 'win.ini') return ctx.out('; for 16-bit app support', '[fonts]', '[extensions]', '[mci extensions]', '[files]', '[Mail]', 'MAPI=1');
      ctx.out('');
    },
  },
  ver: { help: 'Displays the Windows version.', run: (_a, _r, ctx) => ctx.out('', VERSION, '') },
  whoami: {
    help: 'Displays who is logged on to this computer.',
    run: (_a, _r, ctx) => {
      const short = profile.shortName.toLowerCase();
      ctx.out(`${short}-xp\\${short}`, '', ...wrap(profile.intro, 78));
    },
  },
};

// Aliases share their command's behavior but still show in HELP, like XP.
COMMANDS.chdir = { ...COMMANDS.cd, help: 'Displays the name of or changes the current directory.' };
COMMANDS.erase = { ...COMMANDS.del, help: 'Deletes one or more files.' };
COMMANDS.rd = {
  help: 'Removes a directory.',
  run: (args, rest, ctx) => COMMANDS.del.run(args, rest, ctx),
};

/** Sorted so HELP lists everything alphabetically like the real thing. */
const sorted = Object.keys(COMMANDS).sort();
for (const k of sorted) {
  const c = COMMANDS[k];
  delete COMMANDS[k];
  COMMANDS[k] = c;
}

function helpFor(name: string, ctx: Ctx) {
  const c = COMMANDS[name];
  if (!c) return ctx.out('This command is not supported by the help utility.  Try "x /?".'.replace('x', name));
  ctx.out(c.help, '', ...(c.usage ?? [name.toUpperCase()]));
}

export function wrap(text: string, width: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(/\s+/)) {
    if (line && (line + ' ' + w).length > width) {
      out.push(line);
      line = w;
    } else line = line ? `${line} ${w}` : w;
  }
  if (line) out.push(line);
  return out;
}

/** Split a command line into the command and its args (quotes group words). */
export function parse(line: string) {
  const trimmed = line.trim();
  // `cd..` and `cd\` work without a space on XP.
  const m = trimmed.match(/^(cd|chdir)([.\\].*)$/i);
  const src = m ? `${m[1]} ${m[2]}` : trimmed;
  const name = (src.match(/^[^\s]+/)?.[0] ?? '').toLowerCase();
  const rest = src.slice(name.length);
  const args = (rest.match(/"[^"]*"|\S+/g) ?? []).map((a) => a.replace(/^"|"$/g, ''));
  return { name, args, rest };
}

/** Run one command line. */
export async function execute(line: string, ctx: Ctx) {
  const { name, args, rest } = parse(line);
  if (!name) return;
  if (/^[a-z]:$/.test(name)) {
    if (name === 'c:') return;
    return ctx.out(name === 'a:' ? 'The device is not ready.' : 'The system cannot find the drive specified.');
  }
  // The CLI's old name still works, but HELP only lists KLAUS.
  const cmd = COMMANDS[name === 'clause' ? 'klaus' : name];
  if (cmd) {
    if (args[0] === '/?') return helpFor(name, ctx);
    return cmd.run(args, rest, ctx);
  }
  // Typing a program's name runs it, like notepad or winmine on the real thing.
  const program = findProgram(name);
  if (program) return program.run();
  const hit = lookup(ctx, line.trim());
  if (hit?.node?.type === 'file' && (hit.node.ext === 'exe' || hit.node.ext === 'lnk') && openNode(hit.node, hit.path, ctx)) return;
  ctx.out(`'${name}' is not recognized as an internal or external command,`, 'operable program or batch file.');
}

