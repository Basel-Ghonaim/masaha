import { useCopy } from '@shared/copy';
import {
  Alert,
  AlertDescription,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@shared/design-system';
import { useSessionEnd } from '@shared/session';
import { useLocation } from 'react-router';
import { AuthWayBack } from './AuthWayBack';
import { GoogleSignIn } from './views/GoogleSignIn';
import { pageWays } from './views/pageWays';
import { SignInFormView } from './views/SignInFormView';

/**
 * Sign in: the card around the sign-in's view as the overlay arranges it (Google, the form, the ways
 * to a forgotten password and to a new account), each switch a link carrying `next`, and the way
 * back (`AuthWayBack`). Once signed in, `RequireGuest` sends the user on to the page they came for.
 * A session the server ended for idleness (a reception session left at the desk) says so above
 * them, until the next sign-in.
 */
export function SignInPage() {
  const copy = useCopy();
  const { search } = useLocation();
  const endedBy = useSessionEnd();
  const ways = pageWays(search);

  return (
    <Card className="w-full md:max-w-md">
      <CardHeader>
        <CardTitle>
          <h1>{copy.auth.signIn.title}</h1>
        </CardTitle>
        <CardDescription>{copy.auth.signIn.description}</CardDescription>
      </CardHeader>
      <CardContent className="gap-4">
        {endedBy === 'idle' && (
          <Alert variant="info">
            <AlertDescription>{copy.errors.SESSION_IDLE}</AlertDescription>
          </Alert>
        )}
        <GoogleSignIn ways={ways} />
        <SignInFormView ways={ways} foot />
      </CardContent>
      <CardFooter className="flex-col">
        <AuthWayBack />
      </CardFooter>
    </Card>
  );
}
