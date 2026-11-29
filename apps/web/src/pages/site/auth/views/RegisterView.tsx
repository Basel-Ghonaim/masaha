import { RegisterForm } from '@features/auth';
import { useCopy } from '@shared/copy';
import { AuthFoot } from './AuthFoot';
import { WayButton, type AuthWays } from './authWay';
import { PrivacyLine } from './PrivacyLine';

/**
 * Register, on its page and over a page: the form; «سجّل الدخول بهذا البريد» once the address has an
 * account, to the sign-in (over a page with it filled and the password focused); the privacy policy
 * in a new tab, so a held action stays on this one; and «لديك حساب؟ تسجيل الدخول». Each switch one of
 * the place's `ways`.
 */
export function RegisterView({
  ways,
  email,
  onEmailChange,
}: {
  ways: AuthWays;
  email?: string;
  onEmailChange?: (email: string) => void;
}) {
  const copy = useCopy();
  const words = copy.auth.register;

  return (
    <>
      <RegisterForm
        defaultEmail={email}
        onEmailChange={onEmailChange}
        signInLink={
          <WayButton way={ways('signIn', 'form')} variant="outline" size="sm">
            {words.signInInstead}
          </WayButton>
        }
      />
      <PrivacyLine />
      <AuthFoot question={words.haveAccount} way={ways('signIn')}>
        {words.signIn}
      </AuthFoot>
    </>
  );
}
