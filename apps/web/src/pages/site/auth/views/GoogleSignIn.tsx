import { ContinueWithGoogle } from '@features/auth';
import { useCopy } from '@shared/copy';
import { OrDivider } from '../OrDivider';
import { WayButton, type AuthWays } from './authWay';

/**
 * Google at the head of the sign-in and of register, «أو» under it; when Google refuses to join an
 * account that already has the email, its alert offers «نسيت كلمة المرور؟», the way to a reset link.
 */
export function GoogleSignIn({ ways }: { ways: AuthWays }) {
  const copy = useCopy();

  return (
    <ContinueWithGoogle
      divider={<OrDivider />}
      linkRefusedAction={
        <WayButton way={ways('forgot')} variant="outline" size="sm">
          {copy.auth.signIn.forgotPassword}
        </WayButton>
      }
    />
  );
}
