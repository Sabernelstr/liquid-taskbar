import { useMemo, useState } from 'react';
import {
  Check, Code2, Copy, Minus, Moon, Square, Sun, X,
} from 'lucide-react';
import LiquidTaskbar, { APPS, ALL_APPS } from './LiquidTaskbar.jsx';
import { AppIcon } from './icons.jsx';
import componentCode from './LiquidTaskbar.jsx?raw';
import taskbarCss from './taskbar.css?raw';
import iconsCode from './icons.jsx?raw';

const ACCENTS = [
  { name: 'Cobalt', value: '#2f9be8' },
  { name: 'Saucepin orange', value: '#ff6a2c' },
  { name: 'Ultraviolet', value: '#8b5cf6' },
  { name: 'Lagoon', value: '#14c8b4' },
  { name: 'Coral', value: '#ff5a76' },
];

const SCENES = [
  { id: 'aurora', name: 'Aurora' },
  { id: 'ember', name: 'Ember' },
  { id: 'meadow', name: 'Meadow' },
];

const SNAP_LAYOUTS = [
  { id: 'full', name: 'Full screen', cells: [[0, 0, 100, 100]] },
  { id: 'left', name: 'Left half', cells: [[0, 0, 50, 100], [50, 0, 50, 100]] },
  { id: 'right', name: 'Right half', cells: [[0, 0, 50, 100], [50, 0, 50, 100]] },
  { id: 'quarters', name: 'Quarters', cells: [[0, 0, 50, 50], [50, 0, 50, 50], [0, 50, 50, 50], [50, 50, 50, 50]] },
  { id: 'thirds', name: 'Thirds', cells: [[0, 0, 33.3, 100], [33.3, 0, 33.4, 100], [66.7, 0, 33.3, 100]] },
];

const PROMPT = `Build a liquid glass taskbar in Windows 11 style, as one React component with custom filled SVG app icons and no image assets.

True liquid glass, not frost: an SVG feTurbulence plus feDisplacementMap filter referenced from backdrop-filter so the wallpaper bends at the edges of the bar, a specular top highlight, a faint chromatic edge, and a cursor glow that travels inside the glass. Keep blur low so it stays clear. On touch devices fall back to blur plus saturation.

Floating centre bar, four pane Start orb, search pill, pinned apps on gradient tiles that magnify magnetically with a spring loop. One fluid indicator blob travels to the active app and stretches with distance. Hovering a running app shows a window preview.

Start flyout with search, pinned grid, recommended files, user footer. Search flyout filters live. Separate tray pill with quick settings, volume, battery, clock and calendar. Right click or long press menus with pin and unpin. Snap layouts on a demo window. Keyboard arrows, Escape, focus rings, aria labels, reduced motion. Props: accent, blur, refraction strength, magnification, position, theme. Show it over a sculptural wallpaper with sharp colour ribbons so the refraction reads.`;

export default function App() {
  const [accent, setAccent] = useState(ACCENTS[0].value);
  const [blur, setBlur] = useState(8);
  const [refraction, setRefraction] = useState(48);
  const [magnification, setMagnification] = useState(0.65);
  const [position, setPosition] = useState('bottom');
  const [theme, setTheme] = useState('dark');
  const [scene, setScene] = useState('aurora');
  const [activeApp, setActiveApp] = useState('browser');
  const [running, setRunning] = useState(['browser', 'code', 'music']);
  const [snap, setSnap] = useState('full');
  const [snapOpen, setSnapOpen] = useState(false);
  const [copied, setCopied] = useState('');
  const [status, setStatus] = useState('Hover or drag across the taskbar. Right click or long press it too.');
  const [controlsOpen, setControlsOpen] = useState(true);
  const [windowState, setWindowState] = useState('open'); // open | minimised | closed

  const active = useMemo(() => ALL_APPS.find((a) => a.id === activeApp) || APPS[0], [activeApp]);

  const launch = (app) => {
    setActiveApp(app.id);
    setWindowState('open');
    setRunning((r) => (r.includes(app.id) ? r : [...r, app.id]));
    setStatus(`${app.name} is now in front.`);
  };

  const closeApp = (app) => {
    setRunning((r) => r.filter((id) => id !== app.id));
    if (activeApp === app.id) setWindowState('closed');
    setStatus(`${app.name} closed. Launch it from Start or search to reopen.`);
  };

  const copy = async (kind, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setStatus(kind === 'code' ? 'React component and CSS copied.' : 'Prompt copied. Paste it into your agent.');
      setTimeout(() => setCopied(''), 2200);
    } catch {
      // Fallback for browsers/contexts where the async clipboard API is blocked.
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
      if (ok) { setCopied(kind); setStatus(kind === 'code' ? 'React component and CSS copied.' : 'Prompt copied. Paste it into your agent.'); setTimeout(() => setCopied(''), 2200); }
      else setStatus('Clipboard blocked here. The files are in the project folder.');
    }
  };

  const codeBundle = `// LiquidTaskbar.jsx\n${componentCode}\n\n// icons.jsx\n${iconsCode}\n\n/* taskbar.css */\n${taskbarCss}`;

  return (
    <>
    <main className={`stage scene-${scene} theme-${theme} pos-${position}`} style={{ '--accent': accent, '--glass-blur': `${blur}px` }}>
      <div className="wallpaper" aria-hidden="true">
        <svg className="ribbons" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="rib-a" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" className="rib-a1" /><stop offset="1" className="rib-a2" />
            </linearGradient>
            <linearGradient id="rib-b" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" className="rib-b1" /><stop offset="1" className="rib-b2" />
            </linearGradient>
            <linearGradient id="rib-c" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" className="rib-c1" /><stop offset="1" className="rib-c2" />
            </linearGradient>
          </defs>
          <path className="ribbon ribbon-a" fill="url(#rib-a)" d="M-120 640 C 260 420, 420 760, 760 600 C 1080 450, 1240 640, 1580 470 L1580 980 L-120 980 Z" />
          <path className="ribbon ribbon-b" fill="url(#rib-b)" d="M-120 760 C 320 560, 560 860, 920 700 C 1180 585, 1360 720, 1580 620 L1580 980 L-120 980 Z" />
          <path className="ribbon ribbon-c" fill="url(#rib-c)" d="M860 -80 C 980 220, 760 360, 900 560 C 1020 735, 1280 700, 1440 820 L1580 980 L1580 -80 Z" />
          <path className="contour" d="M-60 600 C 300 400, 460 720, 800 560 C 1100 420, 1260 600, 1520 440" />
          <path className="contour" d="M-60 690 C 340 500, 580 810, 940 650 C 1200 535, 1380 670, 1520 580" />
          <path className="contour" d="M820 -60 C 940 230, 720 370, 860 570 C 980 745, 1250 715, 1420 850" />
        </svg>
        <span className="grain" />
      </div>

      <header className="topbar">
        <span className="brand"><span className="brand-mark">DF</span> Daniel Fuster</span>
        <span className="topbar-meta">Liquid glass · Windows 11 style</span>
        <a className="topbar-link" href="https://github.com/Sabernelstr/liquid-taskbar" target="_blank" rel="noreferrer">GitHub</a>
      </header>

      <header className="hero">
        <p className="eyebrow">Component 01 · Refraction, not frost</p>
        <h1>The taskbar,<br /><em>poured</em> in glass.</h1>
        <p className="lede">
          A floating bar that bends the wallpaper at its edges. Magnetic apps,
          a travelling liquid indicator, Start, search, tray and snap layouts,
          all in one component.
        </p>
        <div className="hero-stats" aria-hidden="true">
          <span><strong>12</strong> custom icons</span>
          <span><strong>1</strong> component</span>
          <span><strong>0</strong> image files</span>
        </div>
      </header>

      {/* Demo window with snap layouts */}
      {windowState === 'open' && (
      <section className={`window snap-${snap}`} aria-label={`${active.name} window`}>
        <div className="window-bar">
          <span className="window-title">
            <AppIcon app={active} className="window-icon" />
            {active.preview}
          </span>
          <div className="window-controls">
            <button type="button" aria-label="Minimise" onClick={() => { setWindowState('minimised'); setStatus('Minimised. Tap the app in the taskbar to bring it back.'); }}>
              <Minus size={15} />
            </button>
            <div
              className="snap-wrap"
              onPointerEnter={() => setSnapOpen(true)}
              onPointerLeave={() => setSnapOpen(false)}
            >
              <button
                type="button" aria-label="Maximise and snap layouts"
                aria-haspopup="true" aria-expanded={snapOpen}
                onClick={() => { setSnapOpen((o) => !o); setStatus('Pick a snap layout.'); }}
                onFocus={() => setSnapOpen(true)}
              >
                <Square size={13} />
              </button>
              {snapOpen && (
                <div className="snap-pop" role="group" aria-label="Snap layouts">
                  {SNAP_LAYOUTS.map((layout) => (
                    <button
                      key={layout.id} type="button"
                      className={snap === layout.id ? 'snap-thumb is-on' : 'snap-thumb'}
                      aria-label={`Snap ${layout.name}`}
                      onClick={() => { setSnap(layout.id); setSnapOpen(false); setStatus(`Snapped: ${layout.name}.`); }}
                    >
                      {layout.cells.map(([x, y, w, h], i) => (
                        <span
                          key={i}
                          className={i === (layout.id === 'right' ? 1 : 0) ? 'snap-cell is-target' : 'snap-cell'}
                          style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
                        />
                      ))}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button type="button" className="window-close" aria-label="Close" onClick={() => closeApp(active)}>
              <X size={15} />
            </button>
          </div>
        </div>
        <div className="window-body">
          <div className="window-side" aria-hidden="true">
            {['Overview', 'Pinned', 'Recent', 'Settings'].map((label, i) => (
              <span key={label} className={i === 0 ? 'side-item is-on' : 'side-item'}>{label}</span>
            ))}
          </div>
          <div className="window-main">
            <AppIcon app={active} className="window-hero-icon" />
            <h2>{active.name}</h2>
            <p className="window-preview-label">{active.preview}</p>
            <p>
              This window is live. Launch apps from the taskbar and it changes.
              Hover the maximise button and pick a snap layout to resize it.
            </p>
            <div className="window-cards" aria-hidden="true">
              <span><strong>Start</strong><small>12 pinned apps</small></span>
              <span><strong>Search</strong><small>Filters as you type</small></span>
              <span><strong>Snap</strong><small>Five layouts</small></span>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Controls */}
      <aside className={controlsOpen ? 'controls is-open' : 'controls'} aria-label="Demo controls">
        <button
          type="button" className="controls-head"
          aria-expanded={controlsOpen}
          onClick={() => setControlsOpen((o) => !o)}
        >
          <span><Code2 size={15} aria-hidden="true" /> Glass lab</span>
          <span aria-hidden="true">{controlsOpen ? '−' : '+'}</span>
        </button>
        {controlsOpen && (
          <div className="controls-body">
            <label>
              <span>Magnification <output>{magnification.toFixed(2)}×</output></span>
              <input
                type="range" min="0" max="1" step="0.05" value={magnification}
                onChange={(e) => { setMagnification(Number(e.target.value)); setStatus('Magnification updated. Watch the taskbar, then hover or drag across it.'); }}
                aria-label="Magnification strength"
              />
            </label>
            <label>
              <span>Glass blur <output>{blur}px</output></span>
              <input
                type="range" min="0" max="48" step="1" value={blur}
                onChange={(e) => { setBlur(Number(e.target.value)); setStatus('Glass blur updated on every glass surface.'); }}
                aria-label="Glass blur"
              />
            </label>
            <label>
              <span>Refraction <output>{refraction}</output></span>
              <input
                type="range" min="0" max="80" step="1" value={refraction}
                onChange={(e) => { setRefraction(Number(e.target.value)); setStatus('Refraction updated. Watch the wallpaper bend at the edge of the bar.'); }}
                aria-label="Refraction strength"
              />
            </label>
            <div className="control-group">
              <span className="control-label">Accent</span>
              <div className="swatches">
                {ACCENTS.map((a) => (
                  <button
                    key={a.value} type="button"
                    className={accent === a.value ? 'swatch is-on' : 'swatch'}
                    style={{ '--sw': a.value }}
                    aria-label={a.name} aria-pressed={accent === a.value}
                    onClick={() => { setAccent(a.value); setStatus(`Accent: ${a.name}.`); }}
                  />
                ))}
              </div>
            </div>
            <div className="control-group">
              <span className="control-label">Wallpaper</span>
              <div className="segmented" role="group" aria-label="Wallpaper scene">
                {SCENES.map((s) => (
                  <button
                    key={s.id} type="button" aria-pressed={scene === s.id}
                    className={scene === s.id ? 'is-on' : ''}
                    onClick={() => { setScene(s.id); setStatus(`Wallpaper: ${s.name}.`); }}
                  >{s.name}</button>
                ))}
              </div>
            </div>
            <div className="control-row">
              <div className="segmented" role="group" aria-label="Taskbar position">
                {['bottom', 'top'].map((p) => (
                  <button
                    key={p} type="button" aria-pressed={position === p}
                    className={position === p ? 'is-on' : ''}
                    onClick={() => { setPosition(p); setStatus(`Taskbar moved to the ${p}.`); }}
                  >{p === 'bottom' ? 'Bottom' : 'Top'}</button>
                ))}
              </div>
              <button
                type="button" className="theme-btn"
                aria-pressed={theme === 'dark'}
                onClick={() => { setTheme(theme === 'dark' ? 'light' : 'dark'); setStatus(theme === 'dark' ? 'Light theme.' : 'Dark theme.'); }}
              >
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                {theme === 'dark' ? 'Light' : 'Dark'}
              </button>
            </div>
            <div className="copy-row">
              <button type="button" className="copy-btn primary" onClick={() => copy('code', codeBundle)}>
                {copied === 'code' ? <Check size={15} /> : <Copy size={15} />}
                {copied === 'code' ? 'Copied' : 'Copy React code'}
              </button>
              <button type="button" className="copy-btn" onClick={() => copy('prompt', PROMPT)}>
                {copied === 'prompt' ? <Check size={15} /> : <Copy size={15} />}
                {copied === 'prompt' ? 'Copied' : 'Copy prompt'}
              </button>
            </div>
            <p className="status controls-note" role="status" aria-live="polite">{status}</p>
          </div>
        )}
      </aside>

    </main>

      {/* Outside .stage on purpose: no overflow/filter ancestor between
          the glass and the wallpaper, which Android Chrome needs for
          backdrop-filter to sample what is behind the bar. */}
      <LiquidTaskbar
        accent={accent}
        blur={blur}
        refraction={refraction}
        magnification={magnification}
        position={position}
        theme={theme}
        activeApp={activeApp}
        runningApps={running}
        onLaunch={launch}
        onTogglePosition={() => setPosition(position === 'bottom' ? 'top' : 'bottom')}
        onCloseApp={closeApp}
        onStatus={setStatus}
        onNightLight={(on) => setTheme(on ? 'dark' : 'light')}
      />
    </>
  );
}
