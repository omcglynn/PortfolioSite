import { useEffect, useRef } from 'react';
import { useDialog } from '../store/dialog';
import { playSound } from '../lib/sound';

/** 32px XP message box icons, drawn as SVG (no bitmap set in the project yet). */
function BoxIcon({ kind }: { kind: 'info' | 'success' | 'error' | 'warning' }) {
  if (kind === 'warning')
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
        <path d="M16 2 31 29H1z" fill="#fbd22e" stroke="#8a6a00" strokeLinejoin="round" />
        <rect x="14.5" y="10" width="3" height="11" fill="#000" />
        <rect x="14.5" y="23" width="3" height="3" fill="#000" />
      </svg>
    );
  const fill = kind === 'error' ? '#d6331b' : '#2c6fd6';
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="14.5" fill={fill} stroke="#fff" strokeWidth="1.5" />
      {kind === 'error' ? (
        <path d="M10.5 10.5l11 11M21.5 10.5l-11 11" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
      ) : (
        <>
          <rect x="14.3" y="13.5" width="3.4" height="10" fill="#fff" />
          <rect x="14.3" y="8" width="3.4" height="3.4" fill="#fff" />
        </>
      )}
    </svg>
  );
}

/** An XP MessageBox: modal, centred, dismissed with OK, Enter or Escape. */
export function MessageBox() {
  const dialog = useDialog((s) => s.dialog);
  const dismiss = useDialog((s) => s.dismiss);
  const ok = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!dialog) return;
    if (dialog.kind === 'error') playSound('error');
    ok.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dismiss();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [dialog, dismiss]);

  if (!dialog) return null;
  return (
    <div className="modal-backdrop">
      <div className="window message-box" role="alertdialog" aria-labelledby="msgbox-title" aria-describedby="msgbox-text">
        <div className="title-bar">
          <div className="title-bar-text" id="msgbox-title">
            {dialog.title}
          </div>
          <div className="title-bar-controls">
            <button aria-label="Close" onClick={dismiss} />
          </div>
        </div>
        <div className="window-body message-box-body">
          <span className="message-box-icon" aria-hidden>
            <BoxIcon kind={dialog.kind} />
          </span>
          <p id="msgbox-text">{dialog.message}</p>
        </div>
        <div className="message-box-buttons">
          <button ref={ok} onClick={dismiss}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
