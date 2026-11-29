import type { RecoveryPosition } from '@masaha/shared/auth';
import { createQueryClient } from '@shared/api';
import { establishSession, restoreSession } from '@shared/session';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { MASKED_EMAIL, sentPosition } from '../../../test/fakeRecovery';
import { aSession } from '../../../test/fakeSession';
import { fakeTransport, ok, restoreTransport } from '../../../test/fakeTransport';
import { setSessionHint } from '../../../test/sessionHint';
import { startPreferences } from '../../../test/startPreferences';
import { warm } from '../../../test/warmLazy';
import { siteRoutes } from '../routes';

// The lazy modules its tests open, loaded once before any test waits (src/test/warmLazy.ts).
beforeAll(
  () =>
    warm(
      () => import('../shell/FocusLayout'),
      () => import('./ForgotPasswordPage'),
      () => import('../shell/SiteLayout'),
      () => import('../public/about/AboutPage'),
    ),
  60_000,
);

/**
 * The site's routes, as the app mounts them, at `path`, the recovery at `position`, and the
 * platform's public contact `contact` (none set by default).
 */
function renderSite(
  path: string,
  position: RecoveryPosition = { step: 'request' },
  contact: object = { email: null, whatsapp: null },
) {
  fakeTransport((request) => ok(request.url === '/settings/public' ? contact : position));
  const router = createMemoryRouter([{ HydrateFallback: () => null, children: siteRoutes }], {
    initialEntries: [path],
  });
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}

beforeEach(async () => {
  startPreferences('en');
  setSessionHint(false);
  await restoreSession();
});

afterEach(() => {
  restoreTransport();
  vi.unstubAllGlobals();
});

describe('the forgot password page', () => {
  it('shows the recovery to a guest, in the focus shell', async () => {
    renderSite('/forgot-password');

    const main = within(await screen.findByRole('main'));
    expect(await main.findByLabelText('Email')).toBeInTheDocument();
    expect(main.getByRole('heading', { level: 1, name: 'Forgot password' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
  });

  it('sends a signed-in user on, under RequireGuest', async () => {
    establishSession(aSession(), { source: 'signIn' });

    const router = renderSite('/forgot-password?next=%2Fabout');

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/about');
    });
  });

  it('links back to sign in, and to the contact', async () => {
    renderSite('/forgot-password');
    const main = within(await screen.findByRole('main'));

    expect(await main.findByRole('link', { name: 'Back to sign in' })).toHaveAttribute(
      'href',
      '/login',
    );
    expect(main.getByRole('link', { name: 'Contact us' })).toHaveAttribute(
      'href',
      '/about#contact',
    );
  });

  it('opens the platform’s WhatsApp for someone who cannot reach their email, when it is set', async () => {
    renderSite('/forgot-password', { step: 'request' }, { email: null, whatsapp: '+970599000000' });
    const main = within(await screen.findByRole('main'));

    await waitFor(() => {
      expect(main.getByRole('link', { name: 'Contact us' })).toHaveAttribute(
        'href',
        'https://wa.me/970599000000',
      );
    });
    expect(main.getByRole('link', { name: 'Contact us' })).toHaveAttribute('target', '_blank');
  });

  it('carries the return page back to sign in', async () => {
    renderSite('/forgot-password?next=%2Fspaces%2Fnoor-hub');
    const main = within(await screen.findByRole('main'));

    expect(await main.findByRole('link', { name: 'Back to sign in' })).toHaveAttribute(
      'href',
      '/login?next=%2Fspaces%2Fnoor-hub',
    );
  });

  it('carries the return page on to the new password', async () => {
    renderSite('/forgot-password?next=%2Fspaces%2Fnoor-hub', {
      step: 'password',
      email: MASKED_EMAIL,
    });
    expect(await screen.findByRole('link', { name: 'Set a new password' })).toHaveAttribute(
      'href',
      '/reset-password?next=%2Fspaces%2Fnoor-hub',
    );
  });

  it('drops a return page that leaves the site', async () => {
    renderSite('/forgot-password?next=%2F%2Fevil.example');
    expect(
      await within(await screen.findByRole('main')).findByRole('link', { name: 'Back to sign in' }),
    ).toHaveAttribute('href', '/login');
  });

  it('shows the link sent in the overlay’s words, titled by its step, another email under the resend', async () => {
    renderSite('/forgot-password', sentPosition({ resendInSeconds: 60 }));
    const main = within(await screen.findByRole('main'));

    expect(
      await main.findByRole('heading', { level: 1, name: 'Check your email' }),
    ).toBeInTheDocument();
    expect(main.getByText(/If this email is registered with us/)).toBeInTheDocument();
    const resend = main.getByRole('button', { name: /^Resend in/ });
    const another = main.getByRole('button', { name: 'Use another email' });
    expect(resend.compareDocumentPosition(another)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    // The overlay's quiet link under the resend, not a second outline button.
    expect(another).toHaveClass('underline');
    expect(another).not.toHaveClass('bg-card');
  });

  it('links on to the new password once a link is open in this browser', async () => {
    renderSite('/forgot-password', { step: 'password', email: MASKED_EMAIL });

    const link = await screen.findByRole('link', { name: 'Set a new password' });
    expect(link).toHaveAttribute('href', '/reset-password');
    expect(link).toHaveClass('bg-main-action');
    expect(screen.getByRole('button', { name: 'Enter your email again' })).not.toHaveClass(
      'bg-main-action',
    );
  });
});
