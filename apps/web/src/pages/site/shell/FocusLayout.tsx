import { useCopy } from '@shared/copy';
import { Logo } from '@shared/design-system';
import { SkipLink, useMainFocus } from '@shared/routing';
import type { ReactNode } from 'react';
import { Link, Outlet } from 'react-router';
import { SITE_PATHS } from '../navigation';
import { SiteLanguageToggle } from './SiteLanguageToggle';
import { SiteThemeToggle } from './SiteThemeToggle';

/**
 * The shell of the pages that ask for one thing, such as signing in: the short header (the wordmark,
 * and the language and the theme unless the route gives other `actions`), and under it the brand
 * band (a brand surface, ADR 0022 point 4: decorative, hidden from assistive technology, behind the
 * page), the page's card anchored over it, centred across from a tablet up. No footer. The skip link
 * comes first, and its `main` takes the focus as every shell's does (`useMainFocus`).
 */
export function FocusLayout({ actions }: { actions?: ReactNode }) {
  const copy = useCopy();
  useMainFocus();

  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <header className="border-b border-border bg-background">
        <div className="flex h-14 items-center gap-2 px-4 md:px-8">
          <Link
            to={SITE_PATHS.home}
            className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Logo label={copy.site.wordmark} className="h-10" />
          </Link>
          <div className="ms-auto flex items-center gap-2">
            {actions ?? (
              <>
                <SiteLanguageToggle />
                <SiteThemeToggle />
              </>
            )}
          </div>
        </div>
      </header>
      <main
        id="main"
        tabIndex={-1}
        className="relative isolate flex flex-1 flex-col px-4 pt-16 pb-6 outline-none md:items-center md:px-8 md:pt-35 md:pb-16"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-36 bg-brand-surface md:h-75"
        />
        <Outlet />
      </main>
    </div>
  );
}
