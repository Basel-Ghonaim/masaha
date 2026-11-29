import { useCopy } from '@shared/copy';
import { Card, CardContent, CardFooter } from '@shared/design-system';
import { useState, type ReactNode } from 'react';
import { useForgotPasswordFlow } from '../../hooks/forgot-password/useForgotPasswordFlow';
import { StepHeader } from '../StepHeader';
import { ForgotPasswordSteps, type ForgotPasswordStep } from './ForgotPasswordSteps';

export type ForgotPasswordCardProps = {
  /** Back to sign in, at the card's foot. */
  signInLink: ReactNode;
  /** Masaha's contact, for someone who cannot reach their email. */
  contactLink: ReactNode;
  /** On to the new password, once a link is open in this browser. */
  resetPasswordLink: ReactNode;
};

/**
 * The forgotten password's page: the card around the forgotten password's steps
 * (`ForgotPasswordSteps`, the one switch over where the recovery stands, as the sign-in over a page
 * shows them), titled by the step it hears, and the ways out at its foot. The sign-in over a page
 * titles the same steps in `pages/site/public`, which may not reach this chunk. Its first render takes
 * the step from the flow itself (the same read, no second request), so a recovery already at "sent"
 * is never painted under the request's title.
 */
export function ForgotPasswordCard({
  signInLink,
  contactLink,
  resetPasswordLink,
}: ForgotPasswordCardProps) {
  const words = useCopy().auth.forgotPassword;
  const flow = useForgotPasswordFlow();
  const [step, setStep] = useState<ForgotPasswordStep>(() => flow.kind);

  return (
    <Card className="w-full md:max-w-md">
      <StepHeader
        title={
          step === 'sent'
            ? words.sentTitle
            : step === 'linkOpen'
              ? words.linkOpenTitle
              : words.title
        }
        description={step === 'request' ? words.description : undefined}
      />
      <CardContent>
        <ForgotPasswordSteps onStep={setStep} resetPasswordLink={resetPasswordLink} />
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <p className="flex flex-wrap items-center justify-center gap-1 text-caption text-muted-foreground">
          {words.noEmailAccess}
          {contactLink}
        </p>
        {signInLink}
      </CardFooter>
    </Card>
  );
}
