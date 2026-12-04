// `npm run look`: opens the built site in the Chrome that is installed, with no window, as a
// plain file server serves it, and fails when a page is not right. Every page, in a wide window
// and in a narrow one: it writes no error, it is no wider than the window, it has one title, and
// one entry of the sidebar is lit. Then by keyboard: the link to skip to the page, and the drawer
// of a narrow window, opened, left with Escape. Then the demo, and its way back to the site.
// The driver and the file server are the product's own, from product/.
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { findChrome, withChrome } from '../product/scripts/chrome.ts';
import { serve } from '../product/scripts/serve.ts';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));
if (findChrome() === undefined) {
  console.error('There is no Chrome here: the pages are not looked at.');
  process.exit(1);
}
const pages = readdirSync(DIST, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith('index.html') && !file.startsWith('demo'))
  .map((file) => `/${file.slice(0, -'index.html'.length)}`)
  .sort();

const wrong = [];
const hold = (so, what) => {
  if (!so) wrong.push(what);
};
const key = async (page, name, code) => {
  for (const type of ['keyDown', 'keyUp']) await page.send('Input.dispatchKeyEvent', { type, key: name, code: name, windowsVirtualKeyCode: code });
  await new Promise((done) => setTimeout(done, 80));
};
const STATE = `({
  wide: document.documentElement.scrollWidth - window.innerWidth,
  titles: document.querySelectorAll('h1').length,
  lit: document.querySelectorAll('.sidebar-navigation .nav-link.active').length,
  name: document.title,
  drawer: getComputedStyle(document.querySelector('.site-drawer')).display !== 'none',
  sidebar: getComputedStyle(document.getElementById('sidebar')).display !== 'none',
})`;

const server = await serve(DIST);
const address = `http://127.0.0.1:${server.address().port}`;
try {
  for (const [window, size] of [['wide', { width: 1280, height: 800 }], ['narrow', { width: 390, height: 800 }]]) {
    await withChrome(async (page) => {
      for (const path of [...pages, '/no-such-page/']) {
        // The address of no page is answered with the page for it, as the host does: here it is opened by its file.
        await page.open(`${address}${path === '/no-such-page/' ? '/404.html' : path}`);
        await page.value(`document.fonts.ready.then(() => true)`);
        const state = await page.value(STATE);
        const at = `${path} (${window})`;
        hold(state.wide <= 0, `${at} is ${state.wide} wider than the window`);
        hold(state.titles === 1, `${at} has ${state.titles} titles`);
        hold(state.name.endsWith('seefore'), `${at} is named "${state.name}"`);
        hold(path === '/no-such-page/' || state.lit === 1, `${at} lights ${state.lit} entries of the sidebar`);
        hold(state.drawer === (window === 'narrow') && state.sidebar === (window === 'wide'), `${at}: the sidebar is not ${window === 'wide' ? 'in its place' : 'folded away'}`);
        hold(page.errors().length === 0, `${at} writes: ${page.errors().join(' | ')}`);
      }
      const focus = () => page.value(`(() => { const at = document.activeElement; return { tag: at?.tagName, cls: at?.className ?? '', id: at?.id ?? '', text: (at?.textContent ?? '').trim().slice(0, 30), expanded: at?.getAttribute?.('aria-expanded') }; })()`);
      await page.open(`${address}/guides/start/`);
      if (window === 'wide') {
        // The first stop of the keys is the link to skip to the page, and it moves the focus there.
        await key(page, 'Tab', 9);
        hold((await focus()).cls.includes('skip-link'), `by keyboard: the first stop is not the link to skip, but ${JSON.stringify(await focus())}`);
        await key(page, 'Enter', 13);
        hold((await focus()).id === 'main-content', `by keyboard: the link to skip does not lead to the page, but to ${JSON.stringify(await focus())}`);
      } else {
        // The drawer: opened by its button, the focus goes to the entry one is on; Escape closes it and gives the focus back.
        await page.value(`document.querySelector('.site-drawer button').focus()`);
        await key(page, 'Enter', 13);
        await page.value(`document.querySelector('.site-drawer button').getAttribute('aria-expanded') === 'true' || document.querySelector('.site-drawer button').click()`);
        await new Promise((done) => setTimeout(done, 300));
        hold(await page.value(`document.getElementById('sidebar').classList.contains('sidebar-drawer')`), 'the drawer does not open');
        hold((await focus()).text === 'Guides', `the drawer opened, and the focus is not on the entry of the page, but on ${JSON.stringify(await focus())}`);
        await key(page, 'Escape', 27);
        const after = await focus();
        hold(!(await page.value(`document.getElementById('sidebar').classList.contains('sidebar-drawer')`)), 'Escape does not close the drawer');
        hold(after.tag === 'BUTTON' && after.expanded === 'false', `after Escape the focus is not back on the button, but on ${JSON.stringify(after)}`);
      }
      if (window === 'wide') {
        // The demo is the product's own page: it draws its diagram, and its way out leads to the first page of the site.
        await page.open(`${address}/demo/`);
        await page.until(`document.querySelector('.react-flow__node') !== null`, 20_000).catch(() => undefined);
        hold(await page.value(`document.querySelector('.react-flow__node') !== null`), 'the demo draws no diagram');
        hold((await page.value(`new URL(document.querySelector('aside .side-back a')?.href ?? 'http://none/none').pathname`)) === '/', 'the way out of the demo does not lead to the first page of the site');
      }
    }, size);
  }
} finally {
  await new Promise((done) => server.close(done));
}
console.log(`${pages.length + 1} pages looked at, wide and narrow; the keyboard and the demo tried.`);
if (wrong.length > 0) {
  console.error(`\n${wrong.length} not right:\n${wrong.map((each) => `  ${each}`).join('\n')}`);
  process.exit(1);
}
