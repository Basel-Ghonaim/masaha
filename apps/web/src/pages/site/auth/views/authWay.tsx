import { Button } from '@shared/design-system';
import type { ComponentProps, ReactNode } from 'react';
import { Link } from 'react-router';
import type { ViewFocus } from '../../public/signInView';

/**
 * Where a switch of the sign-in's views leads: on a page, a route (`to`); over a page, the view
 * itself (`press`), held while a request is under way (`disabled`).
 */
export type AuthWay = { to: string } | { press: () => void; disabled: boolean };

/** The views a switch leads to. */
export type AuthWayTarget = 'signIn' | 'register' | 'forgot';

/** The place's ways: each view's switch, and on the overlay where the focus goes as it opens. */
export type AuthWays = (view: AuthWayTarget, focus?: ViewFocus) => AuthWay;

/**
 * A switch drawn as a Button: a link to the route on a page, a button that switches the view over a
 * page. One set of views serves both places (WI-C3, decision 5).
 */
export function WayButton({
  way,
  children,
  ...button
}: {
  way: AuthWay;
  children: ReactNode;
} & Pick<ComponentProps<typeof Button>, 'variant' | 'size' | 'className'>) {
  if ('to' in way) {
    return (
      <Button asChild {...button}>
        <Link to={way.to}>{children}</Link>
      </Button>
    );
  }
  return (
    <Button type="button" disabled={way.disabled} onClick={way.press} {...button}>
      {children}
    </Button>
  );
}
