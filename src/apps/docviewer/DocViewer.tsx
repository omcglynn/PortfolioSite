import { useEffect, useRef, useState, type TouchEvent } from 'react';
import { useDocTabs, type DocTab } from '../../store/tabs';
import { useQuest } from '../../store/quest';
import { IMAGE_EXTS, VIDEO_EXTS, fileUrl, folderImages } from '../../lib/fileSystem';
import { playSound, stopSound } from '../../lib/sound';
import { profile } from '../../content/profile';
import { activeWindowId, useWindows } from '../../store/windows';
import type { AppProps } from '../types';

const isBonzi = (t?: DocTab | null) => !!t && t.name.toLowerCase().includes('bonzi');

function PdfPages({ url, zoom }: { url: string; zoom: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const container = ref.current;
    if (!container) return;
    setError(null);
    (async () => {
      // pdf.js is ~1MB, so load it only when a PDF is actually opened.
      const pdfjs = await import('pdfjs-dist');
      const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
      const pdf = await pdfjs.getDocument({ url }).promise;
      const ratio = window.devicePixelRatio || 1;
      // Fit the page to the window's width (phones, narrow windows), but never past 125%.
      const first = await pdf.getPage(1);
      const avail = (container.parentElement?.clientWidth ?? 0) - 24;
      const fit = avail > 0 ? avail / first.getViewport({ scale: 1 }).width : 1.25;
      const scale = zoom * Math.min(1.25, fit);
      const canvases: HTMLCanvasElement[] = [];
      for (let n = 1; n <= pdf.numPages && !cancelled; n++) {
        const page = await pdf.getPage(n);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width * ratio;
        canvas.height = viewport.height * ratio;
        canvas.style.width = `${viewport.width}px`;
        await page.render({ canvas, viewport, transform: ratio === 1 ? undefined : [ratio, 0, 0, ratio, 0, 0] })
          .promise;
        canvases.push(canvas);
      }
      if (!cancelled) container.replaceChildren(...canvases);
    })().catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [url, zoom]);

  return (
    <>
      {error && <p className="docviewer-error">Couldn't open this PDF: {error}</p>}
      <div className="docviewer-pages" ref={ref} />
    </>
  );
}

export function DocViewer({ windowId }: AppProps) {
  const { tabs, active, activate, close, replace } = useDocTabs();
  const markQuest = useQuest((s) => s.mark);
  const [zoom, setZoom] = useState(1);
  const tab = tabs.find((t) => t.url === active) ?? null;

  const setTitle = useWindows((s) => s.setTitle);
  useEffect(() => setTitle(windowId, tab ? `${tab.name} - DocViewer` : 'DocViewer'), [windowId, tab?.name, setTitle]);
  useEffect(() => setZoom(1), [active]);

  // BonziBuddy greets you while his tab is showing, and protests when you leave.
  useEffect(() => {
    if (!isBonzi(tab)) return;
    playSound('bonziHello');
    markQuest('buddy');
    return () => {
      stopSound('bonziHello');
      playSound('bonziNo');
    };
  }, [tab?.url, markQuest]); // eslint-disable-line react-hooks/exhaustive-deps

  // Picture and Fax Viewer: step through the other images in the image's folder.
  const siblings = tab && IMAGE_EXTS.includes(tab.ext) ? folderImages(tab.url) : [];
  const index = tab ? siblings.findIndex((n) => fileUrl(n) === tab.url) : -1;
  const canStep = siblings.length > 1 && index >= 0;
  const step = (by: number) => {
    if (!canStep) return;
    const next = siblings[(index + by + siblings.length) % siblings.length];
    replace(fileUrl(next), next.name);
  };
  const isActive = useWindows((s) => activeWindowId(s.windows, s.desktopFocused) === windowId);
  useEffect(() => {
    if (!isActive || !canStep) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Swipe left or right on a photo to step through the folder, like the arrow keys.
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    swipe.current = e.touches.length === 1 && canStep && zoom === 1 ? { x: t.clientX, y: t.clientY } : null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    const start = swipe.current;
    swipe.current = null;
    // Leave pinch-zoomed pages alone: there the swipe is panning.
    if (!start || (window.visualViewport?.scale ?? 1) > 1.05) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  };

  const download = () => {
    if (!tab) return;
    const a = document.createElement('a');
    a.href = tab.url;
    a.download = tab.name;
    a.click();
    if (tab.url === profile.resume) markQuest('downloadResume');
  };

  return (
    <div className="docviewer">
      <div className="docviewer-toolbar">
        <button onClick={() => setZoom((z) => Math.min(4, z * 1.2))} disabled={!tab}>
          Zoom In
        </button>
        <button onClick={() => setZoom((z) => Math.max(0.3, z / 1.2))} disabled={!tab}>
          Zoom Out
        </button>
        <button onClick={download} disabled={!tab}>
          Download
        </button>
        {canStep && (
          <>
            <button onClick={() => step(-1)} title="Previous Image (Left Arrow)" aria-label="Previous Image">
              <span className="nav-arrow is-back" aria-hidden /> <span className="docviewer-label">Previous</span>
            </button>
            <button onClick={() => step(1)} title="Next Image (Right Arrow)" aria-label="Next Image">
              <span className="docviewer-label">Next</span> <span className="nav-arrow is-forward" aria-hidden />
            </button>
            <span className="docviewer-count">
              {index + 1} of {siblings.length}
            </span>
          </>
        )}
      </div>
      {tabs.length > 0 && (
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
      <div className="docviewer-content" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {!tab && <p className="docviewer-empty">Open a document from My Documents to view it here.</p>}
        {tab?.ext === 'pdf' && <PdfPages url={tab.url} zoom={zoom} />}
        {tab && IMAGE_EXTS.includes(tab.ext) && (
          <img className="docviewer-image" src={tab.url} alt={tab.name} style={{ transform: `scale(${zoom})` }} />
        )}
        {tab && VIDEO_EXTS.includes(tab.ext) && (
          <video className="docviewer-image" src={tab.url} aria-label={tab.name} controls autoPlay muted loop playsInline />
        )}
        {tab && tab.ext !== 'pdf' && !IMAGE_EXTS.includes(tab.ext) && !VIDEO_EXTS.includes(tab.ext) && (
          <button onClick={download}>Download {tab.name}</button>
        )}
      </div>
    </div>
  );
}
