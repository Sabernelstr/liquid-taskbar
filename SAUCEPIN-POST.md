# Saucepin post draft

Status: draft only. Nothing posted or deployed. Daniel approves first.

## Title

Liquid glass taskbar, Windows 11 style

## Description

I built a liquid glass taskbar in Windows 11 style, one floating piece of glass.

Move your cursor across the pinned apps and they magnify magnetically, eased with a spring loop. The active app sits on a glowing liquid pill. Hover a running app and its window preview floats up.

Start opens a glass menu with pinned apps and recommended files. Search filters apps as you type. The tray is its own glass pill with quick settings toggles, and the clock opens a calendar with today highlighted. Right click the bar or any app for a context menu with pin and unpin.

The demo window has real snap layouts. Hover maximise, pick a layout, and the window glides into place.

Tune it live with magnification, glass blur, accent colour, wallpaper scene, top or bottom position, and light or dark theme. Full keyboard support, visible focus rings, reduced motion respected. Lucide icons only, zero image files.

Copy the React component or copy the prompt and build your own version.

## Recipe prompt

Build a liquid glass taskbar in Windows 11 style, as one React component with Lucide icons and no image assets.

Floating centre glass bar with backdrop blur and saturation, a four pane Start orb, a search pill, and pinned apps that magnify magnetically as the cursor passes, eased with a spring loop in requestAnimationFrame. Running apps get a dot, the active app gets a liquid pill indicator in the accent colour. Hovering a running app shows a window preview thumbnail.

Start opens a glass flyout with search, a pinned grid, recommended files and a user footer. Search opens its own flyout that filters apps live. The system tray is a separate glass pill with quick settings toggles, a volume slider, battery, and a clock that opens a calendar flyout with today highlighted. Right clicking the bar or an app opens a glass context menu with pin and unpin.

Add snap layouts. Hovering the maximise button of a demo window shows layout thumbnails, clicking one animates the window into that zone. Full keyboard support with arrow keys across the bar, Escape closes flyouts, visible focus rings, aria labels everywhere, and prefers reduced motion respected. Props for accent colour, glass blur, magnification strength, top or bottom position, and light or dark theme. Show it over colourful wallpaper scenes so the glass refraction actually reads.

## Skill notes

One component file plus one CSS file. Props are accent, blur, magnification, position, theme, activeApp, runningApps, onLaunch and onTogglePosition. Magnification targets come from cursor distance to each icon centre with a quadratic falloff, then a requestAnimationFrame spring eases every scale toward its target. Flyouts share one glass recipe with stronger blur than the bar. Snap layouts are plain percentage cells, so new layouts are one array entry.

## Tags

React, component, navigation, glass, Windows, taskbar, dock, Lucide, interaction

## Image order

1. screenshots/desktop-light.png
2. screenshots/desktop-start.png
3. screenshots/desktop-dark.png
4. screenshots/desktop-calendar.png
5. screenshots/desktop-snap.png
6. screenshots/mobile-light.png

## Before posting checklist

1. Daniel approves the title and description.
2. Deploy the gallery and add the live link.
3. Confirm the Saucepin account name to post under.
4. Attach the component and CSS files from the src folder.
