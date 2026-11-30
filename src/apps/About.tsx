import { profile } from '../content/profile';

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
              <a href={c.file} target="_blank" rel="noreferrer">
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
        <a className="xp-link-button" href={profile.resume} download>
          Download Resume
        </a>
      </div>
    </article>
  );
}
