// The frame of every page of the website: the product's own parts, mounted as they are, with the
// website's five entries. It is drawn when the site is built, into plain HTML: the parts draw
// their links through the product's router, and here a router that only says where the page is
// gives each a plain address. Nothing of it runs in the browser; src/layouts/Site.astro adds the
// few lines that open the sidebar in a narrow window.
import type { ReactNode } from 'react';
import { ArrowUpRight, BookOpen, FlaskConical, House, NotebookText, Play } from 'lucide-react';
import { StaticRouter } from 'react-router-dom';
import { AppFade, AppInset, AppShell, DrawerButton, NavEntry, Navigation, PageMain, Sidebar, SkipLink, TopRow } from '@product/src/ui/parts/frame.tsx';

/** A step of the way back: where it leads, and its name. */
export type Step = { to: string; title: string };

const nothing = () => undefined;

/** Where the product's code is. */
const CODE = 'https://github.com/seefore/seefore';

export function Frame({ path, version, trail = [], here, children }: { path: string; version: string; trail?: readonly Step[]; here?: string; children: ReactNode }) {
  return (
    <StaticRouter location={path}>
      <AppShell>
        <AppFade />
        <SkipLink />
        <Sidebar home="/">
          <Navigation>
            <NavEntry to="/" end icon={House} title="Home" />
            <NavEntry to="/demo/" icon={Play} title="Demo" />
            <NavEntry to="/guides/" icon={BookOpen} title="Guides" />
            <NavEntry to="/recipes/" icon={NotebookText} title="Recipes" />
            <NavEntry to="/research/" icon={FlaskConical} title="Research" />
          </Navigation>
          {/* The foot of the sidebar, over a hairline as the product's way back is: the way to the code, and the version of seefore the site shows. */}
          <div className="side-back">
            <a href={CODE} className="nav-link">
              <ArrowUpRight />
              <span className="nav-text">GitHub</span>
            </a>
            <p className="site-version">seefore {version}</p>
          </div>
        </Sidebar>
        <AppInset>
          <TopRow>
            <span className="site-drawer">
              <DrawerButton opens="sidebar" open={false} onClick={nothing} />
            </span>
            {here !== undefined && (
              // The product's crumbs, as its part Crumbs writes them: that part is put into the top row by a script, which a plain page has not.
              <nav aria-label="Breadcrumb" className="breadcrumb">
                {trail.map((step) => (
                  <span key={step.to} className="site-crumb">
                    <a href={step.to}>{step.title}</a>
                    <span className="breadcrumb-gap" aria-hidden="true">
                      /
                    </span>
                  </span>
                ))}
                <span className="breadcrumb-here" aria-current="page">
                  {here}
                </span>
              </nav>
            )}
          </TopRow>
          <PageMain>{children}</PageMain>
        </AppInset>
      </AppShell>
    </StaticRouter>
  );
}
