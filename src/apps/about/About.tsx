import { profile } from '../../content/profile';
import { openFile } from '../../lib/launch';

/** Local files open in the site's own viewers instead of a new browser tab. */
const viewIn = (url: string) => (e: React.MouseEvent) => {
  e.preventDefault();
  openFile(url);
};

export function About() {
  return (
    <article className="doc">
      <header className="doc-hero">
        <img src={profile.photo} alt={`${profile.name}`} className="doc-avatar" />
        <div>
          <h1>About {profile.name}</h1>
          <p>{profile.intro}</p>
        </div>
      </header>

      <fieldset>
        <legend>Education</legend>
        <p>{profile.education}</p>
      </fieldset>

      <fieldset>
        <legend>Professional Experience</legend>
        {profile.experience.map((job) => (
          <section key={job.company} className="doc-entry">
            <h3>
              {job.company} <small>({job.dates})</small>
            </h3>
            {job.note && <p className="doc-note">{job.note}</p>}
            <p>{job.summary}</p>
          </section>
        ))}
      </fieldset>

      <fieldset>
        <legend>Certifications</legend>
        <ul>
          {profile.certifications.map((c) => (
            <li key={c.name}>
              <a href={c.file} onClick={viewIn(c.file)}>
                {c.name}
              </a>
            </li>
          ))}
        </ul>
      </fieldset>

      <fieldset>
        <legend>Leadership</legend>
        <p>{profile.leadership}</p>
      </fieldset>

      <fieldset>
        <legend>Skills</legend>
        <div className="doc-skills">
          {Object.entries(profile.skills).map(([group, items]) => (
            <div key={group}>
              <h4>{group}</h4>
              <ul className="tag-list">
                {items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </fieldset>

      <div className="doc-actions">
        <a className="xp-link-button" href={profile.links.github} target="_blank" rel="noreferrer">
          GitHub
        </a>
        <a className="xp-link-button" href={profile.links.linkedin} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        <a className="xp-link-button" href="/assets/contactinfo.md" onClick={viewIn('/assets/contactinfo.md')}>
          Contact Info
        </a>
        <a className="xp-link-button" href={profile.resume} onClick={viewIn(profile.resume)}>
          View Resume
        </a>
      </div>
    </article>
  );
}
