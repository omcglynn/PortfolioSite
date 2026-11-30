import { Rnd } from 'react-rnd';
import { apps } from '../apps/registry';
import { activeWindowId, useWindows, type WindowState } from '../store/windows';
import { useIsMobile } from '../lib/useIsMobile';

export function Window({ win }: { win: WindowState }) {
  const isActive = useWindows((s) => activeWindowId(s.windows) === win.id);
  const { focus, close, minimize, toggleMaximize, setBounds } = useWindows.getState();
  const isMobile = useIsMobile();
  const app = apps[win.appId];
  if (!app) return null;

  const maximized = win.maximized || isMobile;
  const App = app.component;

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
      enableResizing={!maximized}
      onMouseDown={() => focus(win.id)}
      onTouchStart={() => focus(win.id)}
      onDragStop={(_, d) => setBounds(win.id, { x: d.x, y: d.y })}
      onResizeStop={(_, __, ref, ___, pos) =>
        setBounds(win.id, { width: ref.offsetWidth, height: ref.offsetHeight, x: pos.x, y: pos.y })
      }
    >
      <section
        className={`window xp-window${isActive ? '' : ' is-inactive'}${maximized ? ' is-maximized' : ''}`}
        role="dialog"
        aria-label={win.title}
      >
        <div className="title-bar" onDoubleClick={() => !isMobile && toggleMaximize(win.id)}>
          <div className="title-bar-text">
            <img className="title-bar-icon" src={win.icon} alt="" draggable={false} />
            <span>{win.title}</span>
          </div>
          <div className="title-bar-controls">
            <button aria-label="Minimize" onClick={() => minimize(win.id)} />
            {!isMobile && (
              <button
                aria-label={win.maximized ? 'Restore' : 'Maximize'}
                onClick={() => toggleMaximize(win.id)}
              />
            )}
            <button aria-label="Close" onClick={() => close(win.id)} />
          </div>
        </div>
        <div className="window-body xp-window-body">
          <App windowId={win.id} args={win.args} />
        </div>
      </section>
    </Rnd>
  );
}
