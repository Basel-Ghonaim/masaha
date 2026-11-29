import { describe, expect, it } from 'vitest';
import { pageWays } from './pageWays';

describe('pageWays', () => {
  it.each([
    ['signIn', '/login'],
    ['register', '/register'],
    ['forgot', '/forgot-password'],
  ] as const)('leads %s to its page, %s', (view, path) => {
    expect(pageWays('')(view)).toEqual({ to: path });
  });

  it('carries the page to return to', () => {
    const ways = pageWays('?next=%2Fspaces%2Fbeit');

    expect(ways('forgot')).toEqual({ to: '/forgot-password?next=%2Fspaces%2Fbeit' });
    expect(ways('signIn', 'form')).toEqual({ to: '/login?next=%2Fspaces%2Fbeit' });
  });

  it('drops a page to return to that would leave the site', () => {
    expect(pageWays('?next=https%3A%2F%2Fexample.com')('register')).toEqual({ to: '/register' });
  });
});
