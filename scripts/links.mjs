// `npm run links`: follows every link and every file a page of the built site names, and fails
// when one leads to nothing in dist/. A link to another site is listed and not followed. The demo
// is the product's own build, checked by the product: only its first page is looked at.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));
const SITE = 'https://seefore.dev';
const pages = readdirSync(DIST, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith('.html') && (!file.startsWith('demo/') || file === 'demo/index.html'));

/** The file an address of this site leads to, or none. A folder leads to its index.html. */
function fileOf(page, address) {
  const path = decodeURIComponent(address.split('#')[0].split('?')[0]);
  if (path === '') return join(DIST, page);
  const at = path.startsWith('/') ? join(DIST, path) : resolve(dirname(join(DIST, page)), path);
  if (!at.startsWith(DIST)) return undefined;
  if (existsSync(at) && statSync(at).isDirectory()) return existsSync(join(at, 'index.html')) ? join(at, 'index.html') : undefined;
  return existsSync(at) ? at : undefined;
}

const dead = [];
const outside = new Set();
let followed = 0;
for (const page of pages) {
  const html = readFileSync(join(DIST, page), 'utf8');
  for (const [, written] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    // The site's own address, as a page's canonical link has it, is a link of this site.
    const address = written.startsWith(SITE) ? written.slice(SITE.length) || '/' : written;
    if (/^(?:https?:|mailto:|data:)/.test(address)) {
      if (address.startsWith('http')) outside.add(address);
      continue;
    }
    followed++;
    const file = fileOf(page, address);
    if (file === undefined) dead.push(`${page}: ${address}`);
    // A link to a place on a page: the place is there.
    else if (address.includes('#') && file.endsWith('.html') && !address.startsWith('/demo/')) {
      const place = decodeURIComponent(address.split('#')[1]);
      if (place !== '' && !readFileSync(file, 'utf8').includes(`id="${place}"`)) dead.push(`${page}: ${address} (no such place on ${relative(DIST, file)})`);
    }
  }
}
console.log(`${pages.length} pages, ${followed} links and files followed, ${outside.size} addresses of other sites not followed:`);
for (const address of [...outside].sort()) console.log(`  ${address}`);
if (dead.length > 0) {
  console.error(`\n${dead.length} lead to nothing:\n${dead.map((each) => `  ${each}`).join('\n')}`);
  process.exit(1);
}
