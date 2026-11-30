import { useEffect, useState } from 'react';
import { useNotepadTabs } from '../../store/tabs';
import { renderMarkdown } from '../../lib/markdown';
import { openFile } from '../../lib/launch';
import { useWindows } from '../../store/windows';
import type { AppProps } from '../types';

const DEFAULT_FILE = '/assets/contactinfo.md';

function followLink(href: string) {
  const local = href.replace(/\\/g, '/');
  if (local.startsWith('/assets/') || local.startsWith('assets/')) openFile(local.startsWith('/') ? local : `/${local}`);
  else window.open(href, '_blank', 'noopener');
}

export function Notepad({ windowId }: AppProps) {
  const { tabs, active, activate, close, open } = useNotepadTabs();
  const tab = tabs.find((t) => t.url === active) ?? null;
  const setTitle = useWindows((s) => s.setTitle);

  useEffect(() => setTitle(windowId, `${tab?.name ?? 'Untitled'} - Notepad`), [windowId, tab?.name, setTitle]);
  const [text, setText] = useState<{ url: string; body: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Opening Notepad from the desktop with nothing loaded shows my contact card.
  useEffect(() => {
    if (useNotepadTabs.getState().tabs.length === 0) open(DEFAULT_FILE);
  }, [open]);

  useEffect(() => {
    if (!tab) return;
    let cancelled = false;
    setError(null);
    fetch(tab.url)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((body) => !cancelled && setText({ url: tab.url, body }))
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [tab]);

  const body = text && tab && text.url === tab.url ? text.body : '';

  return (
    <div className="notepad">
      <div className="explorer-menubar" aria-hidden>
        {['File', 'Edit', 'Format', 'View', 'Help'].map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
      {tabs.length > 1 && (
        <div className="doc-tabs" role="tablist">
          {tabs.map((t) => (
            <div key={t.url} role="tab" aria-selected={t.url === active} className="doc-tab" onClick={() => activate(t.url)}>
              <span>{t.name}</span>
              <button
                aria-label={`Close ${t.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  close(t.url);
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="notepad-page">
        {error && <p className="docviewer-error">Couldn't open {tab?.name}: {error}</p>}
        {!tab && <p className="docviewer-empty">No file open.</p>}
        {tab && !error && (tab.ext === 'md' ? <div>{renderMarkdown(body, followLink)}</div> : <pre>{body}</pre>)}
      </div>
    </div>
  );
}
