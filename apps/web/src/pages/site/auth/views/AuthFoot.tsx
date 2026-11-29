import type { ReactNode } from 'react';
import { WayButton, type AuthWay } from './authWay';

/**
 * The foot of the sign-in and of register: the question and the switch to the other, at the start,
 * under a rule («جديد على مساحة؟ إنشاء حساب», «لديك حساب؟ تسجيل الدخول»).
 */
export function AuthFoot({
  question,
  way,
  children,
}: {
  question: string;
  way: AuthWay;
  /** The switch's label. */
  children: ReactNode;
}) {
  return (
    <p className="flex flex-wrap items-center gap-1 border-t border-border pt-5 text-body-sm text-muted-foreground">
      {question}
      <WayButton way={way} variant="link" size="sm" className="px-0">
        {children}
      </WayButton>
    </p>
  );
}
