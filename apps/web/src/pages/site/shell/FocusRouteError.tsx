import { Card } from '@shared/design-system';
import { SiteRouteError } from './SiteRouteError';

/**
 * The focus shell's error boundary: the site's error state in the pages' own card frame, so that
 * nothing but a card lies over the brand band (foundation §9, the focus shell).
 */
export function FocusRouteError() {
  return (
    <Card className="w-full md:max-w-md">
      <SiteRouteError />
    </Card>
  );
}
