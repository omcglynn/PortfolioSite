/** Small 16px tray/balloon icons drawn as crisp SVG (no icon fonts, no emoji). */

export function VolumeIcon({ muted }: { muted: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
      {/* speaker body */}
      <path d="M1 5h3l4-4h1v14H8l-4-4H1z" fill="#d9d9d9" stroke="#3b3b3b" strokeWidth="1" />
      <path d="M2 6h2v4H2z" fill="#9a9a9a" />
      {muted ? (
        <g>
          <circle cx="12" cy="11" r="3.5" fill="#fff" stroke="#c00" strokeWidth="1.5" shapeRendering="geometricPrecision" />
          <path d="M9.6 13.4l4.8-4.8" stroke="#c00" strokeWidth="1.5" shapeRendering="geometricPrecision" />
        </g>
      ) : (
        <g fill="none" stroke="#fff" strokeWidth="1" shapeRendering="geometricPrecision">
          <path d="M11 5.5a3.5 3.5 0 0 1 0 5" />
          <path d="M12.8 3.5a6.3 6.3 0 0 1 0 9" />
        </g>
      )}
    </svg>
  );
}

export function InfoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <defs>
        <radialGradient id="xp-info-g" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#8fc3ff" />
          <stop offset="1" stopColor="#1149c9" />
        </radialGradient>
      </defs>
      <circle cx="8" cy="8" r="7.25" fill="url(#xp-info-g)" stroke="#0a3192" strokeWidth="1" />
      <rect x="7" y="7" width="2" height="5" fill="#fff" shapeRendering="crispEdges" />
      <rect x="7" y="4" width="2" height="2" fill="#fff" shapeRendering="crispEdges" />
    </svg>
  );
}
