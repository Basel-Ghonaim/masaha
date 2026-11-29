import type { RecoveryPosition } from '@masaha/shared/auth';
import { createQueryClient } from '@shared/api';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLayoutEffect } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FakeAnswer } from '../../../../test/fakeAdapter';
import { deferred } from '../../../../test/fakeSession';
import { MASKED_EMAIL, sentPosition } from '../../../../test/fakeRecovery';
import { fakeTransport, ok, refused, restoreTransport } from '../../../../test/fakeTransport';
import { startPreferences } from '../../../../test/startPreferences';
import { authKeys } from '../../hooks/queryKeys';
import { ForgotPasswordCard } from './ForgotPasswordCard';

/** The card, its links stood in for, the recovery's read answered by `read`. */
function renderCard(read: () => FakeAnswer | Promise<FakeAnswer>) {
  fakeTransport(read);
  render(
    <QueryClientProvider client={createQueryClient()}>
      <ForgotPasswordCard
        signInLink={<a href="/login">Back to sign in</a>}
        contactLink={<a href="/about#contact">Contact us</a>}
        resetPasswordLink={<a href="/reset-password">Set a new password</a>}
      />
    </QueryClientProvider>,
  );
}

/** The card at the step `position`. */
function renderAt(position: RecoveryPosition) {
  renderCard(() => ok(position));
}

/** A text with the Unicode isolates around its inserted values removed, as a reader sees it. */
function seen(text: string | null) {
  return text?.replace(/[\u2066-\u2069]/g, '');
}

beforeEach(() => {
  startPreferences('en');
});

afterEach(() => {
  restoreTransport();
});

describe('ForgotPasswordCard', () => {
  it('shows the wait while the recovery is read, under the page’s title', async () => {
    const answer = deferred<FakeAnswer>();
    renderCard(() => answer.promise);

    expect(screen.getByRole('heading', { level: 1, name: 'Forgot password' })).toBeInTheDocument();
    expect(await screen.findByRole('status', { name: 'Loading' })).toBeInTheDocument();
    answer.resolve(ok({ step: 'request' }));
  });

  it('shows the email form without a recovery', async () => {
    renderAt({ step: 'request' });

    expect(await screen.findByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Forgot password' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send reset link' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Send reset link' })).toHaveClass('bg-main-action');
  });

  it('shows the link sent, the masked address and the resend held by its window', async () => {
    renderAt(sentPosition({ resendInSeconds: 60 }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Check your email' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/If this email is registered with us/)).toBeInTheDocument();
    expect(seen(screen.getByText(/^Sent to/).textContent)).toBe(`Sent to ${MASKED_EMAIL}`);
    const resend = screen.getByRole('button', { name: /^Resend in/ });
    expect(seen(resend.textContent)).toBe('Resend in 1:00');
    expect(resend).toBeDisabled();
  });

  it('offers another email under the resend at once, which opens the empty form, focused', async () => {
    renderAt(sentPosition({ resendInSeconds: 60 }));
    const user = userEvent.setup();

    await user.click(await screen.findByRole('button', { name: 'Use another email' }));

    const email = await screen.findByLabelText('Email');
    expect(email).toHaveValue('');
    expect(email).toHaveFocus();
  });

  it('offers another email, and no resend, once the resends are spent', async () => {
    renderAt(sentPosition({ canResend: false }));

    expect(await screen.findByRole('button', { name: 'Use another email' })).toBeEnabled();
    expect(screen.getByText(/asked for the link too many times/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Resend/ })).not.toBeInTheDocument();
  });

  it('offers the open link’s next step, or a new link', async () => {
    renderAt({ step: 'password', email: MASKED_EMAIL });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'You’ve opened a reset link' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Set a new password' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Enter your email again' })).toBeEnabled();
  });

  it('says the open link’s line in its body, under the title, its ways at the body’s edge', async () => {
    renderAt({ step: 'password', email: MASKED_EMAIL });

    await screen.findByRole('heading', { level: 1, name: 'You’ve opened a reset link' });
    const line = screen.getByText(/Set your new password, or ask for a new link\./);
    expect(line.closest('[data-slot="card-content"]')).not.toBeNull();
    // No second card padding around the two ways (the steps are drawn without a card).
    const ways = screen.getByRole('link', { name: 'Set a new password' }).parentElement;
    expect(ways).not.toHaveAttribute('data-slot', 'card-content');
  });

  it('titles its first render by the step the flow already holds, before any effect runs', () => {
    const client = createQueryClient();
    client.setQueryData(authKeys.recovery, sentPosition());
    const titles: (string | null)[] = [];
    // Laid out in the card's first commit, before any passive effect could draw it again.
    function FirstCommit() {
      useLayoutEffect(() => {
        titles.push(document.querySelector('h1')?.textContent ?? null);
      }, []);
      return null;
    }

    render(
      <QueryClientProvider client={client}>
        <ForgotPasswordCard
          signInLink={<a href="/login">Back to sign in</a>}
          contactLink={<a href="/about#contact">Contact us</a>}
          resetPasswordLink={<a href="/reset-password">Set a new password</a>}
        />
        <FirstCommit />
      </QueryClientProvider>,
    );

    expect(titles).toEqual(['Check your email']);
  });

  it('offers a retry when the recovery cannot be read', async () => {
    renderCard(() => refused(403, { type: 'forbidden' }));

    expect(await screen.findByRole('button', { name: 'Try again' })).toBeEnabled();
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Email')).not.toBeInTheDocument();
  });

  it('keeps the ways out at its foot', async () => {
    renderAt({ step: 'request' });

    await screen.findByLabelText('Email');
    expect(screen.getByText('Can’t access your email?')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contact us' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to sign in' })).toBeInTheDocument();
  });
});
