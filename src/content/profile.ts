import cms from './cms.json';

export interface Job {
  company: string;
  role: string;
  team?: string;
  dates: string;
  /** "Full-time offer extended" and friends, shown as a green badge. */
  outcome?: string;
  /** One-line version for timelines and the 2004 homepage. */
  summary: string;
  bullets: string[];
}

export interface Stat {
  value: string;
  label: string;
}

export interface Profile {
  name: string;
  shortName: string;
  photo: string;
  email: string;
  /** Keyed by the lowercased link label in Sanity's Contact > Links. */
  links: { github: string; linkedin: string; spotify: string };
  /** Always /assets/documents/resume.pdf (downloaded from Sanity at build time). */
  resume: string;
  headline: string;
  tagline: string;
  intro: string;
  stats: Stat[];
  /** One-sentence education line for timelines. */
  education: string;
  school: {
    name: string;
    degree: string;
    graduation: string;
    gpa: string;
    coursework: string[];
    honors: string[];
  };
  experience: Job[];
  certifications: { name: string; file: string }[];
  leadership: string;
  hobbies: string[];
  skills: Record<string, string[]>;
}

/** Edited in Sanity; snapshotted into cms.json at build time by scripts/fetch-sanity.mjs. */
export const profile = cms.profile as Profile;
