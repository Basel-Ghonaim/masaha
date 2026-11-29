import { SITE_PATHS } from '../../navigation';
import { nextSearch } from '../nextSearch';
import type { AuthWays, AuthWayTarget } from './authWay';

const ROUTES: Record<AuthWayTarget, string> = {
  signIn: SITE_PATHS.signIn,
  register: SITE_PATHS.register,
  forgot: SITE_PATHS.forgotPassword,
};

/**
 * The ways of the auth pages: each switch a link to its page, carrying the page to return to
 * (`nextSearch`). A page's focus is its own (`useMainFocus`), so the view's focus is not carried.
 */
export function pageWays(search: string): AuthWays {
  const next = nextSearch(search);
  return (view) => ({ to: `${ROUTES[view]}${next}` });
}
