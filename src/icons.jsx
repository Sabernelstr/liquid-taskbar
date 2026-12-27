// Custom filled app icons. Every glyph is hand drawn SVG on a gradient
// tile with a gloss highlight, no outline icon font, no image files.
const GLYPHS = {
  browser: (
    <>
      <circle cx="24" cy="24" r="13.5" fill="none" stroke="#fff" strokeWidth="3.4" />
      <path d="M31.5 16.5 27 27l-10.5 4.5L21 21z" fill="#fff" />
      <circle cx="24" cy="24" r="2.4" fill="#0b3d91" />
    </>
  ),
  files: (
    <>
      <path d="M8 15.5A3.5 3.5 0 0 1 11.5 12h8l4 4.5h13A3.5 3.5 0 0 1 40 20v13.5A3.5 3.5 0 0 1 36.5 37h-25A3.5 3.5 0 0 1 8 33.5z" fill="#fff3cf" />
      <path d="M8 21.5h32v12A3.5 3.5 0 0 1 36.5 37h-25A3.5 3.5 0 0 1 8 33.5z" fill="#fff" />
      <path d="M8 21.5h32l-2.2 3H10.2z" fill="#f7b731" opacity="0.55" />
    </>
  ),
  mail: (
    <>
      <rect x="7" y="13" width="34" height="23" rx="4" fill="#fff" />
      <path d="M9 16.5 24 27l15-10.5" fill="none" stroke="#3b6fe0" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="36.5" cy="13.5" r="5" fill="#ff5a5f" stroke="#fff" strokeWidth="2" />
    </>
  ),
  music: (
    <>
      <circle cx="21" cy="24" r="13" fill="#2b1030" />
      <circle cx="21" cy="24" r="9.5" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.6" />
      <circle cx="21" cy="24" r="4.6" fill="#ff7ab6" />
      <circle cx="21" cy="24" r="1.6" fill="#fff" />
      <path d="M33 10v17.5" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M33 10c4 1 6.5 3.4 7 7-2.4-2-4.7-2.8-7-3z" fill="#fff" />
      <circle cx="29.5" cy="29" r="4" fill="#fff" />
    </>
  ),
  photos: (
    <>
      <rect x="8" y="10" width="32" height="28" rx="5" fill="#fff" />
      <circle cx="31.5" cy="18.5" r="3.6" fill="#ffb020" />
      <path d="M10 36 19.5 24l6 6.5L30 25l8 11z" fill="#1fa37a" />
      <path d="M10 36 19.5 24l3.4 3.7L16 36z" fill="#157a5c" />
    </>
  ),
  code: (
    <>
      <path d="M18 15 9.5 24 18 33" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M30 15l8.5 9L30 33" fill="none" stroke="#c9b8ff" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M27.5 12.5 20.5 35.5" stroke="#ffd166" strokeWidth="3.6" strokeLinecap="round" />
    </>
  ),
  chat: (
    <>
      <path d="M10 11h28a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H22l-9.5 7v-7H10a4 4 0 0 1-4-4V15a4 4 0 0 1 4-4z" fill="#fff" transform="translate(2 0)" />
      <circle cx="16" cy="23" r="2.7" fill="#0e9bb5" />
      <circle cx="24" cy="23" r="2.7" fill="#0e9bb5" />
      <circle cx="32" cy="23" r="2.7" fill="#ffb020" />
    </>
  ),
  settings: (
    <>
      <g fill="#e8edf5">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <rect key={a} x="21.4" y="7.5" width="5.2" height="9" rx="2.2" transform={`rotate(${a} 24 24)`} />
        ))}
        <circle cx="24" cy="24" r="11" />
      </g>
      <circle cx="24" cy="24" r="5.4" fill="#5b6b82" />
      <circle cx="24" cy="24" r="2.2" fill="#dbe4f0" />
    </>
  ),
  notes: (
    <>
      <path d="M13 7h16l7 7v27a2.5 2.5 0 0 1-2.5 2.5h-20A2.5 2.5 0 0 1 11 41V9.5A2.5 2.5 0 0 1 13 7z" fill="#fff" transform="translate(1 0)" />
      <path d="M29 7v8h8z" fill="#f2c94c" transform="translate(1 0)" />
      <path d="M17 22h14M17 28h14M17 34h9" stroke="#b7791f" strokeWidth="2.8" strokeLinecap="round" />
    </>
  ),
  camera: (
    <>
      <path d="M16 14l3-4h10l3 4h5a4 4 0 0 1 4 4v17a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4z" fill="#eef2f8" />
      <circle cx="24" cy="27" r="8.6" fill="#22304a" />
      <circle cx="24" cy="27" r="5.4" fill="#2f9be8" />
      <circle cx="21.8" cy="24.8" r="1.9" fill="#bfe9ff" />
      <circle cx="36.5" cy="20" r="1.8" fill="#ff5a5f" />
    </>
  ),
  calendar: (
    <>
      <rect x="8" y="11" width="32" height="29" rx="5" fill="#fff" />
      <path d="M8 16a5 5 0 0 1 5-5h22a5 5 0 0 1 5 5v5H8z" fill="#ff6a4d" />
      <path d="M16 7v8M32 7v8" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
      <text x="24" y="36.5" textAnchor="middle" fontSize="14" fontWeight="800" fill="#22304a" fontFamily="inherit">27</text>
    </>
  ),
  assistant: (
    <>
      <path d="M24 6c1.8 9.5 4.5 12.2 14 14-9.5 1.8-12.2 4.5-14 14-1.8-9.5-4.5-12.2-14-14 9.5-1.8 12.2-4.5 14-14z" fill="#fff" />
      <path d="M37 31c.8 4 1.9 5.1 6 6-4.1.9-5.2 2-6 6-.8-4-1.9-5.1-6-6 4.1-.9 5.2-2 6-6z" fill="#ffd166" />
    </>
  ),
};

export function AppIcon({ app, className = '' }) {
  return (
    <span
      className={`app-tile ${className}`}
      style={{ background: `linear-gradient(145deg, ${app.gradient[0]}, ${app.gradient[1]})` }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" aria-hidden="true">{GLYPHS[app.id] || GLYPHS.browser}</svg>
      <span className="app-tile-gloss" />
    </span>
  );
}

export function StartOrb() {
  return (
    <span className="lt-orb" aria-hidden="true">
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <defs>
          <linearGradient id="orb-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7ce0ff" /><stop offset="1" stopColor="#1b8fe0" />
          </linearGradient>
          <linearGradient id="orb-b" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3fb6ff" /><stop offset="1" stopColor="#0b5fd7" />
          </linearGradient>
        </defs>
        <path d="M2.5 5.8 12.6 4.4v8.2H2.5z" fill="url(#orb-a)" />
        <path d="M14.4 4.2 25.5 2.6v10H14.4z" fill="url(#orb-b)" />
        <path d="M2.5 14.4h10.1v8.2L2.5 21.2z" fill="url(#orb-b)" />
        <path d="M14.4 14.4h11.1v10l-11.1-1.6z" fill="url(#orb-a)" />
        <path d="M2.5 5.8 12.6 4.4v3L2.5 8.6zM14.4 4.2 25.5 2.6v3.2L14.4 7.2z" fill="#fff" opacity="0.35" />
      </svg>
    </span>
  );
}
