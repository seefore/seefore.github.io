// `npm run guides`: runs the two guides again on the version of the product the site is built
// from, and fails when a line they quote is not what the command says. So a guide cannot go on
// saying what an older seefore said. It works in a folder of its own that it removes: it copies
// the example, starts a model, breaks the journey as the second guide does, and applies the change.
import { execFileSync, spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withFault } from '../product/scripts/example.ts';
import { readFolder, readTexts } from '../product/src/server/files.ts';

const here = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const COMMAND = here('product/bin/seefore.js');
/** What the command writes, whatever it ends with: a check that finds an error ends with 1. */
const say = (cwd, ...args) => {
  try {
    return execFileSync('node', [COMMAND, ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (failed) {
    return `${failed.stdout ?? ''}${failed.stderr ?? ''}`;
  }
};
/** The first lines the server writes, with its port as the guide has it; then it is stopped. */
const served = (cwd, ...args) =>
  new Promise((done, failed) => {
    const server = spawn('node', [COMMAND, '--server', '--port=4391', ...args], { cwd });
    let said = '';
    const late = setTimeout(() => (server.kill(), failed(new Error(`The server did not say its address. It said: ${said}`))), 20_000);
    const heard = (part) => {
      said += part;
      if (!/http:\/\/127\.0\.0\.1:\d+/.test(said)) return;
      clearTimeout(late);
      server.kill();
      done(said.replace(/127\.0\.0\.1:4391/g, '127.0.0.1:4400'));
    };
    server.stdout.on('data', heard);
    server.stderr.on('data', heard);
    server.on('error', failed);
  });

const work = mkdtempSync(join(tmpdir(), 'seefore-guides-'));
const said = [];
let holdLeft;
try {
  // ---- the first guide: check the example, open it, start a model
  const clone = join(work, 'seefore');
  cpSync(here('product/examples'), join(clone, 'examples'), { recursive: true });
  said.push(say(clone, 'check', '--workdir=examples/city-rides'));
  said.push(await served(clone, '--workdir=examples/city-rides'));
  const own = join(work, 'my-system');
  mkdirSync(own);
  said.push(say(own, 'init', '--name=My system'));

  // ---- the second guide: a copy of the example, the journey broken, the change looked at and applied
  const rides = join(clone, 'my-rides');
  for (const file of withFault(await readTexts(join(clone, 'examples/city-rides')))) {
    mkdirSync(dirname(join(rides, file.path)), { recursive: true });
    writeFileSync(join(rides, file.path), file.text);
  }
  const broken = await readFolder(rides);
  holdLeft = broken.records.find((record) => record.id === 'scenario-cancel-a-ride').fields.ends['hold-left'].name;
  said.push(say(rides, 'check'), say(rides, 'list', 'changes'), say(rides, 'apply', 'change-late-cancel-fee'), say(rides, 'check'));
} finally {
  rmSync(work, { recursive: true, force: true });
}

// Every line a guide quotes as what the command says is a line the command said.
const lines = new Set(said.flatMap((text) => text.split('\n').map((line) => line.trimEnd())));
const wrong = [];
let quoted = 0;
for (const guide of ['start', 'break-and-mend']) {
  const text = readFileSync(here(`src/pages/guides/${guide}.md`), 'utf8');
  for (const [, block] of text.matchAll(/^```text\n([\s\S]*?)^```$/gm)) {
    for (const line of block.split('\n').map((each) => each.trimEnd())) {
      // The lines that add the plugin are typed into Claude Code, not said by the command.
      if (line === '' || line.startsWith('/plugin ')) continue;
      quoted++;
      if (!lines.has(line)) wrong.push(`${guide}: ${line}`);
    }
  }
  if (guide === 'break-and-mend') {
    if (!text.includes(readFileSync(here('product/examples/city-rides/rules/rule-no-hold-left.yaml'), 'utf8'))) wrong.push(`${guide}: the rule it shows is not the example's file`);
    if (!text.includes(`  hold-left:\n    name: ${holdLeft}\n`)) wrong.push(`${guide}: the YAML must name the ending "${holdLeft}"`);
    if (!text.includes(`"${holdLeft}"`)) wrong.push(`${guide}: the walkthrough must quote "${holdLeft}"`);
  }
}
console.log(`Checked ${quoted} lines of command output, the rule and both copies of the ending.`);
if (wrong.length > 0) {
  console.error(`\nFound ${wrong.length} mismatches between the guides and the product.\n${wrong.map((each) => `  ${each}`).join('\n')}`);
  process.exit(1);
}
