# Liquid glass taskbar, Windows 11 style

A floating taskbar in liquid glass, Windows 11 style, built by Daniel Fuster.
Original component inspired by the magnetic dock format, not a copy of any existing post.

**Live demo:** https://liquid-taskbar.vercel.app

## Preview

Open the live demo above to try the taskbar, Start menu, tray, calendar and
snap layouts. 

![Desktop in light mode](submission/media/01-desktop-light.webp)

![Start menu](submission/media/02-start-menu.webp)

![Desktop in dark mode](submission/media/03-desktop-dark.webp)

![Taskbar close-up](submission/media/04-taskbar-zoom.webp)


## Features

- Floating centre glass taskbar with spring magnetic magnification on pinned apps
  (hover on desktop, touch drag on phones, capped on small screens so tiles lift
  instead of overlapping neighbours)
- Liquid pill indicator on the active app, running dots, window preview thumbnails
- Start orb and glass Start menu with pinned apps, recommended files and live search
- Search pill with a flyout that filters apps as you type
- Separate glass system tray: quick settings toggles, volume, battery, and a clock
  that opens a calendar flyout with today highlighted
- Right click (or long press) context menus with pin and unpin, taskbar top or bottom
- Demo window with working snap layouts: full, halves, quarters and thirds
- Controls for magnification strength, glass blur (0 to 48px, drives every glass
  surface), accent colour, wallpaper scene, position and light or dark theme
- Copy React code and copy prompt buttons in the demo
- Full keyboard navigation, visible focus rings, aria labels, reduced motion support
- Fully responsive from 320px phones to desktop, zero image files in the component

## Run locally

```bash
npm install
npm run dev      # http://127.0.0.1:5178
npm run build
npm run preview  # http://127.0.0.1:4178
```

## What is inside

- `src/LiquidTaskbar.jsx` the reusable component
- `src/taskbar.css` all taskbar styles; glass uses backdrop blur plus saturation,
  props drive accent colour, blur, magnification, position and theme
- `src/App.jsx` the demo stage with wallpaper scenes, snap layouts and controls
- `submission/` the Saucepin submission pack: a single self contained `index.html`
  live component (inline CSS, JavaScript and SVG icons, no build step), the
  `SKILL.md` recipe, paste ready post copy and media

## Saucepin

Built for Saucepin as a Code / Component post: "Liquid glass taskbar, Windows 11
style", with the live demo above, the standalone component in
`submission/index.html` and the recipe in `submission/SKILL.md`.
See `submission/PASTE-READY.md` for the full submission fields.

## Notes

- Lucide icons in the React demo, inline SVG in the standalone component
- Android note: glass opacity stays low and the wallpaper keeps sharp detail behind
  the bar, so backdrop blur changes are clearly visible on phone GPUs
