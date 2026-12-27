import puppeteer from 'puppeteer-core';
const CHROME = '/home/hatch/workspace/tools/shorts-stack/.cache/puppeteer/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell';
const URL = process.env.TEST_URL || 'http://127.0.0.1:4178/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, detail = '') => { results.push([name, ok, detail]); console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${detail}`); };
const browser = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-gpu'] });

async function newPage(width, height, touch = false) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, isMobile: touch, hasTouch: touch, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => check(`pageerror@${width}`, false, e.message));
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await sleep(600);
  return page;
}
const overlap = (page) => page.evaluate(() => {
  const els = ['.hero', '.window', '.controls'].map((s) => document.querySelector(s)).filter(Boolean);
  const rects = els.map((el) => { const r = el.getBoundingClientRect(); return { c: el.className, l: r.left, r: r.right, t: r.top + scrollY, b: r.bottom + scrollY }; });
  const bad = [];
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
    const a = rects[i], b = rects[j];
    if (a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b) bad.push(`${a.c} x ${b.c}`);
  }
  return { bad, scrollW: document.documentElement.scrollWidth, innerW: innerWidth,
    taskbar: (() => { const r = document.querySelector('.lt-shell').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; })() };
});

// Responsive sweep
for (const [w, h] of [[320, 700], [360, 740], [390, 844], [412, 860], [768, 1024], [1024, 768], [1440, 900]]) {
  const page = await newPage(w, h, w < 600);
  const o = await overlap(page);
  check(`responsive ${w}`, o.bad.length === 0 && o.scrollW <= o.innerW + 1 && o.taskbar[0] >= 0 && o.taskbar[1] <= w,
    `overlap=${o.bad.join('|') || 'none'} scrollW=${o.scrollW}/${o.innerW} bar=${o.taskbar}`);
  const vis = await page.evaluate(() => ({
    window: !!document.querySelector('.window'),
    search: innerWidth > 600
      ? getComputedStyle(document.querySelector('.lt-search-pill')).display !== 'none'
      : getComputedStyle(document.querySelector('.lt-search-pill')).display === 'none'
        && !!document.querySelector('[aria-label="Start"]'),
    trayBtn: getComputedStyle(document.querySelector('.lt-tray-more')).display !== 'none' ||
             getComputedStyle(document.querySelector('.lt-tray-group')).display !== 'none' ||
             getComputedStyle(document.querySelector('.lt-clock')).display !== 'none',
    apps: document.querySelectorAll('[data-app-id]').length,
  }));
  check(`features visible ${w}`, vis.window && vis.search && vis.trayBtn && vis.apps === 8, JSON.stringify(vis));
  const tiles = await page.evaluate(() => {
    const bar = document.querySelector('.lt-bar').getBoundingClientRect();
    const tray = document.querySelector('.lt-tray').getBoundingClientRect();
    const ts = [...document.querySelectorAll('.lt-app-icon')].map((e) => e.getBoundingClientRect());
    let overlap = 0;
    for (let i = 1; i < ts.length; i++) overlap = Math.max(overlap, ts[i - 1].right - ts[i].left);
    return { overlap: +overlap.toFixed(1), tileW: +ts[0].width.toFixed(1),
      inside: ts.every((t) => t.left >= bar.left - 0.5 && t.right <= bar.right + 0.5),
      trayClear: bar.right <= tray.left + 0.5 };
  });
  check(`tiles fit ${w}`, tiles.overlap <= 0.5 && tiles.inside && tiles.trayClear, JSON.stringify(tiles));
  await page.screenshot({ path: `screenshots/check-${w}.png` });
  await page.close();
}

// Desktop interactions
{
  const page = await newPage(1440, 900);
  const setRange = async (label, val) => page.evaluate(([l, v]) => {
    const el = document.querySelector(`[aria-label="${l}"]`);
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
  }, [label, val]);
  // Blur: computed backdrop-filter must change on taskbar + controls + window
  await setRange('Glass blur', 0); await sleep(300);
  const blurLow = await page.evaluate(() => ['.lt-bar', '.controls', '.window'].map((s) => getComputedStyle(document.querySelector(s)).backdropFilter));
  await setRange('Glass blur', 48); await sleep(300);
  const blurHigh = await page.evaluate(() => ['.lt-bar', '.controls', '.window'].map((s) => getComputedStyle(document.querySelector(s)).backdropFilter));
  check('blur slider all glass', blurLow.every((b) => b.includes('blur(0px)')) && blurHigh.every((b) => /blur\((2[18]|48)/.test(b)),
    `${blurLow[0]} -> ${blurHigh[0]}`);
  check('liquid refraction filter', blurHigh[0].includes('url(') || blurHigh[0].includes('lt-liquid'), blurHigh[0]);
  await setRange('Refraction strength', 64); await sleep(250);
  check('refraction slider drives displacement', await page.evaluate(() =>
    document.querySelector('feDisplacementMap')?.getAttribute('scale') === '64'));
  await setRange('Refraction strength', 36); await sleep(200);
  check('custom filled icons', await page.evaluate(() =>
    document.querySelectorAll('[data-app-id] .app-tile svg').length === 8 &&
    !!document.querySelector('.lt-fluid-pill')));
  // Magnification: slider pulse + hover scale, and 0 = no scale
  await setRange('Magnification strength', 1); await sleep(500);
  const pulse = await page.evaluate(() => Math.max(...[...document.querySelectorAll('.lt-app-icon')].map((e) => {
    const m = e.style.transform.match(/scale\(([\d.]+)\)/); return m ? +m[1] : 1;
  })));
  check('magnification slider pulse', pulse > 1.5, `maxScale=${pulse.toFixed(2)}`);
  await sleep(1200);
  const box = await page.evaluate(() => { const r = document.querySelector('[aria-label="Music"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.move(box.x - 260, box.y, { steps: 10 }); await page.mouse.move(box.x, box.y, { steps: 16 }); await sleep(600);
  const hoverScale = await page.evaluate(() => document.querySelector('[aria-label="Music"] .lt-app-icon').style.transform);
  const preview = await page.evaluate(() => { const p = document.querySelector('.lt-preview'); const a = document.querySelector('[aria-label="Music"]').getBoundingClientRect();
    return p ? Math.abs(p.getBoundingClientRect().left + p.getBoundingClientRect().width / 2 - (a.left + a.width / 2)) : -1; });
  check('hover magnification + preview above app', /scale\(1\.[5-9]|scale\(2/.test(hoverScale) && preview >= 0 && preview < 40, `${hoverScale} previewOff=${Math.round(preview)}`);
  await setRange('Magnification strength', 0); await sleep(1400);
  await page.mouse.move(box.x - 200, box.y, { steps: 8 }); await page.mouse.move(box.x, box.y, { steps: 12 }); await sleep(500);
  const zeroScale = await page.evaluate(() => document.querySelector('[aria-label="Music"] .lt-app-icon').style.transform);
  check('magnification 0 = flat', /scale\(1(\.000)?\)/.test(zeroScale), zeroScale);
  await setRange('Magnification strength', 0.65); await setRange('Glass blur', 8); await sleep(1300);
  // Accent / wallpaper / position / dark
  await page.evaluate(() => document.querySelector('[aria-label="Saucepin orange"]').click()); await sleep(200);
  check('accent', await page.evaluate(() => document.querySelector('.stage').style.getPropertyValue('--accent') === '#ff6a2c'));
  await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent === 'Ember').click()); await sleep(200);
  check('wallpaper', await page.evaluate(() => document.querySelector('.stage').className.includes('scene-ember')));
  await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent === 'Top').click()); await sleep(300);
  const topY = await page.evaluate(() => document.querySelector('.lt-shell').getBoundingClientRect().top);
  check('position top', topY < 40, `top=${Math.round(topY)}`);
  await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent === 'Bottom').click()); await sleep(300);
  await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Light').click()); await sleep(200);
  check('light', await page.evaluate(() => document.querySelector('.stage').className.includes('theme-light')));
  await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Dark').click()); await sleep(200);
  check('dark', await page.evaluate(() => document.querySelector('.stage').className.includes('theme-dark')));
  // Copy (grant clipboard)
  const ctx = browser.defaultBrowserContext();
  try { await ctx.overridePermissions(URL, ['clipboard-read', 'clipboard-write']); } catch {}
  await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Copy prompt')).click()); await sleep(500);
  check('copy prompt', await page.evaluate(() => document.querySelector('.status').textContent.includes('Prompt copied')),
    await page.evaluate(() => document.querySelector('.status').textContent));
  await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Copy React')).click()); await sleep(500);
  check('copy code', await page.evaluate(() => document.querySelector('.status').textContent.includes('copied')));
  // Start + start search filter + pin toggle
  await page.evaluate(() => document.querySelector('[aria-label="Start"]').click()); await sleep(400);
  await page.keyboard.type('mus'); await sleep(400);
  const startResults = await page.evaluate(() => [...document.querySelectorAll('.lt-start-app small')].map((e) => e.textContent));
  check('start search filters', startResults.length === 1 && startResults[0] === 'Music', startResults.join(','));
  await page.evaluate(() => { const i = document.querySelector('.lt-start-search input'); i.focus(); document.execCommand('selectAll'); document.execCommand('delete'); });
  await sleep(300);
  await page.evaluate(() => document.querySelector('[aria-label="Unpin Mail from taskbar"]').click()); await sleep(300);
  check('unpin via Start', await page.evaluate(() => !document.querySelector('[data-app-id="mail"]')));
  await page.evaluate(() => document.querySelector('[aria-label="Pin Mail to taskbar"]').click()); await sleep(300);
  check('re-pin via Start', await page.evaluate(() => !!document.querySelector('[data-app-id="mail"]')));
  await page.keyboard.press('Escape'); await sleep(200);
  // Search flyout
  await page.evaluate(() => document.querySelector('[aria-label="Search"]').click()); await sleep(400);
  await page.keyboard.type('cod'); await sleep(300);
  check('search flyout', await page.evaluate(() => [...document.querySelectorAll('.lt-search-list strong')].map((e) => e.textContent).join() === 'Code'));
  await page.keyboard.press('Escape'); await sleep(200);
  // Tray + toggles + volume
  await page.evaluate(() => document.querySelector('.lt-tray-group').click()); await sleep(400);
  await page.evaluate(() => [...document.querySelectorAll('.lt-quick')].find((b) => b.textContent.includes('Wi-Fi')).click()); await sleep(200);
  check('tray toggle', await page.evaluate(() => document.querySelector('.status').textContent.includes('Wi-Fi off')));
  await page.evaluate(() => { const el = document.querySelector('[aria-label="Volume"]');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '30');
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); });
  await sleep(200);
  check('volume', await page.evaluate(() => document.querySelector('.lt-volume-out').textContent === '30%'));
  await page.evaluate(() => [...document.querySelectorAll('.lt-quick')].find((b) => b.textContent.includes('Night light')).click()); await sleep(200);
  check('night light toggles theme', await page.evaluate(() => document.querySelector('.stage').className.includes('theme-light')));
  await page.keyboard.press('Escape'); await sleep(200);
  await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Dark').click()); await sleep(200);
  // Calendar
  await page.evaluate(() => document.querySelector('.lt-clock').click()); await sleep(400);
  check('calendar today', await page.evaluate(() => !!document.querySelector('.lt-cal-day.is-today')));
  await page.keyboard.press('Escape'); await sleep(200);
  // Context menu + pin/unpin + move
  const mail = await page.evaluate(() => { const r = document.querySelector('[data-app-id="mail"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.click(mail.x, mail.y, { button: 'right' }); await sleep(400);
  check('app context menu', await page.evaluate(() => !!document.querySelector('.lt-app-menu')));
  await page.evaluate(() => [...document.querySelectorAll('.lt-app-menu button')].find((b) => b.textContent.includes('Unpin')).click()); await sleep(300);
  check('unpin via menu', await page.evaluate(() => !document.querySelector('[data-app-id="mail"]')));
  const barBox = await page.evaluate(() => { const r = document.querySelector('.lt-bar').getBoundingClientRect(); return { x: r.left + 4, y: r.top + r.height / 2 }; });
  await page.mouse.click(barBox.x, barBox.y, { button: 'right' }); await sleep(400);
  check('bar context menu', await page.evaluate(() => !!document.querySelector('.lt-context')));
  await page.keyboard.press('Escape'); await sleep(200);
  // Snap via click (touch path) + minimise/close/restore
  await page.evaluate(() => document.querySelector('[aria-label="Maximise and snap layouts"]').click()); await sleep(400);
  check('snap popover on click', await page.evaluate(() => !!document.querySelector('.snap-pop')));
  const wBefore = await page.evaluate(() => document.querySelector('.window').getBoundingClientRect().width);
  await page.evaluate(() => document.querySelector('[aria-label="Snap Left half"]').click()); await sleep(700);
  const wAfter = await page.evaluate(() => document.querySelector('.window').getBoundingClientRect().width);
  check('snap resizes', Math.abs(wAfter - wBefore) > 30, `${Math.round(wBefore)}->${Math.round(wAfter)}`);
  await page.evaluate(() => document.querySelector('[aria-label="Minimise"]').click()); await sleep(300);
  check('minimise hides', await page.evaluate(() => !document.querySelector('.window')));
  await page.evaluate(() => document.querySelector('[data-app-id="browser"]').click()); await sleep(300);
  check('taskbar restores', await page.evaluate(() => !!document.querySelector('.window')));
  await page.evaluate(() => document.querySelector('.window-close').click()); await sleep(300);
  check('close hides + unruns', await page.evaluate(() => !document.querySelector('.window') && !document.querySelector('[data-app-id="browser"] .lt-pill')));
  await page.evaluate(() => document.querySelector('[data-app-id="browser"]').click()); await sleep(300);
  // Keyboard arrows
  await page.evaluate(() => document.querySelector('[aria-label="Start"]').focus());
  await page.keyboard.press('ArrowRight'); await sleep(150);
  check('keyboard arrow', await page.evaluate(() => document.activeElement.getAttribute('aria-label') === 'Search'));
  await page.keyboard.press('End'); await sleep(150);
  check('keyboard End', await page.evaluate(() => document.activeElement.className.includes('lt-clock')));
  const pillBefore = await page.evaluate(() => document.querySelector('.lt-fluid-pill').style.left);
  await page.evaluate(() => document.querySelector('[data-app-id="music"]').click()); await sleep(700);
  const pillAfter = await page.evaluate(() => document.querySelector('.lt-fluid-pill').style.left);
  check('fluid pill travels to active app', pillBefore !== pillAfter, `${pillBefore} -> ${pillAfter}`);
  await page.screenshot({ path: 'screenshots/desktop-dark.png' });
  await page.close();
}

// Mobile touch: drag magnify (no launch), long press menu, tap launch, flyouts fit
{
  const page = await newPage(390, 844, true);
  const pts = await page.evaluate(() => {
    const a = document.querySelector('[data-app-id="browser"]').getBoundingClientRect();
    const b = document.querySelector('[data-app-id="settings"]').getBoundingClientRect();
    return { x1: a.left + a.width / 2, x2: b.left + b.width / 2, y: a.top + a.height / 2 };
  });
  await page.touchscreen.touchStart(pts.x1, pts.y);
  for (let i = 1; i <= 10; i++) { await page.touchscreen.touchMove(pts.x1 + (pts.x2 - pts.x1) * i / 10, pts.y); await sleep(40); }
  const dragScale = await page.evaluate(() => Math.max(...[...document.querySelectorAll('.lt-app-icon')].map((e) => {
    const m = e.style.transform.match(/scale\(([\d.]+)\)/); return m ? +m[1] : 1; })));
  await page.touchscreen.touchEnd(); await sleep(400);
  check('touch drag magnifies capped, no launch', dragScale > 1.25 && dragScale <= 1.45 &&
    await page.evaluate(() => document.querySelector('.window h2').textContent === 'Browser'), `scale=${dragScale.toFixed(2)}`);
  // long press app
  const mp = await page.evaluate(() => { const r = document.querySelector('[data-app-id="music"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.touchscreen.touchStart(mp.x, mp.y); await sleep(750); await page.touchscreen.touchEnd(); await sleep(400);
  check('long press app menu', await page.evaluate(() => !!document.querySelector('.lt-app-menu')));
  await page.touchscreen.tap(195, 300); await sleep(300);
  // tap launch
  await page.touchscreen.tap(mp.x, mp.y); await sleep(400);
  check('tap launches', await page.evaluate(() => document.querySelector('.window h2').textContent === 'Music'));
  // Start flyout fits + search reachable
  await page.evaluate(() => document.querySelector('[aria-label="Start"]').click()); await sleep(500);
  const fit = await page.evaluate(() => { const r = document.querySelector('.lt-start').getBoundingClientRect();
    return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top) }; });
  check('mobile Start fits', fit.l >= 0 && fit.r <= 390 && fit.t >= 0, JSON.stringify(fit));
  await page.screenshot({ path: 'screenshots/mobile-start.png' });
  await page.keyboard.press('Escape'); await sleep(200);
  await page.evaluate(() => document.querySelector('.lt-search-pill').click()); await sleep(400);
  check('mobile search opens', await page.evaluate(() => !!document.querySelector('.lt-search-flyout')));
  await page.keyboard.press('Escape'); await sleep(200);
  await page.evaluate(() => document.querySelector('.lt-tray-more').click()); await sleep(400);
  check('mobile tray opens', await page.evaluate(() => !!document.querySelector('.lt-tray-flyout')));
  await page.keyboard.press('Escape'); await sleep(200);
  await page.evaluate(() => document.querySelector('.lt-clock').click()); await sleep(400);
  check('mobile calendar opens', await page.evaluate(() => !!document.querySelector('.lt-calendar')));
  await page.keyboard.press('Escape'); await sleep(200);
  // snap on mobile
  await page.evaluate(() => { document.querySelector('.window').scrollIntoView(); });
  await sleep(300);
  await page.evaluate(() => document.querySelector('[aria-label="Maximise and snap layouts"]').click()); await sleep(400);
  check('mobile snap popover', await page.evaluate(() => !!document.querySelector('.snap-pop')));
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(300);
  await page.screenshot({ path: 'screenshots/mobile-light.png' });
  await page.close();
}

const failed = results.filter((r) => !r[1]);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
await browser.close();
process.exit(failed.length ? 1 : 0);
