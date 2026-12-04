// The papers of Research: each a Markdown file in src/pages/research/, with `title`, `says` (what
// it found, in one line) and `date` (the day it was published, as 2027-01-31) in its head, and
// `layout: ../../layouts/Text.astro`. The name of the file is the paper's address for good:
// other places, as Medium, name it as the paper's own.

/** A paper: its address, its title, what it found, and the day it was published. */
export type Paper = { to: string; title: string; says: string; date: Date; day: string };

/** The papers, the newest first. */
export function papers(): Paper[] {
  const files = import.meta.glob<{ frontmatter: { title: string; says: string; date: string } }>('./pages/research/*.md', { eager: true });
  return Object.entries(files)
    .map(([file, page]) => {
      const { title, says, date } = page.frontmatter;
      const at = new Date(date);
      if (title === undefined || says === undefined || Number.isNaN(at.getTime())) throw new Error(`${file} needs title, says and date in its head.`);
      const name = file.slice('./pages/research/'.length, -'.md'.length);
      return { to: `/research/${name}/`, title, says, date: at, day: at.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) };
    })
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}
