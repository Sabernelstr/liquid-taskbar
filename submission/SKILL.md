---
name: liquid-glass-taskbar-windows-11-style
description: Build a liquid glass floating taskbar in Windows 11 style with magnetic app magnification, Start and search flyouts, quick settings, calendar, context menus, keyboard support and reduced motion handling.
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

## Glass recipe

Use layered translucency rather than flat opacity:

- Background: a soft white gradient over a translucent white or dark surface.
- Backdrop filter: blur around 22px with saturation around 1.7.
- Border: one translucent light stroke.
- Shadows: a deep soft outer shadow, an inset top highlight and a faint inset bottom edge.
- Flyouts: stronger blur and a more opaque surface than the bar.
- Corner radius: about 22px for the bar and 20px for flyouts.

Show the component over a colourful wallpaper or gradient scene. Liquid glass only reads when colour moves behind it. Test light and dark themes.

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

- Use one icon family and one stroke weight.
- Give each app a restrained tint. Colour supports recognition, it should not turn the bar into a rainbow.
- Keep labels short and typography close to a desktop system font.
- Check the bar at desktop and mobile widths. On small screens, hide secondary tray controls before shrinking tap targets into uselessness.
- Inspect screenshots at full size. Fix clipped previews, uneven alignment, weak contrast and any icon that reads as a different object.

## Acceptance checks

Before calling it done, verify:

1. The file opens standalone with no build step and no image assets.
2. Hover magnification reaches a clearly visible scale.
3. Start shows the full pinned grid.
4. Searching for part of an app name returns only matching apps.
5. Quick settings toggles change state.
6. The calendar highlights the current day.
7. Right click menus open and pin or unpin works.
8. Keyboard arrows and Escape work.
9. There are no console errors.


## Touch and responsive rules

- Magnification must work without hover: dragging a finger across the bar magnifies icons and must not launch an app on release. A plain tap launches. Long press an app or the bar for the context menu, same as right click.
- Changing the magnification control should pulse the centre icons once so the change is visible on touch devices.
- Glass blur must drive every glass surface from one variable, and the wallpaper needs some sharp detail (dots, lines, shapes) behind the glass or blur changes will be invisible over soft gradients. Keep glass opacity low enough for the blur to read.
- At small widths the bar flexes: Start, all pinned apps, tray button and clock stay visible and fit inside the viewport with no horizontal scroll. Below 600px the search pill hides (search lives inside Start) because it costs a whole icon slot. Slots are `flex: 1 1 0` with `min-width: 0`, the tile width is `min(38px, calc(100% - 4px))` with `aspect-ratio: 1`, and the item button needs `padding: 0` and `grid-template-columns: minmax(0, 1fr)` or the tile percentage resolves against a shrunken grid area. A fixed tile wider than its slot is what makes icons overlap on Android. Flyouts cap their height to the viewport and scroll internally.
- On phones cap magnification (about 0.42 extra scale, 96px influence radius) and lift with `transform-origin: 50% 100%`, so a magnified tile rises above the bar instead of covering neighbours. Give the magnified button a z-index.
- Android Chrome backdrop blur: keep the taskbar outside any ancestor with overflow, filter, opacity or blend modes, because those can stop the glass sampling the wallpaper behind it. Use both `backdrop-filter` and `-webkit-backdrop-filter`, keep glass opacity low (about 0.16 white over a sharp patterned wallpaper), avoid huge `filter: blur()` wallpaper blobs and `mix-blend-mode` grain on low end phones, and give the blur control a wide range (0 to 48px) so the change is unmistakable. Add an `@supports not` fallback with a near opaque surface.
- Demo pages stack hero, window and controls in normal flow below desktop widths instead of absolute positioning, so sections can never overlap. Snap layouts, minimise and close stay reachable on mobile.
