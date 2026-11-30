import { useState } from 'react';
import { projects } from '../../content/projects';
import type { AppProps } from '../types';
import { openFile } from '../../lib/launch';

export function ProjectViewer({ args }: AppProps) {
  const project = projects.find((p) => p.id === args?.project);
  const [shot, setShot] = useState(0);
  if (!project) return <p>This project could not be found.</p>;

  return (
    <article className="doc">
      <h1>{project.title}</h1>
      <p>{project.summary}</p>

      {project.screenshots.length > 0 && (
        <figure className="doc-gallery">
          <img src={project.screenshots[shot]} alt={`${project.name} screenshot ${shot + 1}`} />
          <figcaption>
            {project.screenshots.length > 1 && (
              <>
                <button onClick={() => setShot((shot - 1 + project.screenshots.length) % project.screenshots.length)}>
                  &lt; Back
                </button>
                <span>
                  {shot + 1} of {project.screenshots.length}
                </span>
                <button onClick={() => setShot((shot + 1) % project.screenshots.length)}>Next &gt;</button>
              </>
            )}
              <button onClick={() => openFile(project.screenshots[shot])}>Open in DocViewer</button>
            </figcaption>
        </figure>
      )}

      {project.story && (
        <p>
          {project.story.text}{' '}
          {project.story.link && (
            <a
              href={project.story.link.href}
              onClick={(e) => {
                e.preventDefault();
                openFile(project.story!.link!.href);
              }}
            >
              {project.story.link.label}
            </a>
          )}
        </p>
      )}

      {project.features.length > 0 && (
        <fieldset>
          <legend>Key Features</legend>
          <ul>
            {project.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </fieldset>
      )}

      <fieldset>
        <legend>Tech Stack</legend>
        <ul className="tag-list">
          {project.stack.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </fieldset>

      <div className="doc-actions">
        {project.code ? (
          <a className="xp-link-button" href={project.code} target="_blank" rel="noreferrer">
            View Code
          </a>
        ) : (
          project.codeNote && <p className="doc-note">{project.codeNote}</p>
        )}
      </div>
    </article>
  );
}
