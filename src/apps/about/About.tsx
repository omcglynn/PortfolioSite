import type { MouseEvent } from 'react';
import { profile } from '../../content/profile';
import { openFile } from '../../lib/launch';
import { useWindows } from '../../store/windows';
import { Tabs } from '../../components/ui/Tabs';
import { DialogButtons } from '../../components/ui/DialogButtons';
import type { AppProps } from '../types';
import './about.css';

/** Local files open in the site's own viewers instead of a new browser tab. */
const viewIn = (url: string) => (e: MouseEvent) => {
  e.preventDefault();
  openFile(url);
};

function General() {
  return (
    <div className="about-general">
      <div className="about-photo">
        <img src={profile.photo} alt={profile.name} />
      </div>
      <div className="about-system">
        <p>System:</p>
        <p className="about-indent">
          Computer Science &amp; Mathematics
          <br />
          Minor in Japanese
          <br />
          Class of 2027
        </p>
        <p>Registered to:</p>
        <p className="about-indent">
          <b>{profile.name}</b>
          <br />
          University of Massachusetts Amherst
          <br />
          4.0 Major GPA, 3.99 Overall
        </p>
        <p>Interests:</p>
        <p className="about-indent">Full-stack development, data analysis, AI/ML</p>
      </div>
      <fieldset className="about-intro">
        <legend>About</legend>
        <p>{profile.intro}</p>
      </fieldset>
    </div>
  );
}

function Experience() {
  return (
    <>
      {profile.experience.map((job) => (
        <fieldset key={job.company}>
          <legend>{job.company}</legend>
          <dl className="xp-props">
            <dt>Dates:</dt>
            <dd>{job.dates}</dd>
            {job.note && (
              <>
                <dt>Clearance:</dt>
                <dd>{job.note}</dd>
              </>
            )}
          </dl>
          <hr className="xp-sep" />
          <p>{job.summary}</p>
        </fieldset>
      ))}
      <fieldset>
        <legend>Leadership</legend>
        <p>{profile.leadership}</p>
      </fieldset>
    </>
  );
}

/** Skills shown like Device Manager: categories with their devices. */
function Skills() {
  return (
    <>
      <p>The following skills are installed on this computer:</p>
      <ul className="tree-view about-tree">
        <li>
          <b>OWEN-PC</b>
          <ul>
            {Object.entries(profile.skills).map(([group, items]) => (
              <li key={group}>
                <details open>
                  <summary>{group}</summary>
                  <ul>
                    {items.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        </li>
      </ul>
    </>
  );
}

function Certifications() {
  return (
    <>
      <fieldset>
        <legend>Certifications</legend>
        <ul className="xp-listbox">
          {profile.certifications.map((c) => (
            <li key={c.name}>
              <a className="xp-link" href={c.file} onClick={viewIn(c.file)}>
                {c.name}
              </a>
            </li>
          ))}
        </ul>
      </fieldset>
      <fieldset>
        <legend>Education</legend>
        <p>{profile.education}</p>
      </fieldset>
    </>
  );
}

/** "About me" as XP's System Properties dialog. */
export function About({ windowId }: AppProps) {
  const close = useWindows((s) => s.close);
  return (
    <div className="xp-dialog">
      <Tabs
        tabs={[
          { id: 'general', label: 'General', content: <General /> },
          { id: 'experience', label: 'Experience', content: <Experience /> },
          { id: 'skills', label: 'Skills', content: <Skills /> },
          { id: 'certs', label: 'Certifications', content: <Certifications /> },
        ]}
      />
      <DialogButtons>
        <button onClick={viewIn(profile.resume)}>Resume...</button>
        <button onClick={viewIn('/assets/contactinfo.md')}>Contact Info...</button>
        <button onClick={() => close(windowId)}>OK</button>
      </DialogButtons>
    </div>
  );
}
