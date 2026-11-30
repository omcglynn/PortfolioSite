/* 22px Log Off / Turn Off tiles for the Start menu footer and session dialogs.
   Drawn as SVG because the project has no bitmap of them yet. */

export function LogOffIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden>
      <defs>
        <linearGradient id="lo-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd56b" />
          <stop offset="1" stopColor="#e89a1e" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="21" height="21" rx="3" fill="url(#lo-g)" stroke="#fff" />
      <path d="M7 5h7v12H7z" fill="none" stroke="#fff" strokeWidth="1.6" />
      <path d="M10 11h8M15.5 8.5 18 11l-2.5 2.5" fill="none" stroke="#fff" strokeWidth="1.6" />
    </svg>
  );
}

export function TurnOffIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden>
      <defs>
        <linearGradient id="to-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f57b5a" />
          <stop offset="1" stopColor="#c1270b" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="21" height="21" rx="3" fill="url(#to-g)" stroke="#fff" />
      <path d="M7.5 7.5a5 5 0 1 0 7 0" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M11 4.5v6" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function RestartIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden>
      <defs>
        <linearGradient id="rs-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fde62" />
          <stop offset="1" stopColor="#2e9a1a" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="21" height="21" rx="3" fill="url(#rs-g)" stroke="#fff" />
      <path d="M15.5 9a5 5 0 1 0 0 4" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16.5 5.5v4h-4" fill="none" stroke="#fff" strokeWidth="1.8" />
    </svg>
  );
}
