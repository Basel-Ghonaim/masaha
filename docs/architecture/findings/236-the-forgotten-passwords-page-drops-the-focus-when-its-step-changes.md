# 236. The forgotten password's page drops the focus when its step changes

**Status:** Open · **Date:** 2026-11-29

**Evidence:** on `/forgot-password`, sending the request replaces the form with the "sent" step, and the control that was pressed is gone: the focus falls to the document's `body` (WI-C3's Chrome pass, 1440 Arabic and 390 English). A keyboard or screen-reader user then starts again from the top of the page and is not told the step changed. The sign-in over a page moves the focus to its new title on each step (`pages/site/public/SignInPrompt.tsx`); the page's card never did, before WI-C3 or after it (`ForgotPasswordCard` titles the step it hears, and moves nothing).

**Resolves when:** the forgotten password's card moves the focus to its title when the step changes under a pressed control (sent, a link open, a retry), as the overlay does, and a component test holds it.
