import { HomeSpaces } from '@features/directory';
import { AreaName } from '@features/lookups';
import { publicSpacePath } from '@shared/routing';
import { useRef } from 'react';
import { SITE_PATHS } from '../../navigation';
import { useHeart } from '../useHeart';
import { useSignInPrompt } from '../useSignInPrompt';
import { AreaCards } from './AreaCards';
import { HomeOpening } from './HomeOpening';
import { OwnersCard } from './OwnersCard';

// The lookups' area name set in the spaces' slot, made once so it is the same between renders.
const areaName = (areaId: number) => <AreaName areaId={areaId} source="public" />;

/** The Directory's addresses Home's spaces lead to: all of it, its spaces open now, its map. */
const LINKS = {
  list: SITE_PATHS.spaces,
  open: `${SITE_PATHS.spaces}?open=1`,
  map: `${SITE_PATHS.spaces}?view=map`,
} as const;

/**
 * The home page (screen 1): its opening, with the search; the spaces open now, or the nearest;
 * «تصفّح حسب المنطقة», which near me's «اختر منطقتك» scrolls to and focuses; and the owners' card.
 * Each space's card carries favorites' heart; a guest's press of it asks them to sign in.
 */
export function HomePage() {
  const areasHeading = useRef<HTMLHeadingElement>(null);
  const { signIn, prompt } = useSignInPrompt();
  const heart = useHeart(signIn);

  return (
    <>
      <HomeOpening />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-10 md:px-8">
        <HomeSpaces
          spaceLink={publicSpacePath}
          areaName={areaName}
          links={LINKS}
          chooseArea={() => {
            areasHeading.current?.scrollIntoView({ block: 'start' });
            areasHeading.current?.focus({ preventScroll: true });
          }}
          cardAction={(space) => heart(space, { onCover: true })}
        />
        <AreaCards headingRef={areasHeading} />
        <OwnersCard />
        {prompt}
      </div>
    </>
  );
}
