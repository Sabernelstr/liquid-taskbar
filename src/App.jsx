import { useMemo, useState } from 'react';
import {
  Check, Code2, Copy, Minus, Moon, Sparkles, Square, Sun, X,
} from 'lucide-react';
import LiquidTaskbar, { APPS, ALL_APPS } from './LiquidTaskbar.jsx';
import componentCode from './LiquidTaskbar.jsx?raw';
import taskbarCss from './taskbar.css?raw';

const ACCENTS = [
  { name: 'Windows blue', value: '#2f9be8' },
  { name: 'Saucepin orange', value: '#ff6a2c' },
  { name: 'Violet', value: '#7c5cf0' },
  { name: 'Teal', value: '#12a594' },
  { name: 'Rose', value: '#e84f7a' },
];

const SCENES = [
  { id: 'bloom', name: 'Bloom' },
  { id: 'sunset', name: 'Sunset' },
  { id: 'forest', name: 'Forest' },
];

const SNAP_LAYOUTS = [
  { id: 'full', name: 'Full screen', cells: [[0, 0, 100, 100]] },
  { id: 'left', name: 'Left half', cells: [[0, 0, 50, 100], [50, 0, 50, 100]] },
  { id: 'right', name: 'Right half', cells: [[0, 0, 50, 100], [50, 0, 50, 100]] },
  { id: 'quarters', name: 'Quarters', cells: [[0, 0, 50, 50], [50, 0, 50, 50], [0, 50, 50, 50], [50, 50, 50, 50]] },
  { id: 'thirds', name: 'Thirds', cells: [[0, 0, 33.3, 100], [33.3, 0, 33.4, 100], [66.7, 0, 33.3, 100]] },
];

const PROMPT = `Build a liquid glass taskbar in Windows 11 style, as one React component with Lucide icons and no image assets.

Floating centre glass bar with backdrop blur and saturation, a four pane Start orb, a search pill, and pinned apps that magnify magnetically as the cursor passes, eased with a spring loop in requestAnimationFrame. Running apps get a dot, the active app gets a liquid pill indicator in the accent colour. Hovering a running app shows a window preview thumbnail.

Start opens a glass flyout with search, a pinned grid, recommended files and a user footer. Search opens its own flyout that filters apps live. The system tray is a separate glass pill with quick settings toggles, a volume slider, battery, and a clock that opens a calendar flyout with today highlighted. Right clicking the bar or an app opens a glass context menu with pin and unpin.

Add snap layouts: hovering the maximise button of a demo window shows layout thumbnails, clicking one animates the window into that zone. Full keyboard support with arrow keys across the bar, Escape closes flyouts, visible focus rings, aria labels everywhere, and prefers reduced motion respected. Props for accent colour, glass blur, magnification strength, top or bottom position, and light or dark theme. Show it over colourful wallpaper scenes so the glass refraction actually reads.`;

export default function App() {
  const [accent, setAccent] = useState(ACCENTS[0].value);
  const [blur, setBlur] = useState(22);
  const [magnification, setMagnification] = useState(0.55);
  const [position, setPosition] = useState('bottom');
  const [theme, setTheme] = useState('light');
  const [scene, setScene] = useState('bloom');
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

  const codeBundle = `// LiquidTaskbar.jsx\n${componentCode}\n\n/* taskbar.css */\n${taskbarCss}`;

  return (
    <>
    <main className={`stage scene-${scene} theme-${theme} pos-${position}`} style={{ '--accent': accent, '--glass-blur': `${blur}px` }}>
      <div className="wallpaper" aria-hidden="true">
        <span className="blob blob-a" /><span className="blob blob-b" />
        <span className="blob blob-c" /><span className="blob blob-d" />
        <span className="pattern" /><span className="grain" />
      </div>

      <header className="hero">
        <p className="eyebrow"><Sparkles size={14} aria-hidden="true" /> Saucepin build · React · Lucide · No image files</p>
        <h1>Liquid glass taskbar,<br /><em>Windows 11 style.</em></h1>
        <p className="lede">
          Magnetic magnification, Start, search, quick settings, calendar, window previews and snap layouts.
          Every surface is real glass over the wallpaper.
        </p>
        <p className="status" role="status" aria-live="polite">{status}</p>
      </header>

      {/* Demo window with snap layouts */}
      {windowState === 'open' && (
      <section className={`window snap-${snap}`} aria-label={`${active.name} window`}>
        <div className="window-bar">
          <span className="window-title">
            <active.Icon size={15} style={{ color: active.tint }} aria-hidden="true" />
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
            <span className="side-dot is-on" /><span className="side-dot" /><span className="side-dot" />
            <span className="side-line" /><span className="side-line short" />
          </div>
          <div className="window-main">
            <h2>{active.name}</h2>
            <p>
              This window is live. Launch apps from the taskbar and it changes.
              Tap or hover the maximise button and pick a snap layout to resize it.
            </p>
            <div className="window-cards" aria-hidden="true">
              <span style={{ '--tint': active.tint }} /><span /><span />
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
          <span><Code2 size={15} aria-hidden="true" /> Tune the glass</span>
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
            <p className="controls-note">
              Keyboard: Tab to the bar, arrows move, Enter launches, Escape closes flyouts.
            </p>
          </div>
        )}
      </aside>

      <footer className="credit">Liquid Taskbar · by Daniel Fuster</footer>
    </main>

      {/* Outside .stage on purpose: no overflow/filter ancestor between
          the glass and the wallpaper, which Android Chrome needs for
          backdrop-filter to sample what is behind the bar. */}
      <LiquidTaskbar
        accent={accent}
        blur={blur}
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
