import { useState, type ReactNode } from 'react';
import { profile } from '../../content/profile';
import { projects } from '../../content/projects';
import { launch, openFile } from '../../lib/launch';
import type { AppProps } from '../types';
import './about.css';

type Section = 'welcome' | 'experience' | 'projects' | 'skills' | 'offclock';

const SECTIONS: { id: Section; label: string }[] = [
  { id: 'welcome', label: 'Welcome' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'offclock', label: 'Off the clock' },
];

const openProject = (id: string) => launch('project', { project: id });

function Welcome({ go }: { go: (s: Section) => void }) {
  return (
    <>
      <h2>{profile.tagline}</h2>
      <p>{profile.intro}</p>
      <div className="tour-stats">
        {profile.stats.map((s) => (
          <div key={s.label} className="tour-stat">
            <b>{s.value}</b>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
      <h3>Latest</h3>
      <Timeline jobs={profile.experience.slice(0, 1)} />
      <p className="tour-next">
        <button className="tour-link" onClick={() => go('experience')}>
          See all my experience
        </button>
        <button className="tour-link" onClick={() => go('projects')}>
          Browse my projects
        </button>
      </p>
    </>
  );
}

function Timeline({ jobs, full }: { jobs: typeof profile.experience; full?: boolean }) {
  return (
    <ol className="tour-timeline">
      {jobs.map((job) => (
        <li key={job.company}>
          <div className="tour-job-head">
            <b>{job.company}</b>
            <span>
              {job.role} &middot; {job.dates}
            </span>
            {job.outcome && <em>{job.outcome}</em>}
          </div>
          {full ? (
            <>
              {job.team && <div className="tour-job-team">{job.team}</div>}
              <ul>
                {job.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </>
          ) : (
            <p>{job.summary}</p>
          )}
        </li>
      ))}
    </ol>
  );
}

function Experience() {
  const s = profile.school;
  return (
    <>
      <h2>Where I've worked</h2>
      <p>Three summers, three internships, three offers to come back.</p>
      <Timeline jobs={profile.experience} full />
      <h3>Education</h3>
      <div className="tour-school">
        <b>{s.name}</b>
        <span>
          {s.degree} &middot; {s.graduation} &middot; GPA {s.gpa}
        </span>
        <span>Honors: {s.honors.join(', ')}</span>
        <span>Coursework: {s.coursework.join(', ')}</span>
      </div>
    </>
  );
}

function Projects() {
  return (
    <>
      <h2>Things I've built</h2>
      <p>Click a project to open it.</p>
      <ul className="tour-projects">
        {projects.map((p) => (
          <li key={p.id}>
            <button onClick={() => openProject(p.id)}>
              <img src={p.icon} alt="" width={48} height={48} draggable={false} />
              <span>
                <b>{p.name}</b>
                <span>{p.tagline}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Skills() {
  return (
    <>
      <h2>What I work with</h2>
      {Object.entries(profile.skills).map(([group, items]) => (
        <div key={group} className="tour-skill-group">
          <h3>{group}</h3>
          <div className="tour-badges">
            {items.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
        </div>
      ))}
      <h3>Certifications</h3>
      <ul className="tour-certs">
        {profile.certifications.map((c) => (
          <li key={c.name}>
            <button className="tour-link" onClick={() => openFile(c.file)}>
              {c.name}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function OffTheClock() {
  return (
    <>
      <h2>When I'm not coding</h2>
      <p>{profile.leadership}</p>
      <div className="tour-badges is-big">
        {profile.hobbies.map((h) => (
          <span key={h}>{h}</span>
        ))}
      </div>
      <p>
        This site has a few surprises hidden in it. Check the quest list in My Computer, or type{' '}
        <code>help</code> in the Command Prompt.
      </p>
    </>
  );
}

/** "About me" as a Tour Windows XP-style welcome program. */
export function About(_: AppProps) {
  const [section, setSection] = useState<Section>('welcome');
  const pages: Record<Section, ReactNode> = {
    welcome: <Welcome go={setSection} />,
    experience: <Experience />,
    projects: <Projects />,
    skills: <Skills />,
    offclock: <OffTheClock />,
  };

  return (
    <div className="tour">
      <header className="tour-head">
        <img src={profile.photo} alt={profile.name} width={88} height={88} />
        <div>
          <h1>{profile.name}</h1>
          <p>{profile.headline}</p>
          <div className="tour-ctas">
            <button className="is-primary" onClick={() => setSection('projects')}>
              See my projects
            </button>
            <button onClick={() => openFile(profile.resume)}>View resume</button>
            <button onClick={() => launch('contact')}>Contact me</button>
          </div>
        </div>
      </header>
      <div className="tour-body">
        <nav className="tour-nav">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              className={s.id === section ? 'is-current' : undefined}
              onClick={() => setSection(s.id)}
            >
              {s.label}
            </button>
          ))}
        </nav>
        <main className="tour-main" key={section}>
          {pages[section]}
        </main>
      </div>
    </div>
  );
}
