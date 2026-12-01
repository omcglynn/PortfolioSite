import { Suspense } from 'react';
import { Rnd } from 'react-rnd';
import { apps, appComponent } from '../apps/registry';
import { activeWindowId, useWindows, type WindowState } from '../store/windows';
import { useIsMobile } from '../lib/useIsMobile';
import { WindowErrorBoundary } from './WindowErrorBoundary';

export function Window({ win }: { win: WindowState }) {
  const isActive = useWindows((s) => activeWindowId(s.windows, s.desktopFocused) === win.id);
  const { focus, close, minimize, toggleMaximize, setBounds } = useWindows.getState();
  const isMobile = useIsMobile();
  const app = apps[win.appId];
  if (!app) return null;

  const App = appComponent(win.appId);
  const body = (
    <WindowErrorBoundary title={win.title} onClose={() => close(win.id)}>
      <Suspense fallback={<div className="app-loading" />}>
        <App windowId={win.id} args={win.args} />
      </Suspense>
    </WindowErrorBoundary>
  );

  if (app.frameless) {
    return (
      <div
        className="xp-frameless"
        style={{ zIndex: win.z, display: win.minimized ? 'none' : undefined }}
        onMouseDown={() => focus(win.id)}
      >
        {body}
      </div>
    );
  }

  const resizable = app.resizable !== false;
  const maximized = (win.maximized && resizable) || isMobile;
  const state = `${isActive ? ' is-active' : ' is-inactive'}${maximized ? ' is-maximized' : ''}`;

  return (
    <Rnd
      className="xp-window-frame"
      style={{ zIndex: win.z, display: win.minimized ? 'none' : undefined }}
      size={maximized ? { width: '100%', height: '100%' } : { width: win.width, height: win.height }}
      position={maximized ? { x: 0, y: 0 } : { x: win.x, y: win.y }}
      minWidth={260}
      minHeight={160}
      bounds="parent"
      dragHandleClassName="title-bar"
      cancel=".title-bar-controls"
      disableDragging={maximized}
      enableResizing={!maximized && resizable}
      onMouseDown={() => focus(win.id)}
      onTouchStart={() => focus(win.id)}
      onDragStop={(_, d) => setBounds(win.id, { x: Math.round(d.x), y: Math.round(d.y) })}
      onResizeStop={(_, __, ref, ___, pos) =>
        setBounds(win.id, { width: ref.offsetWidth, height: ref.offsetHeight, x: Math.round(pos.x), y: Math.round(pos.y) })
      }
    >
      <section className={`window xp-window${state}`} role="dialog" aria-label={win.title}>
        <div className="title-bar" onDoubleClick={() => !isMobile && resizable && toggleMaximize(win.id)}>
          <img className="title-bar-icon" src={win.icon} alt="" draggable={false} />
          <div className="title-bar-text">{win.title}</div>
          <div className="title-bar-controls">
            <button aria-label="Minimize" onClick={() => minimize(win.id)} />
            {!isMobile && (
              <button
                aria-label={win.maximized && resizable ? 'Restore' : 'Maximize'}
                disabled={!resizable}
                onClick={() => toggleMaximize(win.id)}
              />
            )}
            <button aria-label="Close" onClick={() => close(win.id)} />
          </div>
        </div>
        <div className="window-body xp-window-body">{body}</div>
      </section>
    </Rnd>
  );
}
