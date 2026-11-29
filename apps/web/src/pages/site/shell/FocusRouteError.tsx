import { Card } from '@shared/design-system';
import { SiteRouteError } from './SiteRouteError';

/**
 * The focus shell's error boundary: the site's error state in the pages' own card frame, so that
 * nothing but a card lies over the brand band (foundation §5, a brand surface carries no text).
 */
export function FocusRouteError() {
  return (
    <Card className="w-full md:max-w-md">
      <SiteRouteError />
    </Card>
  );
}
