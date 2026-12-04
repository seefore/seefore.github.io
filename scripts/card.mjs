// `npm run card`: draws the card a shared link shows, public/card.png, 1200 by 627: the logo, the
// sentence of the site, and its address. Its colours are the product's theme's and its letters
// the product's font, read from product/, so run `npm run product` first. It is drawn in the
// Chrome that is installed, with no window. Run it again when the sentence or the theme changes.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { withChrome } from '../product/scripts/chrome.ts';

const here = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const theme = readFileSync(here('product/src/ui/parts/theme.css'), 'utf8');
/** The value of a name of the theme, as it is written there. */
const of = (name) => {
  const found = new RegExp(`${name}:\\s*([^;]+);`).exec(theme)?.[1]?.trim();
  if (found === undefined) throw new Error(`The theme has no ${name}.`);
  return found;
};
const font = (weight) => readFileSync(here(`product/node_modules/@fontsource/inter/files/inter-latin-${weight}-normal.woff2`)).toString('base64');
const logo = readFileSync(here('product/docs/logo-dark.svg'), 'utf8');

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: 'Inter'; font-weight: 400; src: url(data:font/woff2;base64,${font(400)}) format('woff2'); }
@font-face { font-family: 'Inter'; font-weight: 700; src: url(data:font/woff2;base64,${font(700)}) format('woff2'); }
html, body { margin: 0; }
body { width: 1200px; height: 627px; box-sizing: border-box; padding: 72px 80px; display: flex; flex-direction: column; background: ${of('--surface-page')}; color: ${of('--text-strong')}; font-family: 'Inter'; }
.logo svg { display: block; height: 64px; width: auto; }
h1 { margin: auto 0 28px; font-size: 76px; line-height: 1.06; font-weight: 700; letter-spacing: -0.035em; }
p { margin: 0; font-size: 32px; line-height: 1.35; color: ${of('--text-quiet')}; }
.at { margin-top: 40px; font-size: 26px; color: ${of('--text-quiet')}; }
</style>
<div class="logo">${logo}</div>
<h1>C4 software architecture<br>as plain YAML in Git</h1>
<p>Checked by walking every journey, and shown as pages.</p>
<p class="at">seefore.dev</p>`;

await withChrome(
  async (page) => {
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 627, deviceScaleFactor: 1, mobile: false });
    await page.open(`data:text/html;base64,${Buffer.from(html).toString('base64')}`);
    await page.value(`document.fonts.ready.then(() => true)`);
    await new Promise((done) => setTimeout(done, 400));
    writeFileSync(here('public/card.png'), await page.picture());
  },
  { width: 1200, height: 627 },
);
console.log('public/card.png is drawn.');
