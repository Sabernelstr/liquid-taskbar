import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BatteryMedium, Bluetooth, ChevronUp, Code2, Folder, Moon,
  Pin, PinOff, Plane, Power, Search, Volume2, Wifi, X,
} from 'lucide-react';
import { AppIcon, StartOrb } from './icons.jsx';

export const APPS = [
  { id: 'browser', name: 'Browser', tint: '#2f9be8', gradient: ['#37b6ff', '#0b4fd7'], preview: 'Saucepin · Liquid Taskbar' },
  { id: 'files', name: 'Files', tint: '#f5b942', gradient: ['#ffd166', '#f08a1d'], preview: 'Projects · 24 items' },
  { id: 'mail', name: 'Mail', tint: '#4f7df9', gradient: ['#6ea8ff', '#2b4fd8'], preview: 'Inbox · 3 unread' },
  { id: 'music', name: 'Music', tint: '#e84f7a', gradient: ['#ff7ab6', '#b81e63'], preview: 'Focus Mix · Playing' },
  { id: 'photos', name: 'Photos', tint: '#39b58a', gradient: ['#5ee0b8', '#0e7a5f'], preview: 'Wallpapers · Aurora' },
  { id: 'code', name: 'Code', tint: '#7c5cf0', gradient: ['#9b7bff', '#4b2bb8'], preview: 'LiquidTaskbar.jsx' },
  { id: 'chat', name: 'Chat', tint: '#22a6c8', gradient: ['#3fd2e8', '#0b7ea8'], preview: 'Design crew · Online' },
  { id: 'settings', name: 'Settings', tint: '#8a94a6', gradient: ['#aebdd2', '#54657e'], preview: 'Personalisation' },
];

const PINNED_EXTRA = [
  { id: 'notes', name: 'Notes', tint: '#f2c94c', gradient: ['#ffe29a', '#e8a81c'], preview: 'Notes · Ideas' },
  { id: 'camera', name: 'Camera', tint: '#5b8def', gradient: ['#8fb4ff', '#33549e'], preview: 'Camera · Ready' },
  { id: 'calendar', name: 'Calendar', tint: '#e86a4f', gradient: ['#ffb199', '#d63d22'], preview: 'Calendar · Today' },
  { id: 'assistant', name: 'Assistant', tint: '#9b5cf0', gradient: ['#c99aff', '#6d28c9'], preview: 'Assistant · Ask anything' },
];

export const ALL_APPS = [...APPS, ...PINNED_EXTRA];

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function CalendarFlyout({ now }) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const first = new Date(year, month, 1);
  const startDay = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startDay; i += 1) cells.push(null);
  for (let d = 1; d <= days; d += 1) cells.push(d);
  const monthName = now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const todayLabel = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <div className="lt-flyout lt-calendar" role="dialog" aria-label="Calendar">
      <p className="lt-cal-today">{todayLabel}</p>
      <p className="lt-cal-month">{monthName}</p>
      <div className="lt-cal-grid" aria-hidden="true">
        {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => <span key={d} className="lt-cal-dow">{d}</span>)}
        {cells.map((d, i) => (
          <span key={i} className={d === now.getDate() ? 'lt-cal-day is-today' : 'lt-cal-day'}>{d || ''}</span>
        ))}
      </div>
      <div className="lt-cal-event">
        <span className="lt-cal-dot" />
        <div><strong>Ship the Saucepin post</strong><small>Today · Focus block</small></div>
      </div>
    </div>
  );
}

export default function LiquidTaskbar({
  accent = '#2f9be8',
  blur = 8,
  refraction = 48,
  magnification = 0.65,
  position = 'bottom',
  theme = 'light',
  activeApp = 'browser',
  runningApps = ['browser', 'code', 'music'],
  onLaunch = () => {},
  onTogglePosition = () => {},
  onCloseApp = () => {},
  onStatus = () => {},
  onNightLight = () => {},
}) {
  const [open, setOpen] = useState(null); // start | search | tray | calendar | context | appmenu
  const [query, setQuery] = useState('');
  const [pinned, setPinned] = useState(() => APPS.map((a) => a.id));
  const [hoverApp, setHoverApp] = useState(null);
  const [menuApp, setMenuApp] = useState(null);
  const [toggles, setToggles] = useState({ wifi: true, bluetooth: true, plane: false, night: theme === 'dark' });
  const [scales, setScales] = useState({});
  const [volume, setVolume] = useState(64);
  const [previewLeft, setPreviewLeft] = useState(null);
  const [pill, setPill] = useState({ x: 0, w: 22, stretch: 1, visible: false });
  const glowRef = useRef(null);
  const displacementRef = useRef(null);
  const pillXRef = useRef(null);
  const [menuLeft, setMenuLeft] = useState(null);
  const barRef = useRef(null);
  const itemRefs = useRef({});
  const targetsRef = useRef({});
  const scalesRef = useRef({});
  const rafRef = useRef(null);
  const startSpringRef = useRef(() => {});
  const gestureRef = useRef({ x: 0, y: 0, moved: false, longTimer: null, suppressClick: false });
  const magnificationRef = useRef(magnification);
  magnificationRef.current = magnification;
  const visibleRef = useRef([]);
  const firstMagRef = useRef(true);
  const now = useClock();
  const reduced = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  const visibleApps = APPS.filter((a) => pinned.includes(a.id));
  const searchResults = [...APPS, ...PINNED_EXTRA].filter((a) =>
    a.name.toLowerCase().includes(query.trim().toLowerCase()));

  // Spring loop: ease every icon scale toward its magnetic target.
  useEffect(() => {
    if (reduced) return undefined;
    let alive = true;
    const tick = () => {
      if (!alive) return;
      let moving = false;
      const next = { ...scalesRef.current };
      for (const id of Object.keys(targetsRef.current)) {
        const target = targetsRef.current[id] ?? 1;
        const current = next[id] ?? 1;
        const delta = target - current;
        if (Math.abs(delta) > 0.001) moving = true;
        next[id] = current + delta * 0.22;
      }
      scalesRef.current = next;
      setScales(next);
      rafRef.current = requestAnimationFrame(tick);
      if (!moving && Object.values(targetsRef.current).every((v) => v === 1)) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
    const start = () => { if (!rafRef.current) rafRef.current = requestAnimationFrame(tick); };
    startSpringRef.current = start;
    return () => { alive = false; cancelAnimationFrame(rafRef.current); rafRef.current = null; };
  }, [reduced]);

  visibleRef.current = visibleApps;

  useEffect(() => {
    displacementRef.current?.setAttribute('scale', String(refraction));
  }, [refraction]);

  // Fluid indicator: one blob that travels to the active app and stretches
  // with the distance travelled, then settles. Not a per icon underline.
  useEffect(() => {
    const place = () => {
      const el = itemRefs.current[activeApp];
      const nav = el?.closest('.lt-bar');
      if (!el || !nav) { setPill((p) => ({ ...p, visible: false })); return; }
      const r = el.getBoundingClientRect(); const nr = nav.getBoundingClientRect();
      const x = r.left - nr.left + r.width / 2;
      const prev = pillXRef.current;
      const stretch = prev == null || reduced ? 1 : Math.min(2.6, 1 + Math.abs(x - prev) / 90);
      pillXRef.current = x;
      setPill({ x, w: 22, stretch, visible: true });
      if (stretch > 1) setTimeout(() => setPill((p) => ({ ...p, stretch: 1 })), 90);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [activeApp, pinned, reduced]);

  const magnifyAt = (x) => {
    // Phones: cap the swell and tighten the radius so a magnified tile
    // lifts above the bar instead of covering its neighbours.
    const small = typeof window !== 'undefined' && window.innerWidth <= 760;
    const mag = small ? Math.min(magnificationRef.current, 0.42) : magnificationRef.current;
    const radius = small ? 96 : 150;
    if (reduced) return;
    const next = {};
    let nearest = null; let nearestDist = Infinity;
    for (const app of visibleRef.current) {
      const el = itemRefs.current[app.id];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const centre = rect.left + rect.width / 2;
      const distance = Math.abs(x - centre);
      if (distance < nearestDist) { nearestDist = distance; nearest = app; }
      const influence = Math.max(0, 1 - distance / radius);
      next[app.id] = 1 + mag * influence * influence;
    }
    targetsRef.current = next;
    startSpringRef.current();
    return nearest;
  };

  const handleMove = (event) => {
    if (event.pointerType === 'touch') {
      const g = gestureRef.current;
      if (Math.abs(event.clientX - g.x) > 8 || Math.abs(event.clientY - g.y) > 8) {
        g.moved = true;
        clearTimeout(g.longTimer);
      }
      if (!g.moved) return;
    }
    const shell = barRef.current;
    if (glowRef.current && shell) {
      const sr = shell.getBoundingClientRect();
      glowRef.current.style.transform = `translateX(${event.clientX - sr.left}px)`;
      glowRef.current.style.opacity = '1';
    }
    const nearest = magnifyAt(event.clientX);
    if (nearest) { setHoverApp(nearest.id); placePreview(nearest.id); }
  };

  const handleLeave = () => {
    if (glowRef.current) glowRef.current.style.opacity = '0';
    targetsRef.current = Object.fromEntries(visibleRef.current.map((a) => [a.id, 1]));
    setHoverApp(null);
    startSpringRef.current();
  };

  // When the magnification slider moves, pulse the centre icons so the
  // change is visible immediately, including on touch devices with no hover.
  useEffect(() => {
    if (firstMagRef.current) { firstMagRef.current = false; return undefined; }
    if (reduced) return undefined;
    const apps = visibleRef.current;
    if (!apps.length) return undefined;
    const centre = apps[Math.floor(apps.length / 2)];
    const el = itemRefs.current[centre.id];
    if (!el) return undefined;
    const rect = el.getBoundingClientRect();
    magnifyAt(rect.left + rect.width / 2);
    const t = setTimeout(() => {
      targetsRef.current = Object.fromEntries(visibleRef.current.map((a) => [a.id, 1]));
      startSpringRef.current();
    }, 1100);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [magnification, reduced]);

  const placePreview = (id) => {
    const el = itemRefs.current[id]; const shell = barRef.current;
    if (!el || !shell) return;
    const r = el.getBoundingClientRect(); const sr = shell.getBoundingClientRect();
    const half = 110;
    const left = Math.min(Math.max(r.left - sr.left + r.width / 2, half), Math.max(half, sr.width - half));
    setPreviewLeft(left);
  };

  const placeMenu = (id) => {
    const el = id ? itemRefs.current[id] : null; const shell = barRef.current;
    if (!shell) return;
    if (!el) { setMenuLeft(shell.getBoundingClientRect().width / 2); return; }
    const r = el.getBoundingClientRect(); const sr = shell.getBoundingClientRect();
    const half = 120;
    setMenuLeft(Math.min(Math.max(r.left - sr.left + r.width / 2, half), Math.max(half, sr.width - half)));
  };

  // Touch: drag across the bar to magnify, long press for menus.
  const handlePointerDown = (event) => {
    const g = gestureRef.current;
    g.x = event.clientX; g.y = event.clientY; g.moved = false;
    clearTimeout(g.longTimer);
    if (event.pointerType === 'touch') {
      const appBtn = event.target.closest?.('[data-app-id]');
      g.longTimer = setTimeout(() => {
        if (g.moved) return;
        g.suppressClick = true;
        if (appBtn) {
          const app = visibleRef.current.find((a) => a.id === appBtn.dataset.appId);
          if (app) { setOpen(null); setMenuApp(app); placeMenu(app.id); }
        } else { setMenuApp(null); setOpen('context'); placeMenu(null); }
        if (navigator.vibrate) navigator.vibrate(12);
      }, 520);
    }
  };
  const handlePointerUp = () => {
    const g = gestureRef.current;
    clearTimeout(g.longTimer);
    if (g.moved) { g.suppressClick = true; handleLeave(); }
    g.moved = false;
  };
  const handleClickCapture = (event) => {
    if (gestureRef.current.suppressClick) {
      gestureRef.current.suppressClick = false;
      event.preventDefault(); event.stopPropagation();
    }
  };

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(null); setMenuApp(null); barRef.current?.querySelector('[data-taskbar-item]')?.focus(); } };
    const onClick = (e) => {
      if (!barRef.current?.contains(e.target)) { setOpen(null); setMenuApp(null); }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onClick);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onClick); };
  }, []);

  const launch = (app) => { onLaunch(app); setOpen(null); setMenuApp(null); };

  const onBarKeyDown = (event) => {
    const focusables = [...(barRef.current?.querySelectorAll('[data-taskbar-item]') || [])];
    const index = focusables.indexOf(document.activeElement);
    if (index < 0) return;
    let nextIndex = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % focusables.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + focusables.length) % focusables.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = focusables.length - 1;
    if (nextIndex !== null) { event.preventDefault(); focusables[nextIndex].focus(); }
  };

  const toggleFlyout = (name) => setOpen((current) => (current === name ? null : name));
  const time = now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const date = now.toLocaleDateString(undefined, { day: '2-digit', month: '2-digit', year: 'numeric' });
  const hovered = visibleApps.find((a) => a.id === hoverApp);

  return (
    <div
      className={`lt-root lt-${position} lt-theme-${theme}`}
      style={{ '--lt-accent': accent, '--lt-blur': `${blur}px` }}
    >
      <div
        ref={barRef}
        className="lt-shell"
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClickCapture={handleClickCapture}
        onKeyDown={onBarKeyDown}
        onContextMenu={(e) => { e.preventDefault(); setMenuApp(null); setOpen('context'); placeMenu(null); }}
      >
        <svg className="lt-filter-defs" aria-hidden="true" focusable="false">
          <defs>
            <filter id="lt-liquid" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.009 0.014" numOctaves="2" seed="7" result="noise" />
              <feGaussianBlur in="noise" stdDeviation="2.2" result="soft" />
              <feDisplacementMap ref={displacementRef} in="SourceGraphic" in2="soft" scale={refraction} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
        </svg>
        <span ref={glowRef} className="lt-glow" aria-hidden="true" />
        {/* Flyouts */}
        {open === 'start' && (
          <div className="lt-flyout lt-start" role="dialog" aria-label="Start menu">
            <div className="lt-start-search">
              <Search size={15} aria-hidden="true" />
              <input
                autoFocus value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Search apps, settings, documents"
                aria-label="Search apps, settings, documents"
              />
            </div>
            <div className="lt-start-head"><span>Pinned</span><span className="lt-chip">All apps ›</span></div>
            <div className="lt-start-grid">
              {searchResults.length === 0 && <p className="lt-empty">No apps match “{query}”.</p>}
              {searchResults.slice(0, 12).map((app) => (
                <div key={app.id} className="lt-start-cell">
                  <button type="button" className="lt-start-app" onClick={() => launch(app)}>
                    <AppIcon app={app} className="lt-start-tile" />
                    <small>{app.name}</small>
                  </button>
                  {APPS.some((a) => a.id === app.id) && (
                    <button
                      type="button" className="lt-pin-btn"
                      aria-label={pinned.includes(app.id) ? `Unpin ${app.name} from taskbar` : `Pin ${app.name} to taskbar`}
                      aria-pressed={pinned.includes(app.id)}
                      onClick={() => {
                        setPinned((p) => (p.includes(app.id) ? p.filter((id) => id !== app.id) : [...p, app.id]));
                        onStatus(pinned.includes(app.id) ? `${app.name} unpinned from the taskbar.` : `${app.name} pinned to the taskbar.`);
                      }}
                    >
                      {pinned.includes(app.id) ? <PinOff size={12} /> : <Pin size={12} />}
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="lt-start-head"><span>Recommended</span><span className="lt-chip">More ›</span></div>
            <div className="lt-recent">
              <button type="button" onClick={() => launch(APPS[5])}>
                <Code2 size={18} aria-hidden="true" />
                <span><strong>LiquidTaskbar.jsx</strong><small>Recently opened</small></span>
              </button>
              <button type="button" onClick={() => launch(APPS[1])}>
                <Folder size={18} aria-hidden="true" />
                <span><strong>Saucepin build</strong><small>Folder · 12 min ago</small></span>
              </button>
            </div>
            <div className="lt-start-foot">
              <span className="lt-avatar" aria-hidden="true">DF</span>
              <strong>Daniel Fuster</strong>
              <button type="button" className="lt-icon-btn" aria-label="Power" onClick={() => setOpen(null)}>
                <Power size={17} />
              </button>
            </div>
          </div>
        )}

        {open === 'search' && (
          <div className="lt-flyout lt-search-flyout" role="dialog" aria-label="Search">
            <div className="lt-start-search">
              <Search size={15} aria-hidden="true" />
              <input
                autoFocus value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Type here to search" aria-label="Type here to search"
              />
              {query && (
                <button type="button" className="lt-icon-btn" aria-label="Clear search" onClick={() => setQuery('')}>
                  <X size={14} />
                </button>
              )}
            </div>
            <div className="lt-search-list" role="listbox" aria-label="Search results">
              {searchResults.length === 0 && <p className="lt-empty">No apps match “{query}”.</p>}
              {searchResults.map((app) => (
                <button key={app.id} type="button" role="option" aria-selected="false" onClick={() => launch(app)}>
                  <AppIcon app={app} className="lt-start-tile small" />
                  <span><strong>{app.name}</strong><small>App</small></span>
                </button>
              ))}
            </div>
          </div>
        )}

        {open === 'tray' && (
          <div className="lt-flyout lt-tray-flyout" role="dialog" aria-label="Quick settings">
            <div className="lt-quick-grid">
              {[
                { key: 'wifi', label: 'Wi-Fi', Icon: Wifi },
                { key: 'bluetooth', label: 'Bluetooth', Icon: Bluetooth },
                { key: 'plane', label: 'Airplane mode', Icon: Plane },
                { key: 'night', label: 'Night light', Icon: Moon },
              ].map(({ key, label, Icon }) => (
                <button
                  key={key} type="button" aria-pressed={toggles[key]}
                  className={toggles[key] ? 'lt-quick is-on' : 'lt-quick'}
                  onClick={() => {
                    const next = !toggles[key];
                    setToggles((t) => ({ ...t, [key]: next }));
                    onStatus(`${label} ${next ? 'on' : 'off'}.`);
                    if (key === 'night') onNightLight(next);
                  }}
                >
                  <Icon size={18} aria-hidden="true" /><span>{label}</span>
                  <small>{toggles[key] ? 'On' : 'Off'}</small>
                </button>
              ))}
            </div>
            <label className="lt-slider-row">
              <Volume2 size={16} aria-hidden="true" />
              <span className="sr-only">Volume</span>
              <input type="range" min="0" max="100" value={volume} aria-label="Volume"
                onChange={(e) => { setVolume(Number(e.target.value)); onStatus(`Volume ${e.target.value}%.`); }} />
              <output className="lt-volume-out">{volume}%</output>
            </label>
            <div className="lt-tray-foot"><BatteryMedium size={17} aria-hidden="true" /> 86% · Balanced</div>
          </div>
        )}

        {open === 'calendar' && <CalendarFlyout now={now} />}

        {open === 'context' && (
          <div className="lt-menu lt-context" role="menu" aria-label="Taskbar menu" style={menuLeft ? { left: menuLeft } : undefined}>
            <button type="button" role="menuitem" onClick={() => { onTogglePosition(); setOpen(null); }}>
              Move taskbar to {position === 'bottom' ? 'top' : 'bottom'}
            </button>
            <button type="button" role="menuitem" onClick={() => setOpen('tray')}>Quick settings</button>
            <button type="button" role="menuitem" onClick={() => launch(APPS[7])}>Taskbar settings</button>
            <button type="button" role="menuitem" onClick={() => setOpen(null)}>Show the desktop</button>
          </div>
        )}

        {menuApp && (
          <div className="lt-menu lt-app-menu" role="menu" aria-label={`${menuApp.name} menu`} style={menuLeft ? { left: menuLeft } : undefined}>
            <button type="button" role="menuitem" onClick={() => launch(menuApp)}>{menuApp.name}</button>
            <button
              type="button" role="menuitem"
              onClick={() => {
                onStatus(pinned.includes(menuApp.id) ? `${menuApp.name} unpinned from the taskbar.` : `${menuApp.name} pinned to the taskbar.`);
                setPinned((p) => (p.includes(menuApp.id) ? p.filter((id) => id !== menuApp.id) : [...p, menuApp.id]));
                setMenuApp(null);
              }}
            >
              {pinned.includes(menuApp.id) ? <PinOff size={14} /> : <Pin size={14} />}
              {pinned.includes(menuApp.id) ? 'Unpin from taskbar' : 'Pin to taskbar'}
            </button>
            <button type="button" role="menuitem" onClick={() => { onCloseApp(menuApp); setMenuApp(null); }}>Close window</button>
          </div>
        )}

        {/* Window preview */}
        {hovered && runningApps.includes(hovered.id) && !open && !menuApp && (
          <div className="lt-preview" aria-hidden="true" style={previewLeft ? { left: previewLeft } : undefined}>
            <div className="lt-preview-head">
              <AppIcon app={hovered} className="lt-preview-icon" />
              <span>{hovered.preview}</span>
              <X size={12} />
            </div>
            <div className="lt-preview-body" style={{ '--tint': hovered.tint }}>
              <span className="lt-preview-blob" />
              <AppIcon app={hovered} className="lt-preview-hero" />
              <strong>{hovered.name}</strong>
              <small>{hovered.preview}</small>
            </div>
          </div>
        )}

        {/* Centre cluster */}
        <nav className="lt-bar" aria-label="Taskbar">
          <button
            type="button" data-taskbar-item
            className={open === 'start' ? 'lt-item is-open' : 'lt-item'}
            aria-label="Start" aria-haspopup="dialog" aria-expanded={open === 'start'}
            onClick={() => toggleFlyout('start')}
          >
            <StartOrb />
          </button>
          <button
            type="button" data-taskbar-item
            className={open === 'search' ? 'lt-search-pill is-open' : 'lt-search-pill'}
            aria-label="Search" aria-haspopup="dialog" aria-expanded={open === 'search'}
            onClick={() => toggleFlyout('search')}
          >
            <Search size={16} aria-hidden="true" />
            <span>Search</span>
          </button>
          <span className="lt-divider" aria-hidden="true" />
          {visibleApps.map((app) => {
            const scale = reduced ? 1 : (scales[app.id] ?? 1);
            const isActive = activeApp === app.id;
            const isRunning = runningApps.includes(app.id);
            return (
              <button
                key={app.id}
                ref={(el) => { itemRefs.current[app.id] = el; }}
                type="button" data-taskbar-item data-app-id={app.id}
                className={`lt-item lt-app${isActive ? ' is-active' : ''}`}
                style={{ '--tint': app.tint, zIndex: scale > 1.03 ? Math.round(scale * 10) : undefined }}
                aria-label={app.name}
                aria-current={isActive ? 'true' : undefined}
                title={app.name}
                onClick={() => launch(app)}
                onPointerEnter={(e) => { if (e.pointerType !== 'touch') { setHoverApp(app.id); placePreview(app.id); } }}
                onFocus={() => { setHoverApp(app.id); placePreview(app.id); const r = itemRefs.current[app.id]?.getBoundingClientRect(); if (r) magnifyAt(r.left + r.width / 2);; }}
                onBlur={() => { setHoverApp(null); handleLeave(); }}
                onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(null); setMenuApp(app); placeMenu(app.id); }}
              >
                <span
                  className="lt-app-icon"
                  style={{ transform: `scale(${scale.toFixed(3)}) translateY(${(-(scale - 1) * 24).toFixed(1)}px)` }}
                >
                  <AppIcon app={app} />
                </span>
                {isRunning && !isActive && <span className="lt-dot" aria-hidden="true" />}
              </button>
            );
          })}
          <span
            className="lt-fluid-pill" aria-hidden="true"
            style={{
              left: pill.x, width: pill.w, opacity: pill.visible ? 1 : 0,
              transform: `translateX(-50%) scaleX(${pill.stretch})`,
            }}
          />
        </nav>

        {/* System tray */}
        <div className="lt-tray" aria-label="System tray">
          <button
            type="button" data-taskbar-item className="lt-tray-btn lt-tray-more"
            aria-label="Show hidden icons" onClick={() => toggleFlyout('tray')}
          >
            <ChevronUp size={15} aria-hidden="true" />
          </button>
          <button
            type="button" data-taskbar-item
            className={open === 'tray' ? 'lt-tray-group is-open' : 'lt-tray-group'}
            aria-label="Quick settings: Wi-Fi, sound and battery"
            aria-haspopup="dialog" aria-expanded={open === 'tray'}
            onClick={() => toggleFlyout('tray')}
          >
            <Wifi size={15} aria-hidden="true" />
            <Volume2 size={15} aria-hidden="true" />
            <BatteryMedium size={17} aria-hidden="true" />
          </button>
          <button
            type="button" data-taskbar-item
            className={open === 'calendar' ? 'lt-clock is-open' : 'lt-clock'}
            aria-label={`Calendar. ${time}, ${date}`}
            aria-haspopup="dialog" aria-expanded={open === 'calendar'}
            onClick={() => toggleFlyout('calendar')}
          >
            <span>{time}</span>
            <span>{date}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
