// The recipes of the product, at the version this site is built from: each one a page here. Their
// names and what each shows are read from the product's own list of them, recipes/README.md.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** A recipe: the name of its file without `.md`, its title, and what the product's list says it shows. */
export type Recipe = { name: string; title: string; shows: string };

// From the folder the site is built in: where these lines run once built is not where they are written.
const FOLDER = resolve('product/recipes');

/** The recipes in the order the product lists them. */
export function recipes(): Recipe[] {
  const rows = [...readFileSync(resolve(FOLDER, 'README.md'), 'utf8').matchAll(/^\| \[([\w-]+)\.md\]\([\w-]+\.md\) \| (.+?) \|$/gm)];
  return rows.map(([, name, shows]) => {
    const text = readFileSync(resolve(FOLDER, `${name}.md`), 'utf8');
    const title = /^# (.+)$/m.exec(text)?.[1];
    if (name === undefined || shows === undefined || title === undefined) throw new Error(`The recipe ${name} has no title, or the list says nothing of it.`);
    return { name, title, shows };
  });
}
