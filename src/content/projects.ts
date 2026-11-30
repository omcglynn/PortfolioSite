import cms from './cms.json';

/** A picture URL, or a short demo clip that plays muted and looping. */
export type Screenshot = string | { type: 'video'; src: string; poster?: string };

export interface Project {
  id: string;
  name: string;
  title: string;
  /** Shown as "Type of project" in the Properties dialog. */
  type: string;
  icon: string;
  summary: string;
  story?: { text: string; link?: { label: string; href: string } };
  features: string[];
  stack: string[];
  screenshots: Screenshot[];
  code?: string;
  codeNote?: string;
  /** One punchy line shown as the headline of the project window. */
  tagline: string;
  /** Short results-focused bullets, shown under the headline. */
  highlights: string[];
  /** Live site or demo. */
  live?: string;
  role?: string;
  year?: string;
  /** Explorer "group" on the desktop/start menu: real work vs class and hackathon projects. */
  kind?: 'featured' | 'project' | 'paper';
  /** Set to false in the CMS to keep the project off the desktop (it stays in the Start menu). */
  showOnDesktop?: boolean;
}

/** Edited in Sanity; snapshotted into cms.json at build time by scripts/fetch-sanity.mjs. */
export const projects = cms.projects as Project[];
