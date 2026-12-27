---
name: liquid-glass-taskbar-windows-11-style
description: Build a liquid glass floating taskbar in Windows 11 style with true SVG refraction in backdrop filter, custom filled app icons, magnetic magnification, a travelling fluid indicator, Start and search flyouts, quick settings, calendar, context menus, keyboard support and reduced motion handling.
---

# Liquid Glass Taskbar, Windows 11 Style

Use this skill when building a desktop style navigation bar, dock or taskbar component for the web. The result should feel like one floating piece of glass, not a row of ordinary buttons.

## Build target

Create one self contained component. A single HTML file is ideal for sharing, with inline CSS and JavaScript and inline SVG icons. A React version can use the same structure with Lucide icons.

Include:

1. A floating centre taskbar with a four pane Start orb, a search pill and pinned apps.
2. A separate glass system tray with quick settings, sound, battery and a live clock.
3. Magnetic magnification. Icons grow smoothly as the cursor approaches and settle back when it leaves.
4. Running indicators. A small dot marks a running app and a glowing liquid pill marks the active app.
5. Window previews on hover for running apps.
6. A Start flyout with search, a pinned app grid, recommended items and a user footer.
7. A search flyout that filters apps while typing.
8. Quick settings toggles, a volume slider and battery status.
9. A calendar flyout with today highlighted.
10. Right click menus for the bar and for individual apps, including pin and unpin.
11. Optional top or bottom placement.

## Glass recipe: liquid, not frost

Frosted glass is blur plus white opacity. Liquid glass bends what is behind it.

1. Define an SVG filter once: `feTurbulence` fractal noise, baseFrequency about
   0.009 by 0.014, two octaves, softened with `feGaussianBlur`, feeding
   `feDisplacementMap` with scale around 48. Expose the scale as a prop or
   slider so refraction strength is tunable.
2. Reference it from backdrop filter on desktop widths:
   `backdrop-filter: blur(4px) url(#liquid) saturate(1.9) brightness(1.07)`.
   Keep blur low. High blur is what makes glass read as frost.
3. Phones and small widths fall back to `blur(8px) saturate(1.7)`. Displacement
   over a full bar is expensive on low end Android GPUs and blur alone still
   reads clearly there.
4. Specular highlight: a pseudo element with a radial sheen at the top left and
   a diagonal light band. Pointer events none, children above it.
5. Chromatic edge: inset shadows, pink from the left, cyan from the right, plus
   a bright inset top line. Subtle. It should feel like light splitting, not
   look like a rainbow border.
6. Cursor glow: a soft accent radial that follows the pointer inside the bar.
7. Wallpaper matters: sculptural ribbons or shapes with sharp colour edges
   crossing behind the bar. Refraction is invisible over a soft gradient.
8. Corner radius about 26px for the bar, 20px flyouts. Deep soft outer shadow.

## Icons

Draw filled app icons, not outline glyphs on tinted squares. Each app gets a
gradient tile, a hand drawn white or duotone glyph, a gloss overlay and an
inner bottom shadow. Twelve icons, one geometry language, zero image files.
Outline icon fonts read as low effort at taskbar size.

## Fluid indicator

One blob under the active app, not a per icon underline. Measure the active
icon centre relative to the bar, transition left with a spring easing, and
stretch scaleX with distance travelled before settling back to one.

## Magnetic motion

For each app icon, measure the horizontal distance from the cursor to the icon centre. Convert distance to influence with a quadratic falloff across roughly 130px. Scale the icon up to about 1.55 at the centre and lift it slightly.

Ease toward the target. In React, use a requestAnimationFrame spring loop. In plain JavaScript, update transforms on pointer move and keep the last cursor position so a hover preview rerender does not cancel magnification.

Respect `prefers-reduced-motion`. When reduced motion is requested, remove magnification and flyout entrance animation.

## Interaction rules

- Only one flyout or menu should be open at a time.
- Escape closes flyouts and menus.
- Clicking outside the taskbar closes them.
- Arrow keys move across taskbar items. Home and End jump to the ends.
- Every control needs an accessible label.
- Focus rings must stay visible against glass.
- Search inputs should keep focus and cursor position while results update.
- Pin and unpin must update the visible apps immediately.
- Launching an app marks it active and running.

## Visual quality bar

- Filled gradient icon tiles with gloss. No outline icon font for apps.
- Premium type: a tight grotesque for UI, one serif italic accent word in display type. Default system font everywhere reads unfinished.
- Dark sculptural stage first, porcelain light theme as its sibling. Sharp wallpaper edges behind glass so refraction shows.
- Check the bar at desktop and mobile widths. On small screens, hide secondary tray controls before shrinking tap targets into uselessness.
- Inspect screenshots at full size. Fix clipped previews, uneven alignment, weak contrast and any icon that reads as a different object.

## Acceptance checks

Before calling it done, verify:

1. The file opens standalone with no build step and no image assets.
1b. Computed backdrop filter on desktop contains the SVG filter url, and the refraction control changes the displacement scale.
2. Hover magnification reaches a clearly visible scale.
3. Start shows the full pinned grid.
4. Searching for part of an app name returns only matching apps.
5. Quick settings toggles change state.
6. The calendar highlights the current day.
7. Right click menus open and pin or unpin works.
8. Keyboard arrows and Escape work.
9. There are no console errors.
10. For Saucepin, the live component file stays under the 100,000 character limit. Ship the nav bar only in that file, with minified CSS and JavaScript and no embedded font data. Keep demo page extras like glass labs, snap windows and hero sections in the separate live demo, not in the component file.


## Touch and responsive rules

- Magnification must work without hover: dragging a finger across the bar magnifies icons and must not launch an app on release. A plain tap launches. Long press an app or the bar for the context menu, same as right click.
- Changing the magnification control should pulse the centre icons once so the change is visible on touch devices.
- Glass blur must drive every glass surface from one variable, and the wallpaper needs some sharp detail (dots, lines, shapes) behind the glass or blur changes will be invisible over soft gradients. Keep glass opacity low enough for the blur to read.
- At small widths the bar flexes: Start, all pinned apps, tray button and clock stay visible and fit inside the viewport with no horizontal scroll. Below 600px the search pill hides (search lives inside Start) because it costs a whole icon slot. Slots are `flex: 1 1 0` with `min-width: 0`, the tile width is `min(38px, calc(100% - 4px))` with `aspect-ratio: 1`, and the item button needs `padding: 0` and `grid-template-columns: minmax(0, 1fr)` or the tile percentage resolves against a shrunken grid area. A fixed tile wider than its slot is what makes icons overlap on Android. Flyouts cap their height to the viewport and scroll internally.
- On phones cap magnification (about 0.42 extra scale, 96px influence radius) and lift with `transform-origin: 50% 100%`, so a magnified tile rises above the bar instead of covering neighbours. Give the magnified button a z-index.
- Android Chrome backdrop blur: keep the taskbar outside any ancestor with overflow, filter, opacity or blend modes, because those can stop the glass sampling the wallpaper behind it. Use both `backdrop-filter` and `-webkit-backdrop-filter`, keep glass opacity low (about 0.16 white over a sharp patterned wallpaper), avoid huge `filter: blur()` wallpaper blobs and `mix-blend-mode` grain on low end phones, and give the blur control a wide range (0 to 48px) so the change is unmistakable. Add an `@supports not` fallback with a near opaque surface.
- Demo pages stack hero, window and controls in normal flow below desktop widths instead of absolute positioning, so sections can never overlap. Snap layouts, minimise and close stay reachable on mobile.
