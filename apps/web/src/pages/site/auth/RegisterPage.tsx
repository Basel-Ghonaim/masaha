import { useCopy } from '@shared/copy';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@shared/design-system';
import { Link, useLocation } from 'react-router';
import { SITE_PATHS } from '../navigation';
import { AuthWayBack } from './AuthWayBack';
import { GoogleSignIn } from './views/GoogleSignIn';
import { pageWays } from './views/pageWays';
import { RegisterView } from './views/RegisterView';

/**
 * Register: the card around register's view as the overlay arranges it (Google, the form, the
 * privacy policy, the way to sign in instead), each switch a link carrying `next`; then where space
 * owners get their accounts (the about page's owners), and the way back. Once the account is signed
 * in, `RequireGuest` sends the user on to the page they came for.
 */
export function RegisterPage() {
  const copy = useCopy();
  const { search } = useLocation();
  const ways = pageWays(search);

  return (
    <Card className="w-full md:max-w-md">
      <CardHeader>
        <CardTitle>
          <h1>{copy.auth.register.title}</h1>
        </CardTitle>
        <CardDescription>{copy.auth.register.description}</CardDescription>
      </CardHeader>
      <CardContent className="gap-4">
        <GoogleSignIn ways={ways} />
        <RegisterView ways={ways} />
      </CardContent>
      <CardFooter className="flex-col gap-3 text-body-sm text-muted-foreground">
        <p className="text-center text-caption">
          {copy.auth.register.ownerNote}{' '}
          <Link to={SITE_PATHS.owners} className="text-primary underline underline-offset-4">
            {copy.site.contact}
          </Link>
        </p>
        <AuthWayBack />
      </CardFooter>
    </Card>
  );
}
