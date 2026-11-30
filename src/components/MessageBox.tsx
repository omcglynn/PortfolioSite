import { useEffect, useRef } from 'react';
import { useDialog } from '../store/dialog';
import { playSound } from '../lib/sound';

const ICONS = { info: 'ℹ️', success: '✅', error: '❌', warning: '⚠️' } as const;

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
            {ICONS[dialog.kind]}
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
