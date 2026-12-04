// The feed of Research, as Atom: one entry a paper, the newest first. It is there before the
// first paper is, so that a reader who follows it gets the first one.
import { papers } from '../../papers.ts';

const SITE = 'https://seefore.dev';
const safe = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function GET(): Response {
  const all = papers();
  // A feed with no entry yet says when the site began; with entries, when the newest was published.
  const updated = (all[0]?.date ?? new Date('2026-12-04T00:00:00Z')).toISOString();
  const entries = all.map(
    (paper) => `  <entry>
    <title>${safe(paper.title)}</title>
    <link href="${SITE}${paper.to}"/>
    <id>${SITE}${paper.to}</id>
    <updated>${paper.date.toISOString()}</updated>
    <summary>${safe(paper.says)}</summary>
  </entry>`,
  );
  const feed = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>seefore research</title>
  <subtitle>Experiments with seefore on real codebases.</subtitle>
  <link href="${SITE}/research/"/>
  <link rel="self" href="${SITE}/research/feed.xml"/>
  <id>${SITE}/research/</id>
  <author><name>seefore</name></author>
  <updated>${updated}</updated>
${entries.join('\n')}
</feed>
`;
  return new Response(feed, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
}
