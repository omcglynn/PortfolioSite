import { useEffect, useState, type MouseEvent } from 'react';
import { profile } from '../../content/profile';
import { projects } from '../../content/projects';

const LOGIN = 'omcglynn';
const CACHE_KEY = 'xp-portfolio:github';
const CACHE_MS = 30 * 60 * 1000;

interface User {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  location: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  html_url: string;
}
interface Repo {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  pushed_at: string;
}
interface Data {
  user: User;
  repos: Repo[];
}

/** If the API is unreachable or rate limited, show the repos linked from the projects instead. */
function fallback(): Data {
  const repos: Repo[] = projects
    .filter((p) => p.code?.includes(`github.com/${LOGIN}/`))
    .map((p) => ({
      name: p.code!.split('/').pop()!,
      html_url: p.code!,
      description: p.summary,
      language: null,
      stargazers_count: 0,
      forks_count: 0,
      fork: false,
      pushed_at: '',
    }));
  repos.push({
    name: 'PortfolioSite',
    html_url: `https://github.com/${LOGIN}/PortfolioSite`,
    description: 'This website. Windows XP in React.',
    language: 'TypeScript',
    stargazers_count: 0,
    forks_count: 0,
    fork: false,
    pushed_at: '',
  });
  return {
    user: {
      login: LOGIN,
      name: profile.name,
      avatar_url: profile.photo,
      bio: null,
      location: null,
      public_repos: repos.length,
      followers: 0,
      following: 0,
      created_at: '',
      html_url: profile.links.github,
    },
    repos,
  };
}

async function load(): Promise<{ data: Data; live: boolean }> {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? 'null');
    if (cached && Date.now() - cached.at < CACHE_MS) return { data: cached.data, live: true };
  } catch {
    /* no cache */
  }
  const get = (path: string) =>
    fetch(`https://api.github.com/${path}`, { headers: { Accept: 'application/vnd.github+json' } }).then((r) =>
      r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`)),
    );
  const [user, repos] = await Promise.all([get(`users/${LOGIN}`), get(`users/${LOGIN}/repos?sort=pushed&per_page=100`)]);
  const data: Data = { user, repos };
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* fine */
  }
  return { data, live: true };
}

const fmtDate = (iso: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
};

/**
 * Owen's GitHub profile, drawn as a 2008-era GitHub page from the public API.
 * Repo links open real GitHub in a new tab (github.com refuses to load in frames).
 */
export function GitHubPage({ onStatus }: { onStatus: (s: string) => void }) {
  const [state, setState] = useState<{ data: Data; live: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;
    onStatus('Opening page https://api.github.com/users/omcglynn...');
    load()
      .catch(() => ({ data: fallback(), live: false }))
      .then((s) => {
        if (cancelled) return;
        setState(s);
        onStatus('Done');
      });
    return () => {
      cancelled = true;
    };
  }, [onStatus]);

  if (!state) return <div className="gh2008 gh2008-loading">Loading...</div>;
  const { user, repos } = state.data;
  const own = repos.filter((r) => !r.fork);
  const forks = repos.filter((r) => r.fork);
  const hover = (url: string) => ({
    onMouseEnter: () => onStatus(url),
    onMouseLeave: () => onStatus('Done'),
    onClick: (e: MouseEvent) => e.stopPropagation(),
  });

  return (
    <div className="gh2008">
      <div className="gh2008-top">
        <span className="gh2008-logo">
          git<b>hub</b>
        </span>
        <span className="gh2008-tag">Social Coding</span>
      </div>
      <div className="gh2008-body">
        <div className="gh2008-profile">
          <img src={user.avatar_url} alt="" width={80} height={80} />
          <div>
            <h1>
              {user.login} <span>({user.name ?? profile.name})</span>
            </h1>
            {user.bio && <p>{user.bio}</p>}
            <table className="gh2008-vcard">
              <tbody>
                {user.location && (
                  <tr>
                    <th>Location:</th>
                    <td>{user.location}</td>
                  </tr>
                )}
                {user.created_at && (
                  <tr>
                    <th>Member Since:</th>
                    <td>{fmtDate(user.created_at)}</td>
                  </tr>
                )}
                <tr>
                  <th>Public Repos:</th>
                  <td>{user.public_repos}</td>
                </tr>
                {state.live && (
                  <tr>
                    <th>Followers:</th>
                    <td>
                      {user.followers} followers, following {user.following}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            <a href={user.html_url} target="_blank" rel="noopener" {...hover(user.html_url)}>
              View full profile on GitHub.com &raquo;
            </a>
          </div>
        </div>
        {!state.live && (
          <p className="gh2008-notice">GitHub is busy right now, so this is a saved copy of the page.</p>
        )}
        <h2>
          Public Repositories <span>({own.length})</span>
        </h2>
        <ul className="gh2008-repos">
          {own.map((r) => (
            <li key={r.name}>
              <div className="gh2008-repo-meta">
                {r.language && <span>{r.language}</span>}
                {state.live && (
                  <>
                    <span>&#9733; {r.stargazers_count}</span>
                    <span>forks {r.forks_count}</span>
                  </>
                )}
              </div>
              <a href={r.html_url} target="_blank" rel="noopener" {...hover(r.html_url)}>
                {r.name}
              </a>
              {r.description && <p>{r.description}</p>}
              {r.pushed_at && <p className="gh2008-updated">Last updated {fmtDate(r.pushed_at)}</p>}
            </li>
          ))}
        </ul>
        {forks.length > 0 && (
          <>
            <h2>
              Forks <span>({forks.length})</span>
            </h2>
            <ul className="gh2008-repos is-forks">
              {forks.map((r) => (
                <li key={r.name}>
                  <a href={r.html_url} target="_blank" rel="noopener" {...hover(r.html_url)}>
                    {r.name}
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
