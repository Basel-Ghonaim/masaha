import { SignInForm } from '@features/auth';
import { useCopy } from '@shared/copy';
import { AuthFoot } from './AuthFoot';
import { WayButton, type AuthWays } from './authWay';

/**
 * The sign-in, on its page and over a page: the email and password form, «نسيت كلمة المرور؟» to the
 * reset link's request, and, at its `foot`, «جديد على مساحة؟ إنشاء حساب» to register; each switch one
 * of the place's `ways`. Over a page it carries the email typed in another view.
 */
export function SignInFormView({
  ways,
  foot,
  email,
  onEmailChange,
  focusPassword = false,
}: {
  ways: AuthWays;
  foot: boolean;
  email?: string;
  onEmailChange?: (email: string) => void;
  /** The email is known: the password takes the focus as the view opens. */
  focusPassword?: boolean;
}) {
  const copy = useCopy();

  return (
    <>
      <SignInForm
        defaultEmail={email}
        onEmailChange={onEmailChange}
        focus={focusPassword ? 'password' : undefined}
        forgotPasswordLink={
          <WayButton way={ways('forgot')} variant="link" size="sm" className="px-0">
            {copy.auth.signIn.forgotPassword}
          </WayButton>
        }
      />
      {foot && (
        <AuthFoot question={copy.auth.signIn.newHere} way={ways('register')}>
          {copy.auth.signIn.createAccount}
        </AuthFoot>
      )}
    </>
  );
}
