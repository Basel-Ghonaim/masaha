import { createQueryClient } from '@shared/api';
import { restoreSession } from '@shared/session';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { setSessionHint } from '../../../test/sessionHint';
import { startPreferences } from '../../../test/startPreferences';
import { warm } from '../../../test/warmLazy';
import { siteRoutes } from '../routes';

// A sign-in page whose render fails, as a broken chunk or an error in it would: the focus shell's
// boundary catches it.
vi.mock('../auth/SignInPage', () => ({
  SignInPage: () => {
    throw new Error('The sign-in page failed');
  },
}));

beforeAll(
  () =>
    warm(
      () => import('./FocusLayout'),
      () => import('../auth/SignInPage'),
    ),
  60_000,
);

beforeEach(async () => {
  startPreferences('en');
  vi.stubEnv('VITE_GOOGLE_CLIENT_ID', '');
  // The boundary's error, which React reports, is the test's own.
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  setSessionHint(false);
  await restoreSession();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('the focus shell’s error state', () => {
  it('sits in the pages’ card frame, so no text lies on the brand band', async () => {
    const router = createMemoryRouter([{ HydrateFallback: () => null, children: siteRoutes }], {
      initialEntries: ['/login'],
    });
    render(
      <QueryClientProvider client={createQueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );

    const main = within(await screen.findByRole('main'));
    const title = await main.findByText('Something went wrong');
    const card = title.closest('[data-slot="card"]');
    expect(card).not.toBeNull();
    expect(card).toHaveClass('md:max-w-md');
    expect(main.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
    router.dispose();
  });
});
