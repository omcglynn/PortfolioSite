import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppProps } from '../types';
import { MenuBar, type Menu } from '../shared/MenuBar';
import { StatusBar } from '../../components/ui/StatusBar';
import { useWindows } from '../../store/windows';
import { showDialog } from '../../store/dialog';
import { launch } from '../../lib/launch';
import { HomePage } from './HomePage';
import { GitHubPage } from './GitHubPage';
import { HOME_URL, builtinPage, favorites, frameUrl, normalizeUrl, pageTitle } from './sites';
import './ie.css';
import './pages.css';

const IMG = '/assets/images/ie';

interface ToolButtonProps {
  icon: string;
  label?: string;
  title?: string;
  onClick?: () => void;
  disabled?: boolean;
  /** Small dropdown arrow (Back, Forward, Mail). */
  arrow?: boolean;
}

function ToolButton({ icon, label, onClick, disabled, arrow, title }: ToolButtonProps) {
  return (
    <button className="ie-tool" disabled={disabled} onClick={onClick} title={title ?? label}>
      <img src={`${IMG}/${icon}.png`} alt="" draggable={false} />
      {label && <span>{label}</span>}
      {arrow && <span className="ie-tool-arrow" />}
    </button>
  );
}

export default function InternetExplorer({ windowId, args }: AppProps) {
  const initial = normalizeUrl(args?.url ?? HOME_URL);
  const [history, setHistory] = useState<string[]>([initial]);
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState(initial);
  const [status, setStatus] = useState('Done');
  const [loading, setLoading] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  /** Bumped by Refresh to remount the page. */
  const [reloadKey, setReloadKey] = useState(0);
  const url = history[index];
  const page = builtinPage(url);
  const setTitle = useWindows((s) => s.setTitle);
  const lastArgsUrl = useRef(args?.url);

  const navigate = useCallback(
    (to: string) => {
      const next = normalizeUrl(to);
      setHistory((h) => [...h.slice(0, index + 1), next]);
      setIndex((i) => i + 1);
      setTyped(next);
    },
    [index],
  );

  // Launching IE again with a URL (e.g. the GitHub shortcut) navigates the open window.
  useEffect(() => {
    if (args?.url && args.url !== lastArgsUrl.current) {
      lastArgsUrl.current = args.url;
      navigate(args.url);
    }
  }, [args?.url, navigate]);

  useEffect(() => {
    setTitle(windowId, `${pageTitle(url)} - Microsoft Internet Explorer`);
    setTyped(url);
    if (!builtinPage(url)) {
      setLoading(true);
      setStatus(`Opening page ${url}...`);
    } else {
      setLoading(false);
      setStatus('Done');
    }
  }, [url, reloadKey, windowId, setTitle]);

  const go = (i: number) => {
    if (i < 0 || i >= history.length) return;
    setIndex(i);
  };
  const stop = () => {
    setLoading(false);
    setStatus('Done');
  };
  const notAvailable = (what: string) =>
    showDialog({ title: 'Microsoft Internet Explorer', kind: 'info', message: `${what} is not available in this version of Internet Explorer.` });

  const menus: Menu[] = [
    {
      label: 'File',
      items: [
        { label: 'New', disabled: true },
        { label: 'Open...', keys: 'Ctrl+O', disabled: true },
        { label: 'Save As...', disabled: true },
        'separator',
        { label: 'Print...', keys: 'Ctrl+P', onSelect: () => notAvailable('Printing') },
        'separator',
        { label: 'Work Offline', disabled: true },
        { label: 'Close', onSelect: () => useWindows.getState().close(windowId) },
      ],
    },
    {
      label: 'Edit',
      items: [
        { label: 'Cut', keys: 'Ctrl+X', disabled: true },
        { label: 'Copy', keys: 'Ctrl+C', disabled: true },
        { label: 'Paste', keys: 'Ctrl+V', disabled: true },
        'separator',
        { label: 'Select All', keys: 'Ctrl+A', disabled: true },
      ],
    },
    {
      label: 'View',
      items: [
        { label: 'Status Bar', checked: true, disabled: true },
        { label: 'Explorer Bar: Favorites', checked: showFavorites, onSelect: () => setShowFavorites((v) => !v) },
        'separator',
        { label: 'Stop', keys: 'Esc', onSelect: stop },
        { label: 'Refresh', keys: 'F5', onSelect: () => setReloadKey((k) => k + 1) },
      ],
    },
    {
      label: 'Favorites',
      items: [
        { label: 'Add to Favorites...', disabled: true },
        { label: 'Organize Favorites...', disabled: true },
        'separator',
        ...favorites.map((f) => ({ label: f.label, onSelect: () => navigate(f.url) })),
      ],
    },
    {
      label: 'Tools',
      items: [
        { label: 'Mail and News', disabled: true },
        { label: 'Windows Update', onSelect: () => notAvailable('Windows Update') },
        'separator',
        { label: 'Internet Options...', disabled: true },
      ],
    },
    {
      label: 'Help',
      items: [
        { label: 'Contents and Index', disabled: true },
        'separator',
        {
          label: 'About Internet Explorer',
          onSelect: () =>
            showDialog({
              title: 'About Internet Explorer',
              kind: 'info',
              message: 'Microsoft Internet Explorer\nVersion: 6.0.2900.2180.xpsp_sp2_gdr\nCipher Strength: 128-bit\n\nWebsites you type open from the Wayback Machine, so the web looks the way it did in 2005.',
            }),
        },
      ],
    },
  ];

  return (
    <div className="ie">
      <div className="ie-menurow">
        <MenuBar menus={menus} />
        <img className="ie-flag" src={`${IMG}/windows.png`} alt="" draggable={false} />
      </div>
      <div className="ie-toolbar">
        <ToolButton icon="back" label="Back" arrow onClick={() => go(index - 1)} disabled={index === 0} />
        <ToolButton icon="forward" arrow onClick={() => go(index + 1)} disabled={index >= history.length - 1} title="Forward" />
        <ToolButton icon="stop" onClick={stop} title="Stop" />
        <ToolButton icon="refresh" onClick={() => setReloadKey((k) => k + 1)} title="Refresh" />
        <ToolButton icon="home" onClick={() => navigate(HOME_URL)} title="Home" />
        <span className="ie-sep" />
        <ToolButton icon="search" label="Search" onClick={() => navigate('http://www.google.com/')} />
        <ToolButton icon="favorites" label="Favorites" onClick={() => setShowFavorites((v) => !v)} />
        <ToolButton icon="history" onClick={() => notAvailable('History')} title="History" />
        <span className="ie-sep" />
        <ToolButton icon="mail" arrow onClick={() => launch('contact')} title="Mail" />
        <ToolButton icon="printer" onClick={() => notAvailable('Printing')} title="Print" />
      </div>
      <form
        className="ie-address"
        onSubmit={(e) => {
          e.preventDefault();
          navigate(typed);
        }}
      >
        <span className="ie-address-label">Address</span>
        <div className="ie-address-field">
          <img src={`${IMG}/ie-paper.png`} alt="" />
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onFocus={(e) => e.target.select()}
            spellCheck={false}
            aria-label="Address"
          />
          <img className="ie-address-drop" src={`${IMG}/dropdown.png`} alt="" />
        </div>
        <button className="ie-go" type="submit">
          <img src={`${IMG}/go.png`} alt="" />
          <span>Go</span>
        </button>
        <span className="ie-links">
          Links <img src={`${IMG}/links.png`} alt="" />
        </span>
      </form>
      <div className="ie-main">
        {showFavorites && (
          <aside className="ie-favorites">
            <div className="ie-favorites-head">
              <span>Favorites</span>
              <button aria-label="Close Favorites" onClick={() => setShowFavorites(false)}>
                x
              </button>
            </div>
            <ul>
              {favorites.map((f) => (
                <li key={f.url}>
                  <a
                    href={f.url}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(f.url);
                    }}
                  >
                    <img src={`${IMG}/ie-paper.png`} alt="" />
                    {f.label}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}
        <div className="ie-page" key={`${index}:${reloadKey}`}>
          {page === 'home' && <HomePage navigate={navigate} />}
          {page === 'github' && <GitHubPage onStatus={setStatus} />}
          {!page && (
            <iframe
              title={pageTitle(url)}
              src={frameUrl(url)}
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              onLoad={() => {
                setLoading(false);
                setStatus('Done');
              }}
            />
          )}
        </div>
      </div>
      <div className="ie-status">
        <StatusBar
          fields={[
            <>
              <img src={`${IMG}/ie-paper.png`} alt="" />
              <span>{status}</span>
              {loading && <span className="ie-progress" />}
            </>,
            '',
            '',
            <>
              <img src={`${IMG}/earth.png`} alt="" />
              <span>Internet</span>
            </>,
          ]}
        />
      </div>
    </div>
  );
}
