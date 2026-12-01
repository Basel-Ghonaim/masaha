import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { startPreferences } from '../../../../test/startPreferences';
import { HomeOpening } from './HomeOpening';

const TITLE = 'Find a workspace in the Gaza Strip';
const LINE = 'Opening hours, prices and live status of coworking spaces, in one place.';

/** The opening, its brand surface, and the block its title stands in. */
function renderOpening() {
  const { container } = render(
    <MemoryRouter>
      <HomeOpening />
    </MemoryRouter>,
  );
  const surface = container.querySelector('.bg-brand-surface');
  const text = screen.getByRole('heading', { level: 1 }).parentElement;
  if (!surface || !text) {
    throw new Error('The opening has no brand surface, or no block of text');
  }
  return { surface, text };
}

beforeEach(() => {
  startPreferences('en');
});

describe('Home’s opening', () => {
  // Where the surface lies and the text's colour are visual rules with no other trace in the DOM,
  // so their classes are read: the text's block shares the surface's first row.
  it('draws the title and the line over the surface, in the surface’s own text role', () => {
    const { surface, text } = renderOpening();

    expect(surface).toHaveAttribute('aria-hidden', 'true');
    expect(surface).toBeEmptyDOMElement();
    expect(surface.nextElementSibling).toBe(text);
    for (const block of [surface, text]) {
      expect(block).toHaveClass('col-start-1', 'row-start-1');
    }
    for (const words of [
      within(text).getByRole('heading', { level: 1, name: TITLE }),
      within(text).getByText(LINE),
    ]) {
      expect(words).toHaveClass('text-brand-surface-foreground');
    }
  });

  it('sets the search in a card, inside neither the surface nor its text’s block', () => {
    const { surface, text } = renderOpening();

    const search = screen.getByRole('search');
    expect(search.closest('[data-slot="card"]')).not.toBeNull();
    expect(surface).not.toContainElement(search);
    expect(text).not.toContainElement(search);
  });

  it('has one level-1 heading, the page’s title', () => {
    renderOpening();

    expect(
      screen.getAllByRole('heading', { level: 1 }).map((heading) => heading.textContent),
    ).toEqual([TITLE]);
  });
});
