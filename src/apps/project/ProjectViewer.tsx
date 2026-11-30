import { useState } from 'react';
import { projects, type Project } from '../../content/projects';
import { openFile } from '../../lib/launch';
import { useWindows } from '../../store/windows';
import { Tabs, type Tab } from '../../components/ui/Tabs';
import { DialogButtons } from '../../components/ui/DialogButtons';
import type { AppProps } from '../types';
import './project.css';

const fileName = (url: string) => decodeURIComponent(url.split('/').pop() ?? url);

function General({ project }: { project: Project }) {
  return (
    <>
      <div className="xp-prop-head">
        <img src={project.icon} alt="" />
        <input type="text" value={project.name} readOnly aria-label="Project name" />
      </div>
      <hr className="xp-sep" />
      <dl className="xp-props">
        <dt>Type of project:</dt>
        <dd>{project.type}</dd>
        <dt>Built with:</dt>
        <dd>{project.stack.join(', ')}</dd>
        <dt>Location:</dt>
        <dd>
          {project.code ? (
            <a className="xp-link" href={project.code} target="_blank" rel="noreferrer">
              {project.code.replace('https://', '')}
            </a>
          ) : (
            (project.codeNote ?? 'Private')
          )}
        </dd>
      </dl>
      <hr className="xp-sep" />
      <dl className="xp-props">
        <dt>Description:</dt>
        <dd>{project.summary}</dd>
      </dl>
      {project.story && (
        <>
          <hr className="xp-sep" />
          <dl className="xp-props">
            <dt>Background:</dt>
            <dd>
              {project.story.text}{' '}
              {project.story.link && (
                <a
                  className="xp-link"
                  href={project.story.link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    openFile(project.story!.link!.href);
                  }}
                >
                  {project.story.link.label}
                </a>
              )}
            </dd>
          </dl>
        </>
      )}
    </>
  );
}

function Features({ project }: { project: Project }) {
  return (
    <>
      <p>This project includes the following features:</p>
      <ul className="xp-listbox project-features">
        {project.features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
    </>
  );
}

/** Screenshots in a Picture and Fax Viewer style pane. */
function Screenshots({ project }: { project: Project }) {
  const [i, setI] = useState(0);
  const shots = project.screenshots;
  const url = shots[i];
  return (
    <div className="project-viewer">
      <div className="project-viewer-image">
        <img src={url} alt={`${project.name} screenshot ${i + 1}`} />
      </div>
      <div className="project-viewer-bar">
        <button disabled={shots.length < 2} onClick={() => setI((i - 1 + shots.length) % shots.length)}>
          Previous
        </button>
        <span>
          {fileName(url)} ({i + 1} of {shots.length})
        </span>
        <button disabled={shots.length < 2} onClick={() => setI((i + 1) % shots.length)}>
          Next
        </button>
        <button onClick={() => openFile(url)}>Open</button>
      </div>
    </div>
  );
}

/** Each project as an XP Properties dialog. */
export function ProjectViewer({ windowId, args }: AppProps) {
  const project = projects.find((p) => p.id === args?.project);
  const close = useWindows((s) => s.close);
  if (!project) return <p>This project could not be found.</p>;

  const tabs: Tab[] = [{ id: 'general', label: 'General', content: <General project={project} /> }];
  if (project.features.length) tabs.push({ id: 'features', label: 'Features', content: <Features project={project} /> });
  if (project.screenshots.length)
    tabs.push({ id: 'shots', label: 'Screenshots', content: <Screenshots project={project} /> });

  const primary = project.code ?? project.story?.link?.href;

  return (
    <div className="xp-dialog">
      <Tabs tabs={tabs} />
      <DialogButtons>
        {project.code && <button onClick={() => window.open(project.code, '_blank', 'noopener')}>View Code</button>}
        {!project.code && primary && <button onClick={() => openFile(primary)}>Open Paper</button>}
        <button onClick={() => close(windowId)}>OK</button>
      </DialogButtons>
    </div>
  );
}
