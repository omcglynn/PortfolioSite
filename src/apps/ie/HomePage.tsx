import type { MouseEvent, ReactNode } from 'react';
import { profile } from '../../content/profile';
import { projects } from '../../content/projects';
import { launch, openFile } from '../../lib/launch';
import { GITHUB_URL } from './sites';

/** A visitor counter that only ever goes up, like the real ones. */
function hits() {
  const base = 13370 + Math.floor((Date.now() - Date.UTC(2026, 10, 30)) / 3.6e6);
  return String(Math.max(base, 13370)).padStart(7, '0');
}

function A({ children, onClick, href = '#' }: { children: ReactNode; onClick: () => void; href?: string }) {
  return (
    <a
      href={href}
      onClick={(e: MouseEvent) => {
        e.preventDefault();
        onClick();
      }}
    >
      {children}
    </a>
  );
}

/** owenmc.me as it would have looked in 2004: fixed 760px tables, Verdana, blue links. */
export function HomePage({ navigate }: { navigate: (url: string) => void }) {
  return (
    <div className="web2004">
      <table className="web2004-page" cellPadding={0} cellSpacing={0}>
        <tbody>
          <tr>
            <td colSpan={2} className="web2004-banner-cell">
              <div className="web2004-banner">
                <img src={profile.photo} alt="" width={64} height={64} />
                <div>
                  <h1>{profile.name}</h1>
                  <p>Computer Science &amp; Mathematics @ UMass Amherst</p>
                </div>
              </div>
            </td>
          </tr>
          <tr>
            <td className="web2004-nav">
              <b>Navigation</b>
              <ul>
                <li>
                  <A onClick={() => launch('about')}>About Me</A>
                </li>
                <li>
                  <A onClick={() => openFile(profile.resume)}>My Resume</A>
                </li>
                <li>
                  <A href={GITHUB_URL} onClick={() => navigate(GITHUB_URL)}>
                    My GitHub
                  </A>
                </li>
                <li>
                  <a href={profile.links.linkedin} target="_blank" rel="noopener">
                    LinkedIn
                  </a>
                </li>
                <li>
                  <A onClick={() => launch('contact')}>Sign my Guestbook!</A>
                </li>
              </ul>
              <b>Web Ring</b>
              <p className="web2004-small">
                &laquo; <A onClick={() => navigate('http://www.homestarrunner.com/')}>Prev</A> |{' '}
                <A onClick={() => navigate('http://www.spacejam.com/')}>Next</A> &raquo;
              </p>
              <div className="web2004-counter" title="Visitors">
                {hits()}
              </div>
              <p className="web2004-small">visitors since 2004</p>
            </td>
            <td className="web2004-main">
              <div className="web2004-marquee">
                <span>*** Welcome to my homepage!! *** Thanks for stopping by *** Please sign my guestbook ***</span>
              </div>
              <h2>Welcome!</h2>
              <p>{profile.intro}</p>
              <h2>My Projects</h2>
              <table className="web2004-projects" width="100%" cellPadding={4} cellSpacing={0}>
                <tbody>
                  {projects.map((p) => (
                    <tr key={p.id}>
                      <td width={36}>
                        <img src={p.icon} alt="" width={32} height={32} />
                      </td>
                      <td>
                        <A onClick={() => launch('project', { project: p.id })}>{p.title}</A>
                        <br />
                        <span className="web2004-small">{p.stack.join(', ')}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <h2>Experience</h2>
              <ul>
                {profile.experience.map((x) => (
                  <li key={x.company}>
                    <b>{x.company}</b> <span className="web2004-small">({x.dates})</span>
                  </li>
                ))}
              </ul>
              <hr />
              <p className="web2004-small web2004-center">
                Best viewed with Microsoft Internet Explorer 6.0 at 800x600.
                <br />
                Last updated 11/30/2026. &copy; {profile.name}. Under construction, always.
              </p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
