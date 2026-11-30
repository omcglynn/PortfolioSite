import data from '../generated/fileSystem.json';

export interface FileNode {
  type: 'file';
  name: string;
  path: string;
  ext: string;
  /** Picture, relative to /assets or an absolute URL (Sanity CDN). */
  thumb?: string;
  /** Where the file is served when it isn't under /assets (Sanity CDN, generated notes). */
  url?: string;
}
export interface FolderNode {
  type: 'folder';
  name: string;
  path: string;
  children: FsNode[];
}
export type FsNode = FileNode | FolderNode;

export const driveRoot = data.root as FolderNode;
export const recycleBinRoot = data.recycleBin as FolderNode;

/** URL for a path under public/assets; absolute URLs pass through. */
export const assetUrl = (path: string) => (/^(https?:)?\//.test(path) ? path : `/assets/${path}`);
export const fileUrl = (node: FileNode) => node.url ?? assetUrl(node.path);

export const IMAGE_EXTS = ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'];
export const TEXT_EXTS = ['txt', 'md', 'log', 'ini', 'cfg', 'conf'];
export const VIDEO_EXTS = ['mp4', 'webm'];

/** Find a folder by its path relative to `root` ('' is the root itself). */
export function findFolder(root: FolderNode, path: string): FolderNode | undefined {
  if (!path || path === root.path) return root;
  const rel = root.path && path.startsWith(root.path + '/') ? path.slice(root.path.length + 1) : path;
  let node: FolderNode | undefined = root;
  for (const part of rel.split('/')) {
    node = node?.children.find((c): c is FolderNode => c.type === 'folder' && c.name === part);
    if (!node) return undefined;
  }
  return node;
}

export function fileIcon(node: FsNode): string {
  if (node.type === 'folder') {
    if (node.name === 'My Pictures') return '/assets/images/icons/myPics.png';
    if (node.name === 'My Music') return '/assets/images/icons/myMusic.png';
    if (node.name === 'My Videos') return '/assets/images/icons/myVids.png';
    return '/assets/images/icons/my-documents.png';
  }
  if (IMAGE_EXTS.includes(node.ext)) return node.thumb ? assetUrl(node.thumb) : fileUrl(node);
  if (VIDEO_EXTS.includes(node.ext)) return '/assets/images/icons/myVids.png';
  if (node.ext === 'pdf') return '/assets/images/icons/docViewer.png';
  if (TEXT_EXTS.includes(node.ext)) return '/assets/images/icons/txt.png';
  return '/assets/images/icons/projects.png';
}

export function fileKind(node: FsNode): string {
  if (node.type === 'folder') return 'File Folder';
  if (IMAGE_EXTS.includes(node.ext)) return `${node.ext.toUpperCase()} Image`;
  if (node.ext === 'pdf') return 'PDF Document';
  if (VIDEO_EXTS.includes(node.ext)) return `${node.ext.toUpperCase()} Video`;
  if (node.ext === 'md') return 'Markdown Document';
  if (node.ext === 'txt') return 'Text Document';
  return `${node.ext.toUpperCase()} File`;
}
