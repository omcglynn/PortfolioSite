import { useEffect, useMemo, useState } from 'react';
import type { AppProps } from '../types';
import {
  driveRoot,
  recycleBinRoot,
  findFolder,
  fileIcon,
  fileKind,
  assetUrl,
  IMAGE_EXTS,
  type FolderNode,
  type FsNode,
} from '../../lib/fileSystem';
import { launch, openFile } from '../../lib/launch';
import { useWindows } from '../../store/windows';
import { useIsMobile } from '../../lib/useIsMobile';
import { StatusBar } from '../../components/ui/StatusBar';

const USER_HOME = 'C:\\Documents and Settings\\Owen';

interface ExplorerConfig {
  root: FolderNode;
  rootLabel: string;
  rootIcon: string;
  addressPrefix: string;
}

const CONFIGS: Record<string, ExplorerConfig> = {
  documents: {
    root: driveRoot,
    rootLabel: 'My Documents',
    rootIcon: '/assets/images/icons/my-documents.png',
    addressPrefix: `${USER_HOME}\\My Documents`,
  },
  trash: {
    root: recycleBinRoot,
    rootLabel: 'Recycle Bin',
    rootIcon: '/assets/images/icons/recycle-bin.png',
    addressPrefix: 'Recycle Bin',
  },
};

const sortNodes = (nodes: FsNode[]) =>
  [...nodes].sort(
    (a, b) =>
      Number(b.type === 'folder') - Number(a.type === 'folder') ||
      a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }),
  );

/** Path relative to the explorer's root, '' for the root itself. */
function relPath(root: FolderNode, node: FolderNode) {
  if (!root.path) return node.path;
  return node.path === root.path ? '' : node.path.slice(root.path.length + 1);
}

function ExplorerWindow({ windowId, args, config }: AppProps & { config: ExplorerConfig }) {
  const { root, rootLabel, rootIcon, addressPrefix } = config;
  const requested = args?.path ?? '';
  const [history, setHistory] = useState<string[]>([requested]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const setTitle = useWindows((s) => s.setTitle);

  // A Start menu or desktop shortcut can re-target an already-open window.
  // Each launch passes a fresh args object, so this runs once per shortcut click.
  useEffect(() => {
    if (history[index] !== requested) go(requested);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [args]);

  const path = history[index] ?? '';
  const folder = useMemo(
    () => findFolder(root, root.path ? (path ? `${root.path}/${path}` : '') : path) ?? root,
    [root, path],
  );
  const parts = path ? path.split('/') : [];
  const folderName = parts.at(-1) ?? rootLabel;

  useEffect(() => {
    setTitle(windowId, folderName);
    setSelected(null);
  }, [windowId, folderName, setTitle]);

  const go = (next: string) => {
    setHistory((h) => [...h.slice(0, index + 1), next]);
    setIndex(index + 1);
  };

  const openNode = (node: FsNode) => {
    if (node.type === 'folder') go(relPath(root, node));
    else openFile(assetUrl(node.path), node.name);
  };

  const children = sortNodes(folder.children);
  const selectedNode = children.find((c) => c.path === selected);

  return (
    <div className="explorer">
      <div className="explorer-menubar" aria-hidden>
        {['File', 'Edit', 'View', 'Favorites', 'Tools', 'Help'].map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
      <div className="explorer-toolbar">
        <button disabled={index === 0} onClick={() => setIndex(index - 1)}>
          <span className="nav-arrow is-back" aria-hidden /> Back
        </button>
        <button disabled={index >= history.length - 1} onClick={() => setIndex(index + 1)} aria-label="Forward">
          <span className="nav-arrow is-forward" aria-hidden />
        </button>
        <button disabled={!parts.length} onClick={() => go(parts.slice(0, -1).join('/'))}>
          <span className="nav-up" aria-hidden /> Up
        </button>
      </div>
      <div className="explorer-address">
        <span>Address</span>
        <div className="explorer-address-field">
          <img src={rootIcon} alt="" />
          <span>{[addressPrefix, ...parts].join('\\')}</span>
        </div>
      </div>
      <div className="explorer-main">
        {!isMobile && (
          <aside className="explorer-tasks">
            <section>
              <h3>Other Places</h3>
              <ul>
                {config.root === driveRoot ? (
                  <>
                    <li><button onClick={() => go('')}>My Documents</button></li>
                    <li><button onClick={() => go('My Pictures')}>My Pictures</button></li>
                    <li><button onClick={() => launch('quest')}>My Computer</button></li>
                    <li><button onClick={() => launch('recyclebin')}>Recycle Bin</button></li>
                  </>
                ) : (
                  <>
                    <li><button onClick={() => launch('explorer', { path: '' })}>My Documents</button></li>
                    <li><button onClick={() => launch('quest')}>My Computer</button></li>
                  </>
                )}
              </ul>
            </section>
            <section>
              <h3>Details</h3>
              {selectedNode ? (
                <p>
                  <b>{selectedNode.name}</b>
                  <br />
                  {fileKind(selectedNode)}
                </p>
              ) : (
                <p>
                  <b>{folderName}</b>
                  <br />
                  {children.length} object{children.length === 1 ? '' : 's'}
                </p>
              )}
            </section>
          </aside>
        )}
        <ul className="explorer-grid" onMouseDown={() => setSelected(null)}>
          {children.length === 0 && <li className="explorer-empty">This folder is empty.</li>}
          {children.map((node) => {
            const isImage = node.type === 'file' && IMAGE_EXTS.includes(node.ext);
            return (
              <li key={node.path}>
                <button
                  className={`explorer-item${selected === node.path ? ' is-selected' : ''}`}
                  title={node.name}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    setSelected(node.path);
                  }}
                  onClick={(e) => (isMobile || e.detail === 0) && openNode(node)}
                  onDoubleClick={() => !isMobile && openNode(node)}
                >
                  <img
                    className={isImage ? 'is-thumb' : undefined}
                    src={fileIcon(node)}
                    alt=""
                    loading="lazy"
                    draggable={false}
                  />
                  <span>{node.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <StatusBar
        fields={[
          selectedNode ? `Type: ${fileKind(selectedNode)}` : `${children.length} object${children.length === 1 ? '' : 's'}`,
          config.root === driveRoot ? 'My Computer' : 'Recycle Bin',
        ]}
      />
    </div>
  );
}

export const Explorer = (props: AppProps) => <ExplorerWindow {...props} config={CONFIGS.documents} />;
export const RecycleBin = (props: AppProps) => <ExplorerWindow {...props} config={CONFIGS.trash} />;
