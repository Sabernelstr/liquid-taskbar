# Saucepin submission

## Title

Liquid glass taskbar, Windows 11 style

## Kind of post

Code

## Category

Component

## What did you make?

I rebuilt the taskbar as one piece of liquid glass, Windows 11 style. Not frosted glass. Liquid.

The wallpaper bends at the edges of the bar. That is an SVG displacement filter inside backdrop filter, with a specular highlight and a faint chromatic edge, so colour refracts instead of just blurring. Move your cursor across the pinned apps and they magnify magnetically. A single liquid indicator travels to the active app and stretches with the distance. Hover a running app and its window preview floats up.

Every app icon is custom drawn. Filled gradient tiles with gloss, twelve of them, zero image files. Start opens a glass menu with pinned apps and recommended files. Search filters as you type. The tray is its own glass pill with quick settings, and the clock opens a calendar. Right click or long press for pin and unpin.

Tune magnification, blur and refraction live in the glass lab. Snap layouts, keyboard support, reduced motion and a phone layout that keeps every icon inside the bar are built in.

## Live component name

Liquid Taskbar

## Live component code file

`submission/index.html`

Paste the full contents of that file into the Saucepin live component editor as `index.html`.

## Recipe

Skill

## Skill file

`submission/SKILL.md`

Paste the full contents of that file into the Saucepin SKILL.md editor.

## Made with

Other

Write Muse if Saucepin asks for the tool name.

## Model

Other

## Live link

https://liquid-taskbar.vercel.app

## Media upload order

1. `submission/media/01-desktop-dark.webp`
2. `submission/media/02-start-menu.webp`
3. `submission/media/03-desktop-light.webp`
4. `submission/media/04-taskbar-zoom.webp`

## Help others use it

Assets: none needed. Custom inline SVG icons, CSS gradients, one SVG refraction filter.

References: Windows 11 style taskbar behaviour, including Start, search, system tray, calendar, snap layouts and context menus.

Source files: use `submission/index.html` for the live component and `submission/SKILL.md` for the recipe.
