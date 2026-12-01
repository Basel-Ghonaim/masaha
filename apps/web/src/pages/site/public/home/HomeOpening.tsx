import { useCopy } from '@shared/copy';
import { HomeSearch } from './HomeSearch';

/**
 * Home's opening: the title and its line over a brand surface the full width of the page (ADR 0022,
 * point 4; foundation §5), and the search in a card over the surface's lower edge. Only the text
 * sizes the grid's first row, and only the card the two rows it spans, so each is half of it: the
 * surface, spanning the first two, ends at the card's middle whatever the card's height.
 */
export function HomeOpening() {
  const words = useCopy().site.home;

  return (
    <div className="grid grid-cols-1">
      <div aria-hidden="true" className="col-start-1 row-span-2 row-start-1 bg-brand-surface" />
      <div className="col-start-1 row-start-1 mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pt-10 pb-6 md:px-8">
        <h1 className="text-heading-1 text-brand-surface-foreground md:text-display">
          {words.title}
        </h1>
        <p className="max-w-2xl text-body text-brand-surface-foreground">{words.lead}</p>
      </div>
      <div className="col-start-1 row-span-2 row-start-2 mx-auto w-full max-w-7xl px-4 md:px-8">
        <HomeSearch />
      </div>
    </div>
  );
}
