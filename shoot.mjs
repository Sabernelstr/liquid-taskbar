import puppeteer from 'puppeteer-core';
const CHROME = '/home/hatch/workspace/tools/shorts-stack/.cache/puppeteer/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell';
const URL = process.env.SHOT_URL || 'http://127.0.0.1:4178/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-gpu'] });
async function shot(name, { width, height, setup, clip }) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, isMobile: width < 600, hasTouch: width < 600 });
  page.on('pageerror', (e) => console.log('PAGEERROR', name, e.message));
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await sleep(800);
  if (setup) await setup(page);
  await sleep(700);
  await page.screenshot({ path: `screenshots/${name}.png`, ...(clip ? { clip } : {}) });
  console.log('shot', name);
  await page.close();
}
const clickText = (page, text) => page.evaluate((t) => {
  const el = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === t || b.getAttribute('aria-label') === t);
  if (!el) throw new Error(`not found: ${t}`);
  el.click();
}, text);
const hoverApp = async (page, label) => {
  const box = await page.evaluate((l) => {
    const r = document.querySelector(`[aria-label="${l}"]`).getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, label);
  await page.mouse.move(box.x - 260, box.y, { steps: 10 });
  await page.mouse.move(box.x, box.y, { steps: 18 });
  await sleep(650);
};
await shot('desktop-dark', { width: 1440, height: 900 });
await shot('desktop-hover', { width: 1440, height: 900, setup: (p) => hoverApp(p, 'Music') });
await shot('desktop-light', { width: 1440, height: 900, setup: (p) => clickText(p, 'Light') });
await shot('desktop-start', { width: 1440, height: 900, setup: (p) => clickText(p, 'Start') });
await shot('desktop-calendar', { width: 1440, height: 900, setup: (p) => p.evaluate(() => document.querySelector('.lt-clock').click()) });
await shot('taskbar-zoom', { width: 1440, height: 900, setup: (p) => hoverApp(p, 'Photos'),
  clip: { x: 300, y: 690, width: 840, height: 210 } });
await shot('mobile-dark', { width: 390, height: 844 });
await shot('mobile-start', { width: 390, height: 844, setup: (p) => clickText(p, 'Start') });
await browser.close();
console.log('done');
