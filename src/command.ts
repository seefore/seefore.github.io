// The command's own help, at the version this site is built from, read by running the command
// when the site is built: so the reference page says what that seefore says, and cannot go stale.
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

// From the folder the site is built in: where these lines run once built is not where they are written.
const COMMAND = resolve('product/bin/seefore.js');
const say = (...args: string[]): string => execFileSync('node', [COMMAND, ...args], { encoding: 'utf8' });

/** One verb: its name, the line that says how to call it, what it does, its options, and whatever else its help says. */
export type Verb = { name: string; usage: string; does: string; options: { name: string; says: string }[]; more: string[] };

/** The version the command says it is. */
let said: string | undefined;
export const version = (): string => (said ??= say('--version').trim().replace(/^seefore /, ''));

/** Every verb the command's help lists, in its order, each with its own help. */
export function verbs(): Verb[] {
  const names = [...say('--help').matchAll(/^ {2}(\S+) {2,}\S/gm)].map((found) => found[1] as string);
  if (names.length === 0) throw new Error('The help of the command lists no verb: its form has changed.');
  return names.map((name) => {
    const [usage = '', does = '', ...rest] = say(name, '--help').trimEnd().split('\n');
    const options = rest.flatMap((line) => {
      const found = /^ {2}(\S+(?: \S+)*?) {2,}(.+)$/.exec(line);
      return found ? [{ name: found[1] as string, says: found[2] as string }] : [];
    });
    const more = rest.filter((line) => !/^ {2}\S/.test(line) && line.trim() !== '');
    return { name, usage, does, options, more };
  });
}
