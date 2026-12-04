// `npm run product`: puts the product into product/, at the version the file product-version
// names, built as a person who follows the first guide builds it, and puts its live demo into
// public/demo/. Everything this site takes from the product comes from that one folder: the
// parts and the theme of the frame, the recipes, the command's help, the pictures, the notices,
// and the demo. So one line says which seefore the whole site shows.
//
// The file's first word is a commit of the product, whole; what follows it on the line says in
// words which release that is. The commit is taken from the repository `PRODUCT_REPO` names: a
// clone on this machine, by default the one beside this folder. Where product/ is at that
// version already, nothing is done.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const run = (command, args, options = {}) => execFileSync(command, args, { stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 28, ...options });

const wanted = readFileSync(here('product-version'), 'utf8').trim().split(/\s+/)[0];
if (!/^[0-9a-f]{40}$/.test(wanted)) {
  console.error('product-version must begin with a whole commit of the product, 40 letters and digits.');
  process.exit(1);
}
const repo = process.env.PRODUCT_REPO ?? here('../seefore');
const folder = here('product');
const stamp = here('product/.version');
const demo = here('public/demo');

if (!(existsSync(stamp) && readFileSync(stamp, 'utf8').trim() === wanted && existsSync(`${demo}/index.html`) && existsSync(here('public/notices.txt')))) {
  console.log(`The product at ${wanted}, from ${repo}:`);
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  // The files of that version alone, with no history: as a checkout of it gives them.
  execFileSync('tar', ['-x', '-C', folder], { input: run('git', ['-C', repo, 'archive', wanted]) });
  console.log('  its packages, as its lock file names them');
  run('npm', ['ci', '--no-audit', '--no-fund'], { cwd: folder });
  console.log('  its page, which the command serves, and its live demo');
  run('npm', ['run', 'build'], { cwd: folder });
  run('npm', ['run', 'build:live'], { cwd: folder });
  rmSync(demo, { recursive: true, force: true });
  cpSync(`${folder}/dist/live`, demo, { recursive: true });
  // What the site ships of others, the fonts first, is what the product ships: its notices go with the site.
  cpSync(`${folder}/THIRD_PARTY_NOTICES.md`, here('public/notices.txt'));
  writeFileSync(stamp, `${wanted}\n`);
}

// The packages the product's parts use are this site's own copies, so they must be the product's versions.
const mine = JSON.parse(readFileSync(here('package.json'), 'utf8')).dependencies;
const theirs = JSON.parse(readFileSync(`${folder}/package.json`, 'utf8')).dependencies;
const apart = ['react', 'react-dom', 'react-router-dom', 'lucide-react'].filter((name) => mine[name] !== theirs[name]);
if (apart.length > 0) {
  console.error(`This site and the product differ in the version of: ${apart.map((name) => `${name} (${mine[name]} here, ${theirs[name]} there)`).join(', ')}. Set them in package.json to the product's.`);
  process.exit(1);
}
