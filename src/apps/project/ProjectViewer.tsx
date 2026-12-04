import { useState } from 'react';
import { projects, type Project, type Screenshot } from '../../content/projects';
import { launch, openFile } from '../../lib/launch';
import { isMobileNow, useIsMobile } from '../../lib/useIsMobile';
import { StatusBar } from '../../components/ui/StatusBar';
import type { AppProps } from '../types';
import './project.css';

const PROJECTS_PATH = 'C:\\Documents and Settings\\Owen\\My Projects';
const srcOf = (s: Screenshot) => (typeof s === 'string' ? s : s.src);
const fileName = (s: Screenshot) => decodeURIComponent(srcOf(s).split(/[?#]/)[0].split('/').pop() ?? srcOf(s));
/** Sanity names uploads by content hash, which is noise in the status bar. */
const statusName = (s: Screenshot) => (/^[0-9a-f]{20,}/.test(fileName(s)) ? 'Picture' : fileName(s));

/** A screenshot, or a demo clip playing muted and looping in its place. */
function Shot({ shot, alt, thumb }: { shot: Screenshot; alt: string; thumb?: boolean }) {
  if (typeof shot === 'string') return <img src={shot} alt={alt} loading={thumb ? 'lazy' : undefined} draggable={thumb ? false : undefined} />;
  return <video src={shot.src} poster={shot.poster} aria-label={alt} muted loop playsInline autoPlay={!thumb} preload="metadata" />;
}
const openUrl = (url: string) => window.open(url, '_blank', 'noopener');

function TaskPane({ project, shot }: { project: Project; shot?: Screenshot }) {
  const paper = project.story?.link?.href;
  return (
    <aside className="explorer-tasks project-tasks">
      <section className="is-special">
        <h3>Project Tasks</h3>
        <ul>
          {project.live && (
            <li>
              <button onClick={() => openUrl(project.live!)}>
                <img src="/assets/images/ie/earth.png" alt="" /> Visit the live site
              </button>
            </li>
          )}
          {project.code && (
            <li>
              <button onClick={() => openUrl(project.code!)}>
                <img src="/assets/images/icons/github.png" alt="" /> View the source code
              </button>
            </li>
          )}
          {paper && (
            <li>
              <button onClick={() => openFile(paper)}>
                <img src="/assets/images/icons/docViewer.png" alt="" /> {project.story!.link!.label}
              </button>
            </li>
          )}
          {shot && (
            <li>
              <button onClick={() => openFile(srcOf(shot), fileName(shot))}>
                <img src="/assets/images/icons/myPics.png" alt="" /> Open this picture
              </button>
            </li>
          )}
        </ul>
      </section>
      <section>
        <h3>Built With</h3>
        <div className="project-badges">
          {project.stack.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      </section>
      <section>
        <h3>Other Places</h3>
        <ul>
          <li>
            <button onClick={() => launch('about')}>
              <img src="/assets/images/icons/about-me.png" alt="" /> About Owen
            </button>
          </li>
          <li>
            <button onClick={() => launch('contact')}>
              <img src="/assets/images/icons/contact.png" alt="" /> Contact Owen
            </button>
          </li>
        </ul>
      </section>
      <section>
        <h3>Details</h3>
        <p>
          <b>{project.name}</b>
          <br />
          {project.type}
          {project.role && (
            <>
              <br />
              Role: {project.role}
            </>
          )}
          {project.year && (
            <>
              <br />
              Year: {project.year}
            </>
          )}
          {!project.code && project.codeNote && (
            <>
              <br />
              {project.codeNote}
            </>
          )}
        </p>
      </section>
    </aside>
  );
}

/** Explorer's Filmstrip view: big preview, round prev/next buttons, a strip of thumbnails. */
function Filmstrip({ project, index, setIndex }: { project: Project; index: number; setIndex: (i: number) => void }) {
  const shots = project.screenshots;
  if (!shots.length) {
    return (
      <div className="filmstrip-preview is-empty">
        <img src={project.icon} alt="" width={48} height={48} />
        <span>No preview available</span>
      </div>
    );
  }
  const step = (d: number) => setIndex((index + d + shots.length) % shots.length);
  return (
    <>
      <div
        className="filmstrip-preview"
        onDoubleClick={() => openFile(srcOf(shots[index]), fileName(shots[index]))}
        // Phones treat a double-tap as zoom, so a single tap opens the picture there.
        onClick={(e) => isMobileNow() && e.detail === 1 && openFile(srcOf(shots[index]), fileName(shots[index]))}
      >
        <Shot shot={shots[index]} alt={`${project.name} screenshot ${index + 1}`} />
      </div>
      {shots.length > 1 && (
        <>
          <div className="filmstrip-nav">
            <button aria-label="Previous Image" title="Previous Image" onClick={() => step(-1)}>
              <span className="nav-arrow is-back" aria-hidden />
            </button>
            <button aria-label="Next Image" title="Next Image" onClick={() => step(1)}>
              <span className="nav-arrow is-forward" aria-hidden />
            </button>
          </div>
          <ul className="filmstrip-strip">
            {shots.map((s, i) => (
              <li key={srcOf(s)}>
                <button
                  className={i === index ? 'is-selected' : undefined}
                  title={fileName(s)}
                  onClick={() => setIndex(i)}
                  onDoubleClick={() => openFile(srcOf(s), fileName(s))}
                >
                  <Shot shot={s} alt="" thumb />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

/** Each project as an Explorer folder in Filmstrip view, with its story under the pictures. */
export function ProjectViewer({ args }: AppProps) {
  const project = projects.find((p) => p.id === args?.project);
  const [index, setIndex] = useState(0);
  const isMobile = useIsMobile();
  if (!project) return <p>This project could not be found.</p>;
  const shot = project.screenshots[index];

  return (
    <div className="explorer project-folder">
      <div className="explorer-menubar" aria-hidden>
        {['File', 'Edit', 'View', 'Favorites', 'Tools', 'Help'].map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
      <div className="explorer-address">
        <span>Address</span>
        <div className="explorer-address-field">
          <img src="/assets/images/icons/projects.png" alt="" />
          <span>
            {PROJECTS_PATH}\{project.name}
          </span>
        </div>
      </div>
      <div className="explorer-main">
        {!isMobile && <TaskPane project={project} shot={shot} />}
        <div className="project-pane">
          <Filmstrip project={project} index={index} setIndex={setIndex} />
          <article className="project-story">
            <h2>{project.tagline}</h2>
            <p>{project.summary}</p>
            {project.highlights.length > 0 && (
              <ul>
                {project.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            )}
            {project.story && <p className="project-background">{project.story.text}</p>}
            {isMobile && (
              <div className="project-mobile-actions">
                {project.live && <button onClick={() => openUrl(project.live!)}>Visit site</button>}
                {project.code && <button onClick={() => openUrl(project.code!)}>View code</button>}
                {project.story?.link && (
                  <button onClick={() => openFile(project.story!.link!.href)}>{project.story.link.label}</button>
                )}
              </div>
            )}
          </article>
        </div>
      </div>
      <StatusBar
        fields={[
          shot ? `${statusName(shot)} (${index + 1} of ${project.screenshots.length})` : '0 pictures',
          'My Projects',
        ]}
      />
    </div>
  );
}
