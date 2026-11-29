# 235. Register does not carry the typed email to the sign-in page

**Status:** Open · **Date:** 2026-11-29

**Evidence:** when an address already has an account, register offers «سجّل الدخول بهذا البريد». Over a page it switches to the sign-in with the email filled and the password focused (`pages/site/auth/views/RegisterView.tsx`, through the overlay's ways). On the register page the same switch is a link to `/login` (WI-C3's decision 5: on the pages every switch is a link, `next` kept), so the sign-in page opens empty and the user types the email again. The URL must not carry it (an address in the address bar, the history and the logs).

**Resolves when:** the owner decides whether the register page carries the typed email to the sign-in page through the router's state (never the URL), the email filled and the password focused there, as over a page.
