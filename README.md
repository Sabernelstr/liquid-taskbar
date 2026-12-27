# Liquid glass taskbar, Windows 11 style

A floating taskbar poured in liquid glass, built by Daniel Fuster.
Original component inspired by the magnetic dock format, not a copy of any existing post.

**Live demo:** https://liquid-taskbar.vercel.app

## Preview

![Desktop dark](submission/media/01-desktop-dark.webp)

![Start menu](submission/media/02-start-menu.webp)

![Desktop light](submission/media/03-desktop-light.webp)

![Taskbar zoom](submission/media/04-taskbar-zoom.webp)

## What changed in v2

Saucepin moderation called v1 low quality: generic outline icons, flat palette,
default font, frosted glass. This version is a new identity, not a tweak.

- True liquid glass: SVG `feTurbulence` plus `feDisplacementMap` referenced from
  `backdrop-filter`, so the wallpaper bends at the bar edges. Specular top
  highlight, chromatic edge, cursor glow inside the glass, low blur so it
  stays clear instead of frosty. Phones fall back to blur plus saturation.
- Custom filled app icons: twelve hand drawn SVG glyphs on gradient gloss
  tiles. No outline icon font for apps, zero image files.
- Fluid indicator: one blob travels to the active app and stretches with
  distance travelled, then settles.
- New stage: sculptural aurora ribbons with sharp colour edges behind the
  glass, Inter Tight display type with an Instrument Serif italic accent,
  dark first with a porcelain light theme.
- Glass lab controls: magnification, blur and refraction sliders, accent,
  wallpaper, position, theme, copy React code, copy prompt.

## Features

- Magnetic magnification, hover on desktop, touch drag on phones capped so
  tiles lift instead of overlapping
- Start orb and glass Start menu, live search, recommended files
- Separate tray pill: quick settings, volume, battery, clock, calendar
- Right click or long press menus, pin and unpin, top or bottom placement
- Window previews, demo window with snap layouts
- Keyboard arrows, Escape, focus rings, aria labels, reduced motion
- Responsive 320px to desktop, tested 62/62 including Android widths

## Run locally

```bash
npm install
npm run dev      # http://127.0.0.1:5178
npm run build
npm run preview  # http://127.0.0.1:4178
node test.mjs    # against the preview server
```

## Inside

- `src/LiquidTaskbar.jsx` the reusable component, refraction filter included
- `src/icons.jsx` the twelve custom app icons and Start orb
- `src/taskbar.css` glass recipe, specular and chromatic edges, fluid pill
- `src/App.jsx` demo stage, aurora wallpaper, snap layouts, glass lab
- `submission/` Saucepin pack: single file `index.html` live component,
  `SKILL.md` recipe, paste ready copy and media
