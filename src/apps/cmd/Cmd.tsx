import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useWindows } from '../../store/windows';
import { useSystem } from '../../store/system';
import { emit } from '../../lib/events';
import type { AppProps } from '../types';
import { PALETTE, VERSION, execute, parse, type Ctx, type Line } from './commands';
import { HOME, formatPath, nodeAt, resolvePath } from './vfs';
import { CRAB, SLASH_COMMANDS, SPINNER_GLYPHS, SPINNER_VERBS, helpReply, replyFor, type Reply } from './klausScript';
import './cmd.css';

const CMD_TITLE = 'C:\\WINDOWS\\system32\\cmd.exe';

const L = (t: string, c?: string): Line => [{ t, c }];
const toLine = (l: string | Line): Line => (typeof l === 'string' ? L(l) : l);
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const BANNER: Line[] = [
  L(VERSION),
  L('(C) Copyright 1985-2001 Microsoft Corp.'),
  L(''),
  L('Type HELP to see a list of available commands.'),
  L(''),
];

/** Rows drawn inside the rounded welcome box (a CSS border, so it survives narrow phones). */
function boxed(rows: Line[]): Line[] {
  return rows.map((r, i) => {
    const edge = i === 0 ? ' is-top' : i === rows.length - 1 ? ' is-bottom' : '';
    return [{ t: '', line: `klaus-box${edge}` }, ...r];
  });
}

function klausWelcome(cwd: string[]): Line[] {
  return [
    L(''),
    ...CRAB.map((r) => [{ t: r, c: 'c-crab', line: 'klaus-art' }]),
    ...boxed([
      [{ t: '✻ ', c: 'c-crab' }, { t: 'Welcome to ', c: '' }, { t: 'Klaus Code', c: 'c-bold' }, { t: '!' }],
      L(''),
      L('  /help for help, /exit to go back to cmd', 'c-dim'),
      L(''),
      L(`  cwd: ${formatPath(cwd)}`, 'c-dim'),
    ]),
    L(''),
    L(' Tips for getting started:', 'c-dim'),
    L(''),
    L(" 1. Ask about Owen's projects, resume, skills or experience", 'c-dim'),
    L(' 2. Mention a project by name and I will open it', 'c-dim'),
    L(" 3. I'm a scripted crab. Be gentle.", 'c-dim'),
    L(''),
  ];
}

type Mode = 'cmd' | 'klaus';
interface Pending {
  prompt: string;
  yes: () => void;
  no?: () => void;
}
interface Spinner {
  verb: string;
  frame: number;
}

export default function Cmd({ windowId }: AppProps) {
  const [lines, setLines] = useState<Line[]>(BANNER);
  const [mode, setMode] = useState<Mode>('cmd');
  const [cwd, setCwd] = useState<string[]>(HOME);
  const [colors, setColors] = useState<[number, number]>([0, 7]);
  const [input, setInput] = useState('');
  const [caret, setCaret] = useState(0);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const [spinner, setSpinner] = useState<Spinner | null>(null);

  const history = useRef<Record<Mode, string[]>>({ cmd: [], klaus: [] });
  const histIdx = useRef(-1);
  const tabState = useRef<{ base: string; matches: string[]; i: number } | null>(null);
  const cwdRef = useRef(cwd);
  cwdRef.current = cwd;
  const inputRef = useRef<HTMLInputElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const verbIdx = useRef(Math.floor(Math.random() * SPINNER_VERBS.length));
  const setTitle = useWindows((s) => s.setTitle);
  const close = useWindows((s) => s.close);

  const out = useCallback((...ls: (string | Line)[]) => setLines((prev) => [...prev, ...ls.map(toLine)]), []);

  useEffect(() => setTitle(windowId, mode === 'klaus' ? `${CMD_TITLE} - klaus` : CMD_TITLE), [mode, windowId, setTitle]);

  useLayoutEffect(() => {
    const el = screenRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, spinner, input, pending]);

  useEffect(() => {
    if (!spinner) return;
    const t = setInterval(() => setSpinner((s) => s && { ...s, frame: s.frame + 1 }), 120);
    return () => clearInterval(t);
  }, [spinner !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, [busy, mode]);

  const enterKlaus = useCallback(() => {
    setMode('klaus');
    setLines((prev) => [...prev, ...klausWelcome(cwdRef.current)]);
    emit('clause:open', {});
  }, []);

  const ctx: Ctx = {
    get cwd() {
      return cwdRef.current;
    },
    setCwd: (p) => {
      cwdRef.current = p;
      setCwd(p);
    },
    out,
    clear: () => setLines([]),
    exit: () => close(windowId),
    setColor: (bg, fg) => setColors([bg, fg]),
    setTitle: (t) => setTitle(windowId, t),
    confirm: (question, yes, no) => {
      const parts = question.split('\n');
      out(...parts.slice(0, -1));
      setPending({ prompt: parts[parts.length - 1], yes, no });
    },
    enterKlaus,
    shutdown: async () => {
      out('Windows is shutting down...');
      await sleep(1200);
      useSystem.getState().setScreen('shutdown');
    },
    sleep,
  };

  const promptText = pending ? pending.prompt : `${formatPath(cwd)}>`;

  async function runCmd(line: string) {
    if (pending) {
      const a = line.trim().toLowerCase();
      out(promptText + line);
      if (a === 'y' || a === 'n') {
        setPending(null);
        if (a === 'y') pending.yes();
        else pending.no?.();
        out('');
      }
      return;
    }
    out(promptText + line);
    if (!line.trim()) return;
    const { name, args } = parse(line);
    emit('cmd:command', { command: name, args });
    let cleared = false;
    const watched: Ctx = { ...ctx, clear: () => ((cleared = true), ctx.clear()), cwd: cwdRef.current };
    Object.defineProperty(watched, 'cwd', { get: () => cwdRef.current });
    setBusy(true);
    try {
      await execute(line, watched);
    } finally {
      setBusy(false);
    }
    if (!cleared && name !== 'klaus' && name !== 'clause') out('');
  }

  async function runKlaus(text: string) {
    const t = text.trim();
    out([{ t: '> ', c: 'c-dim' }, { t, c: 'c-dim' }], '');
    if (!t) return;
    if (t.startsWith('/')) {
      const cmd = t.split(/\s/)[0].toLowerCase();
      if (cmd === '/exit' || cmd === '/quit') {
        setMode('cmd');
        return;
      }
      if (cmd === '/clear') return setLines(klausWelcome(cwdRef.current));
      if (cmd === '/cost') return answer({ tools: [], answer: ['Total cost: $0.00', 'Total duration (API): 0s (there is no API)', 'Total code changes: 0 lines (I only open windows)'] });
      if (cmd === '/model') return answer({ tools: [], answer: ['Current model: crab-1-scripted (sideways)'] });
      if (cmd === '/help') return answer(helpReply());
      return answer({ tools: [], answer: [`Unknown command: ${cmd}. Try ${SLASH_COMMANDS.map(([c]) => c).join(', ')}.`] });
    }
    emit('clause:prompt', { text: t });
    setBusy(true);
    verbIdx.current = (verbIdx.current + 1 + Math.floor(Math.random() * 3)) % SPINNER_VERBS.length;
    setSpinner({ verb: SPINNER_VERBS[verbIdx.current], frame: 0 });
    const reply = replyFor(t);
    await sleep(900 + Math.random() * 700);
    for (const tool of reply.tools) {
      out([{ t: '⏺ ', c: 'c-ok' }, { t: tool.tool, c: 'c-bold' }, { t: `(${tool.arg})` }], [{ t: '  ⎿  ', c: 'c-dim' }, { t: tool.result, c: 'c-dim' }], '');
      await sleep(450);
    }
    setSpinner(null);
    setBusy(false);
    answer(reply);
  }

  function answer(reply: Reply) {
    const [first, ...rest] = reply.answer;
    out([{ t: '⏺ ', c: 'c-white' }, { t: first ?? '' }], ...rest.map((r) => L(r ? `  ${r}` : '')), '');
    reply.action?.();
  }

  function submit() {
    const line = input;
    setInput('');
    setCaret(0);
    histIdx.current = -1;
    tabState.current = null;
    if (line.trim() && !pending) {
      const h = history.current[mode];
      if (h[h.length - 1] !== line) h.push(line);
    }
    if (mode === 'klaus') void runKlaus(line);
    else void runCmd(line);
  }

  function complete() {
    const st = tabState.current;
    if (st && input === st.matches[st.i]) {
      st.i = (st.i + 1) % st.matches.length;
      return setInput(st.matches[st.i]);
    }
    // XP takes the whole rest of the line as one path, spaces and all.
    const m = input.match(/^(\s*\S+\s+)(.*)$/);
    if (!m) return;
    const head = m[1];
    const partial = m[2].replace(/"/g, '');
    const slash = partial.lastIndexOf('\\');
    const dirPart = slash >= 0 ? partial.slice(0, slash + 1) : '';
    const namePart = partial.slice(slash + 1).toLowerCase();
    const folder = resolvePath(cwdRef.current, dirPart || '.');
    const node = folder && nodeAt(folder);
    if (!node || node.type !== 'dir') return;
    const onlyDirs = /^(cd|chdir|tree)\s/i.test(head);
    const names = node.children.filter((c) => (!onlyDirs || c.type === 'dir') && c.name.toLowerCase().startsWith(namePart)).map((c) => c.name);
    if (!names.length) return;
    const matches = names.map((n) => {
      const full = dirPart + n;
      return head + (full.includes(' ') ? `"${full}"` : full);
    });
    tabState.current = { base: input, matches, i: 0 };
    setInput(matches[0]);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Tab') {
      e.preventDefault();
      if (mode === 'cmd' && !pending) complete();
      return;
    }
    if (e.key !== 'Tab') tabState.current = null;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!busy) submit();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const h = history.current[mode];
      if (!h.length) return;
      let i = histIdx.current;
      if (e.key === 'ArrowUp') i = i < 0 ? h.length - 1 : Math.max(0, i - 1);
      else i = i < 0 ? -1 : i + 1 >= h.length ? -1 : i + 1;
      histIdx.current = i;
      const v = i < 0 ? '' : h[i];
      setInput(v);
      setCaret(v.length);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setInput('');
      setCaret(0);
    } else if (e.key === 'c' && e.ctrlKey && !window.getSelection()?.toString()) {
      e.preventDefault();
      if (busy) return;
      if (mode === 'klaus') out([{ t: '> ', c: 'c-dim' }, { t: input, c: 'c-dim' }], L('(To exit, type /exit)', 'c-dim'), '');
      else out(promptText + input + '^C');
      setPending(null);
      setInput('');
      setCaret(0);
    }
  }

  const syncCaret = () => setCaret(inputRef.current?.selectionStart ?? input.length);

  const focusInput = () => {
    if (window.getSelection()?.toString()) return; // let people copy text out
    inputRef.current?.focus({ preventScroll: true });
  };

  const [bg, fg] = colors;
  const before = input.slice(0, caret);
  const at = input[caret] ?? ' ';
  const after = input.slice(caret + 1);
  const field = (
    <span className="cmd-field">
      {before}
      <span className={`cmd-caret${mode === 'klaus' ? ' is-block' : ''}`}>{at}</span>
      {after}
      <input
        ref={inputRef}
        className="cmd-input"
        value={input}
        aria-label={mode === 'klaus' ? 'Ask Klaus' : 'Command'}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="send"
        onChange={(e) => {
          setInput(e.target.value);
          setCaret(e.target.selectionStart ?? e.target.value.length);
        }}
        onKeyDown={onKeyDown}
        onKeyUp={syncCaret}
        onSelect={syncCaret}
      />
    </span>
  );

  return (
    <div
      className={`cmd${mode === 'klaus' ? ' is-klaus' : ''}`}
      style={{ background: PALETTE[bg], color: PALETTE[fg] }}
      onMouseUp={focusInput}
    >
      <div className="cmd-screen" ref={screenRef} role="log" aria-live="polite">
        {lines.map((l, i) => (
          <div className={`cmd-line${l[0]?.line ? ` ${l[0].line}` : ''}`} key={i}>
            {l.map((s, j) =>
              s.c ? (
                <span key={j} className={s.c}>
                  {s.t}
                </span>
              ) : (
                s.t
              ),
            )}
            {l.every((s) => !s.t) && '\u00a0'}
          </div>
        ))}
        {spinner && (
          <div className="cmd-line">
            <span className="c-crab">{SPINNER_GLYPHS[spinner.frame % SPINNER_GLYPHS.length]} </span>
            <span className="c-crab">{spinner.verb}…</span>
            <span className="c-dim"> ({Math.floor((spinner.frame * 120) / 1000)}s · esc to interrupt)</span>
          </div>
        )}
        {!busy && mode === 'cmd' && (
          <div className="cmd-line cmd-prompt">
            {promptText}
            {field}
          </div>
        )}
        {mode === 'klaus' && (
          <>
            <div className={`klaus-input${busy ? ' is-busy' : ''}`}>
              <span className="c-dim">{'> '}</span>
              {busy ? <span className="c-dim">&nbsp;</span> : field}
            </div>
            <div className="cmd-line c-dim klaus-hint">  /help for help · /exit to return to cmd</div>
          </>
        )}
      </div>
    </div>
  );
}
