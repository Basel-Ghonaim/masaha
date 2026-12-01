# Frontend Architecture

> **Status:** Active · **Class:** Contract — rules to build against; the zones and the dependency rule (§1), Axios only inside `shared/api`, Leaflet only inside `shared/map` (§6), browser storage only inside `shared/storage` (§4), and the dashboard-only rule and a capability's public entry (§3) are enforced by lint, and both by `check:build` too; `shared/localisation`, `shared/copy`, `shared/preferences` and `shared/storage` (§4), `shared/errors` (§5), `shared/api` (§7), `shared/session` (§4), `shared/forms` (§3), `shared/map`'s point picker (§6), `shared/lib`'s money, name, clock, carrier and date helpers and its whole-number reader (§1), `shared/lists`' list pages, page-in-range rule and paused search (§1), and the catalogue registration, the transport's setup, the session's wiring, the one QueryClient and the provider composition (`providers.tsx`, with the one Toaster) in `app/` (§1), and the development-only `showcase` group (§2), are built; so are the root of the layout tree, the `site` group's shell, with its toggles and lazy pages, and its focus shell, and the pages' titles, with a record's name as a page's title, the status states, the four route guards, the password change's gate and its guard, and the landing rule in `shared/routing` (§2); so is the `dashboard` group's shell, with its navigation per role and a screen for each of its pages (§2). What each capability built is its own document's ([`docs/features/`](../README.md#features--one-document-per-capability)) · **Last Updated:** 2026-12-01  · **Owner:** Basel Ghoneim
> **Authority:** The zones of `apps/web`, the dependency rule, the boundary between the public site and the dashboard, the capability layout, routing and role guards. Why the site and the dashboard are one application is in [ADR 0011](../architecture/decisions/0011-one-web-app.md); data and state choices are in [ADR 0004](../architecture/decisions/0004-frontend-data-and-state.md); the design system is owned by [design-system/foundation.md](design-system/foundation.md); localisation by [localisation.md](localisation.md).

## 1. Four zones

**app assembles · pages compose · features own · shared provides**

| Zone | Owns | May import |
|---|---|---|
| `app/` | Composition root: bootstrap (register catalogues, hand the transport the session's token getter and refresh, create the one QueryClient, connect the session to it and to the preferences, start the restore), providers, composed in one component (`providers.tsx` › `AppProviders`: QueryClient, DirectionProvider, and the one `Toaster`, beside the routes so a toast outlives the change of shell after a sign-in), router | pages, features, shared |
| `pages/` | One folder per **page group**: its route subtree, layout, and the loading / error / empty states of what it arranges. The only zone that combines several features | features, shared |
| `features/` | One folder per **capability**: a fact and the operations on it | shared |
| `shared/` | The platform: `design-system`, `api` (Axios client, refresh), `errors` (AppError), `session`, `preferences`, `storage` (§4), `localisation`, `copy`, `routing`, `forms` (§3), `map`, `lib` (small helpers: money, names, time, phone with its WhatsApp link, a CSV built in the browser and its download; every typed number is read through `@masaha/shared/core`'s `toWesternDigits`, the one reader of Arabic-Indic digits, which the phone rule reads too), `lists` (a paged list's pages, kept for a list of one page, the page asked marked at once while its answer loads, the range of records it shows, the rule that keeps its page in range, its paused search, and its rows' menu buttons, which a dialog's focus returns to) | shared (the design system imports nothing outside itself) |

**Dependency rule:** `app → pages → features → shared`, one direction only. **No sibling imports** (feature → feature, page group → page group). Held by path aliases (`@app/*`, `@pages/*`, `@features/*`, `@shared/*`), barrel-only imports, and `eslint-plugin-boundaries`. The design system's entries are [foundation §3](design-system/foundation.md#3-architecture)'s: its barrel, and the entry of its data components. A capability the site draws may have a second entry, `public.ts` (§3).

**Inside a module:** a `shared/` module or a feature groups its files into folders by role (`guards/`, `states/`, `services/`, `hooks/`, ) once it holds more than one role, so its roles read from its tree and its surface stays one file: inner folders have no `index.ts`, and the module's `index.ts` stays its only entry (a capability's `public.ts` aside, §3). Its core (its model, its store, a helper every role uses) may stay at the root, a module with a single role stays flat, and tests stay beside the files they prove. The design-system layer, whose layout [foundation §3](design-system/foundation.md#3-architecture) owns, and the copy's language folders are exempt.

**One responsibility per file** holds in a module and a page group alike (§3 › Capability layout); a page group groups its files into role folders too, such as `pages/dashboard/shell/`.

## 2. Page groups

**Two domains, one application** ([ADR 0011](../architecture/decisions/0011-one-web-app.md)): the **site** and the **dashboard**, one page group each.

| Group | Area | Routes | Guard (per route) |
|---|---|---|---|
| `site` | public | `/`, `/spaces`, `/spaces/:slug`, `/about` | none |
| | auth | `/login`, `/register`, `/forgot-password` | guests only |
| | | `/reset-password` | none: a signed-in person may open a reset link from their email |
| | | `/change-password` | a signed-in user with a temporary password to change (`RequirePasswordChange`) |
| | account | `/me`, `/me/favorites`, `/me/reports` | signed in |
| `dashboard` | admin, space | `/dashboard` (redirects, below), `/dashboard/admin/...`, `/dashboard/spaces/:spaceId/...` ([ADR 0016](../architecture/decisions/0016-dashboard-urls.md)) | `admin/...`: ADMIN · `spaces/:spaceId/...`: an active link at that space, OWNER or RECEPTION (per route) |
| `showcase` | | `/__showcase/…` | none; **development only**, not in the build |

### The layout tree

```
RootLayout (app)                 ScrollRestoration; the password change's gate; a last-resort error state with no shell
├── site
│   ├── SiteLayout               full header + footer
│   │   ├── public/*             home, directory, space details, about, privacy, the site's 404
│   │   └── AccountLayout        + the account's side navigation
│   │       └── account/*        favourites, my reports, settings
│   └── FocusLayout              short header (logo, language, theme), no footer
│       └── auth/*               sign in, register, forgot/reset password, the forced change
│                                (the forced change's short header: logo and sign out)
└── dashboard                    each branch's layout renders DashboardLayout: sidebar + top bar (ADR 0016)
    ├── admin/*                  AdminLayout: the admin's header and navigation
    └── spaces/:spaceId/*        SpaceLayout: the space switcher, the navigation of the role there
```

- **Each level adds one thing** around its `<Outlet/>`.
- **Each domain owns its own shell**, and places the status states inside it.
- **A layout is built with its first consumer.**
  - Built: `RootLayout`; `SiteLayout`, with the site's header, footer and phone menu; `FocusLayout`; `DashboardLayout`, inside each of the dashboard's two branches; `AccountLayout`, inside `SiteLayout`, with «المفضّلة» and «بلاغاتي» (2026-10-28, #129).

### The two groups

The `site` and `dashboard` groups have the same structure:

```
app/
  router.tsx        RootLayout + siteRoutes + dashboardRoutes + showcase (development only)
  RootLayout.tsx
pages/
  site/
    index.ts        siteRoutes: the group's only export
    shell/          SiteLayout, SiteHeader, SiteFooter, SiteMenu (phone), FocusLayout
    navigation.ts   the site's links: configuration, no logic
    public/         home, directory, space details, about, privacy
    auth/           sign in, register, forgot and reset password, the forced change
    account/        AccountLayout and its screens
  dashboard/
    index.ts        dashboardRoutes: the group's only export
    shell/          DashboardLayout, AdminLayout, SpaceLayout, the top bar and the page's header
    navigation.ts   each branch's pages, and the roles each space page allows: configuration, no logic
    admin/          platform screens (ADMIN)
    space/          the screens of the space in the URL (OWNER, RECEPTION)
```

Built so far: `app/`, and in `pages/site` its `index.ts`, `navigation.ts`, the site shell with `FocusLayout`, the Directory page, which composes [directory](../features/directory.md)'s list with the [lookups](../features/lookups.md)' area name, a space's page at `/spaces/:slug`, which composes [directory](../features/directory.md)'s details with the [lookups](../features/lookups.md)' area name and `platform-settings`' contact, titled by the space's name, with a breadcrumb back to the directory's last address from 768 px (2026-10-22, #107), the home page, which opens on the brand surface ([foundation §9](design-system/foundation.md#9-responsive-layout)) and composes [directory](../features/directory.md)'s spaces and areas' counts with the [lookups](../features/lookups.md)' public areas (#111), the about page, with its `#contact` and `#owners` anchors, each with `platform-settings`' contact, and the live statuses' legend from [directory](../features/directory.md) (#111), the privacy policy at `/privacy`, linked from the footer and Register, with `platform-settings`' email (2026-11-05, #135), the site's 404, the pages of `auth/`, and in `account/` the account's layout, its navigation named «حسابي», with «المفضّلة», the user's favourites of [directory](../features/directory.md) with [favorites](../features/favorites.md)' heart and «إزالة», and «بلاغاتي», the user's reports of [data-reports](../features/data-reports.md), each signed-in only (2026-10-28, #129), and «إعدادات حسابي» at `/me`, one's own settings of [users](../features/users.md) (2026-10-29, #132); in `pages/dashboard` its `index.ts`, `navigation.ts`, the shell, the `/dashboard` redirect, and in `admin/` «نظرة عامة», the admin's landing of [overview](../features/overview.md), the lookups page ([lookups](../features/lookups.md)), the spaces page, which composes [space-links](../features/space-links.md)' list with [spaces](../features/spaces.md)' row actions and the [lookups](../features/lookups.md)' place field, the owners page, which shows [space-links](../features/space-links.md)' owners list, the users page, which shows [space-links](../features/space-links.md)' users list, its rows' menu composed by the page from space-links' and [users](../features/users.md)' actions, «بلاغات البيانات», the admin's list of [data-reports](../features/data-reports.md) with [space-links](../features/space-links.md)' one-space search in its filters (2026-10-28, #129), the add-space page, which sets the lookups' area field in [spaces](../features/spaces.md)' form, and a space's editor, which sets the lookups' fields in the editor of [spaces](../features/spaces.md) and is titled by the space's name; both are reached from the spaces list, and their paths are in `navigation.ts` but not in the sidebar; «سجل التدقيق», the platform's log of [audit](../features/audit.md), and «إعدادات المنصة», the cards of [platform-settings](../features/platform-settings.md) (2026-10-29, #132); and in `space/` «نظرة عامة», the owner's landing of [overview](../features/overview.md) (2026-10-29, #132), the owner's space profile, which sets the lookups' public fields in the editor of [spaces](../features/spaces.md) on the owner's place, and Packages & prices, with the published prices of [spaces](../features/spaces.md) and the private packages of [packages](../features/packages.md), offered the space's shifts as spaces reads them, «الموظفون», the reception accounts of [staff](../features/space-links.md#behaviour-and-flows) with `users`' one-time password dialog, and «الإعدادات», the cards of [space-settings](../features/space-settings.md) after the attendance card the page composes from them and [occupancy](../features/occupancy.md)'s capacity, then its account card, «حسابي», leading to `/me` (2026-10-29, #132), and «مكتب الاستقبال», which composes [occupancy](../features/occupancy.md)'s people present and live status control with [desk](../features/desk.md)'s check-out in each row and its visit's check-in (2026-10-24, #116), and desk's «السجل» and the owner's «لن تُحصَّل» (2026-10-29, #132), and «الزبائن», [desk](../features/desk.md)'s customers list, each name a link to the customer's file, «ملف الزبون», titled by the customer's name under a trail back to the list, its path in `navigation.ts` but not in the sidebar (2026-10-25, #122), «الدفعات», the owner's ledger of [payments](../features/payments.md) with [desk](../features/desk.md)'s void in each row and [staff](../features/space-links.md)'s reception accounts in its staff filter, and «دفعاتي اليوم», reception's own payments of today with the handover's figures (2026-10-27, #127), «الإعلانات», the owner's and reception's announcements of [announcements](../features/announcements.md) by state (2026-10-28, #129), «بلاغات البيانات», the owner's list of [data-reports](../features/data-reports.md) with its decision sheet, «تعديل الحقل» leading to Packages & prices or the space profile (2026-10-28, #129), «المالية والتقارير», the owner's tabs of [finance](../features/finance.md), and «سجل التدقيق», the space's log of [audit](../features/audit.md), in «الفريق والإعدادات» (2026-10-29, #132), each space page with a screen loaded lazily from the routes' own map. Every screen of v1 is built (2026-10-29, #132).

- **The site's shell.** The header holds the wordmark, the site's links (home, the directory, about), the language and theme toggles, and sign-in, or the account once signed in. On a phone it shows the menu, the wordmark, the language toggle and, once signed in, the account as its avatar; the menu holds the links, sign-in and the theme toggle (SH-005, P4; 2026-10-29, #132). Before the header, the skip link to the page's `main`, first; a new page moves the focus to `main`, also when the shell opens from the focus shell, as once signed in (2026-10-21, #101, #103).

- **The skip link and the focus, in every shell** (finding 130, 2026-10-29, #132). `shared/routing`'s `SkipLink` is the first focusable element of the site's shell, the focus shell and the dashboard's (before its sidebar), and each shell's `main` is `id="main"` with `tabIndex={-1}`. Each calls `useMainFocus`: the document's first page keeps the focus where the browser leaves it, however it arrived (a guard's replace on load included — a replace before any press or key, told apart per router history); after it, every change of path moves the focus to `main`, a Back or Forward included, or to the element the hash names when the page holds one — or, when that element takes no focus itself, its focusable heading — also when only the hash changes (an anchored section's heading, `tabIndex={-1}`); a change of the search alone moves nothing, and the scroll stays `ScrollRestoration`'s.

- **An overlay's history entry** ([ADR 0021](../architecture/decisions/0021-sign-in-where-the-action-is.md), point 3; 2026-11-24, #155). The design system's `AdaptiveDialog`, while open, holds one history entry at the same address, written with the history API beside the router, not through it: the dialog has no address, so opening it is no navigation, and the layer stays free of the router. The entry copies the router's state, so Back from it reaches the router as a move to the same place: the page stays mounted and scrolled where it was, `useMainFocus` moves nothing (the path and the hash are the same), a guest's held action is not let go (`noteSitePage` compares the path), and the space editor's leave guard, which blocks only a change of path, never asks. Back closes the dialog, unless its caller holds it busy, when the entry is put back; closed any other way, the entry is gone back from, so the next Back leaves the page. **A link inside an open overlay is followed with `replace`,** so it writes over the entry and no Back lands on the page with the overlay gone. An entry left marked by a reload while open, or reached by Forward, is stepped back from when an `AdaptiveDialog` is mounted; the known limit: a page that mounts none keeps it, one Back that lands on the same page. A blocker must never block a move to the same path: the router would answer a blocked Back from the entry with `history.go(0)`, a reload.

- **The dashboard's shell.**
  - The sidebar takes the design system's `Sidebar` form for each width. Its header is the space switcher ([`space-links`](../features/space-links.md)) in a space, and the wordmark with "Platform admin" for the admin; its foot links a space's public page (`publicSpacePath`, by its slug), and on a phone holds the language and the theme. On a phone the drawer opens with the account (`DrawerAccount`: the avatar, the name and the role, the email), before the switcher or the wordmark (DI-10; 2026-10-29, #132).
  - The top bar holds the drawer's trigger on a phone, the page's title, and from 768 px the language and theme toggles and the account (`CompactAccountMenu`). The dashboard's account menu names the role beside the name (the role at the space in the URL, or «أدمن») and offers «الموقع العام» and «إعدادات حسابي» (`/me`, `shared/routing`'s `ACCOUNT_SETTINGS_PATH`) in place of «لوحة التحكم»; the site's offers «لوحة التحكم» first, then the account's pages (P4). **The page fills the bar** with `PageHeader`, which the shell places there: the title its route says (*Titles*, below) and the page's own controls.
  - **Below 768 px a page may put its one all-day action in a bar fixed at the foot** (`PageActionBar`, P1), which the shell draws only while a page fills it, making room for it under the content; only the desk does. While it is shown, the app's one Toaster sits above it: the bar says so through `shared/routing`'s `showActionBar`, which `providers.tsx` reads (`useActionBarShown`), since `shared/` never imports `pages/` (2026-10-24, #116).
  - A space's navigation lists the pages the user's role at the space in the URL allows (the owner's twelve, reception's four); a space they hold no link to lists none. **The owner's and the admin's pages are grouped by task** (`NavItem.group`, finding 165): the owner's «اليوم», «المال», «المساحة», «الفريق والإعدادات» (the owner's audit log among them, O13), the admin's «المساحات» and «المنصة», the overview first and ungrouped; each group is named for assistive technology (`role="group"`), its name shown beside the rail and read only on it, where a line divides the groups. Reception's four pages are one list (P3). The data reports' item counts what waits: the owner's open reports, the admin's reports the admin handles (`data-reports`' count hooks, read on mount and on focus, never polled), drawn only above zero (2026-10-29, #132).

- **Lazy loading.**
  - A group's `index.ts` exports **route definitions only**. Their components load through React Router's `lazy`, so a visitor to the site never downloads dashboard code.
  - Each site page loads lazily on its own.
- **The language and theme toggles.**
  - Their visual controls are the design system's `LanguageToggle` and `ThemeToggle`.
  - Each shell wires them to `shared/preferences` itself, in a line or two. There is no shared "connected toggle": `shared/preferences` stays without UI, and the two groups cannot import each other.
- **The status states** live in `shared/routing`: `NotFoundState`, `ForbiddenState`, `RouteErrorState`, and a pure `classifyRouteError`. They are built; each shell shows the 404 and the general error, `RequireRole` the 403, and `RequireSpaceRole` the 404 and the 403.
  - They are route-level elements, built on the design system's `EmptyState`.
  - They take their actions as props. The site's 404 offers "Home" and "Browse spaces"; the dashboard's offers none, since its sidebar is the way on.
  - Each domain renders them inside its own shell. Its error boundary sits on a pathless route just under its layout, because React Router renders a boundary in place of its own route's element. An error in a shell itself reaches the root's state, which has no shell.
  - `RouteErrorState` shows **offline** for a failed lazy load or when the browser reports no connection, and the **general error** otherwise. Offline, "Try again" reloads the page, and so does the browser's `online` event: React Router keeps a failed lazy load for its route, so only a reload retries it. For the general error, "Try again" runs the route again in place (its address replaced, marked as retried in its state), and a failure there adds «ما زال الخطأ قائمًا. حاول بعد قليل.»; a retry while still offline is announced again on each press (2026-10-29, #132).
  - **Offline and the general error** (`RetryState`, PU-024): "Try again" shows that it is trying; offline, while the browser still reports no connection, it does not retry and says «ما زال الاتصال مفقودًا.» under the buttons instead. Offline has its own icon. The caller's other ways on follow "Try again": the site's boundaries (`SiteRouteError`) offer "Home"; the dashboard's offer none. (2026-10-24, #111)
- **Titles.** Every page has a title, in the interface's language ([foundation §10](design-system/foundation.md#10-accessibility-baseline)).
  - **Each route says its title** in its `handle` (`TitledHandle`, in `shared/routing`): a function of the catalogue it is handed, so the route definitions carry no words. A page's route is a leaf of the tree; `/dashboard`, which only redirects, has none.
  - **One hook reads it,** `usePageTitle`: the deepest matching route's title, in the interface's language. The dashboard's top bar (`PageHeader`) and the document's title both read it, so they never disagree.
  - **One place sets `document.title`,** `DocumentTitle`, mounted once in `RootLayout`: "{page} · Masaha" (`site.documentTitle`), or the name alone where no route has a title. It follows the language and every navigation. `index.html` holds `مساحة`, in its fallback's language, until the app runs.
  - **A page whose title is a record's name** (a space's own screens) shows its route's title while the record loads. Then it gives the record's name to `usePageTitle`, never to the top bar or the document directly, so both show it. **Built:** `RecordTitleProvider`, held once in `RootLayout`; the page gives the name with `useRecordTitle`, which clears it when the page goes, and `usePageTitle` prefers it to the route's title. A title carries its language and direction when they are not the interface's (`PageTitle`), so the top bar marks an English-only name in Arabic; the document's title takes its text.
  - **The top bar keeps one line:** `PageHeader` cuts a long title short rather than wrapping it, so the bar's height stays the same and what a page sticks under it stays in place.
  - `pageTitles.unit.test.ts` (in `app/`) holds every page of both groups to a title in each language.
- **Guards sit visibly on each route** (`<RequireRole roles={['ADMIN']}>`), never inherited silently from the group.
- The dashboard's **navigation config per role** belongs to the `dashboard` page group, because choosing what appears together is composition. Features stay role-agnostic: the page passes the scope (`mine` for an owner, `all` for the admin).
- In the dashboard, `OWNER` and `RECEPTION` are the user's role **at the space in the URL**, never the global role ([ADR 0009](../architecture/decisions/0009-space-scoped-reception-role.md)). The selected space is the `:spaceId` of the route, never client state ([ADR 0016](../architecture/decisions/0016-dashboard-urls.md)).
- UI hiding is for usability only; the server is the authority.
- **`showcase`** is a development tool for the design-system layer ([foundation §3](design-system/foundation.md#3-architecture)). `app/router.tsx` mounts it only when `import.meta.env.DEV`, so a build leaves it out; `check:build` fails if any of it reaches the build.

### Landing and guards

**Built:** the four guards in `shared/routing`, each made to wrap its route's page and to read the session (§4). `RequireGuest` guards `/login`, `/register` and `/forgot-password`; `RequireAuth` guards `/dashboard` and the space branch's shell, `RequireRole` the admin's branch (a non-admin gets the 403 without the admin's shell, with its ways on: «إن كنت تظن أن هذا خطأ، تواصل معنا.», «الرئيسية» and «تواصل معنا», 2026-10-29, #132), and `RequireSpaceRole` each space page, with the roles its navigation item allows, so a 404 or a 403 for the space in the URL shows inside the space's shell. Beside them, the password change's gate and its guard (below).

| Guard | Lets through | Otherwise |
|---|---|---|
| `RequireAuth` | a signed-in user | a guest goes to sign-in |
| `RequireRole roles={[…]}` | a signed-in user with one of the global roles | a guest goes to sign-in; another role sees `ForbiddenState`, a 403, in place |
| `RequireGuest` | a guest (the auth pages) | a signed-in user goes on by the landing rule below: the return URL, else their dashboard, else `/`; also right after signing in or registering there, so the landing has this one owner |
| `RequirePasswordChange` | a signed-in user with a temporary password to change (`/change-password`) | once the change clears it, the user goes on where they land (`landingPath`, below): the page the gate carried in `next`, else by their role, so the landing after the change has this one owner; a guest, such as one who has just signed out there, goes to sign-in |
| `RequireSpaceRole roles={[…]}` | a signed-in user whose active link at the `:spaceId` in the URL has one of the roles, `OWNER` or `RECEPTION`, read from the session's links, never the global role | a guest goes to sign-in; a `:spaceId` that is not a positive integer gets `NotFoundState`, a 404; a space with no active link, or a role the route does not allow, gets `ForbiddenState`, a 403; both in place |

- **The password change's gate,** `PasswordChangeGate`, is mounted once, in `RootLayout`, so it holds every route, the site's and the dashboard's. A signed-in user whose account has a temporary password to change (`mustChangePassword`) goes to `/change-password`, carrying the page they asked for in `next` (`changePasswordPath`). The change page itself is exempt, and so is signing out, which its short header offers: once the session ends, the gate holds nothing. A reset link (`/reset-password`, `RESET_PASSWORD_PATH`) is exempt too: the reset settles a pending temporary password itself. While no such session is held, during the restore included, it lets every route through, so public pages never wait. It redirects whenever the router rests away from the change, not once per page: a move that interrupts the redirect while the change page loads, such as Back from an overlay's history entry at the same address after a sign-in over the page, is redirected again, so no page is left blank (2026-11-25, #157). The server enforces the change ([security › Passwords](../backend/security.md#passwords)); the gate is for usability.
- **While the session is restored,** every guard shows the design system's `Spinner`, centred. **While it is `unreachable`,** the offline state (no answer came back) or the general error (an answer that is not a verdict), whose "Try again", and the connection coming back when offline, re-run the restore.
- **The return URL** travels as `?next=` on `/login` (`signInPath`). It is read back with `returnUrlOf`, which accepts only a path on this site, so a crafted link cannot send a user elsewhere.
- **A credential never travels into `next`.** A return URL carries the page's fragment, where a reset link carries its token ([security › Passwords](../backend/security.md#passwords)). So `/reset-password` is wrapped by no guard and the gate lets it through: its fragment never enters `next`. A guard added to it must drop the fragment first.

**Built:** the landing below, `landingPath` in `shared/routing/landing/`. `RequireGuest` lands the user by it, `RequirePasswordChange` after a forced change, the reset link's page after the sign-in on its card, and `/dashboard` redirects by it.

- **Identifiers in URLs:** the dashboard uses a space's id (`/dashboard/spaces/:spaceId/...`); the public pages use its slug (`/spaces/:slug`).
- **The dashboard's URL shape** ([ADR 0016](../architecture/decisions/0016-dashboard-urls.md)) lives in `shared/routing` (`dashboardPaths.ts`), not in the `dashboard` group: the space guard and the landing read it, and `shared/` never imports `pages/`.
- **Landing after sign-in** has two cases ([ADR 0021](../architecture/decisions/0021-sign-in-where-the-action-is.md); 2026-11-24, #157):
  - **A sign-in over the page lands nowhere.** A guest's action that needs an account opens the sign-in over the page it was pressed on (`pages/site/public`'s `SignInPrompt`); signed in there (a password, a registration, Google), the overlay closes, the page and its address stay, whatever the role, and the held action runs there at once (*Where state lives*, §3), the focus back on what was pressed. A temporary password goes through the gate first (below), and the action waits for the change (`intentMayRun`).
  - **A page lands** by the rule below: the sign-in, register and forgotten-password pages through `RequireGuest`, the forced change through `RequirePasswordChange`, and the reset link's page, whose sign-in once the password is set lands by `landingPath` with the held action's page as its `next` when this browser holds one, else its own `next`.

  The rule:
  1. the return URL, when there is one, read with `returnUrlOf`: a safe `next` wins, an explicit `next=/` included;
  2. otherwise the admin goes to the admin's overview;
  3. a user with space links goes to the last space they used, on the page their link's role there gives: the overview for `OWNER`, the front desk for `RECEPTION`. When no space is remembered, or the remembered one is no longer an active link (a first sign-in, a link deactivated or removed), they go to their oldest active link, by the same rule;
  4. a user with no role and no links goes home, `/`;
  5. `/dashboard` itself redirects by the same rules.
- **The last space** is remembered in the browser's storage (`shared/storage`, §4), under a key that names the user (`rememberSpace`, which the space branch's shell calls), and read back only while the user still holds an active link to it. Storage that is unavailable remembers nothing, and the landing falls back to the oldest link.

## 3. Capabilities (features)

| Imported by | Capabilities |
|---|---|
| Any page group | [`auth`](../features/auth.md) · `directory` (the directory and the public profile) · `favorites` · `occupancy` · `announcements` · `data-reports` · [`lookups`](../features/lookups.md) · `platform-settings` (the public contact) · [`users`](../features/users.md) |
| The dashboard only | `spaces` (owner and admin profile editing) · `space-settings` · `customers` · `subscriptions` (with their check-ins) · `packages` · `visits` · `payments` · `desk` (the front desk: check-in, check-out with payment, subscribe with payment; the customers list and file) · `finance` (finance and statistics, with the occupancy reports) · `overview` (the owner's and the admin's overview) · `staff` · `audit` · [`space-links`](../features/space-links.md) |

**`platform-settings` on the web is the admin's settings and the public contact, read from the API** (D6.3, 2026-10-29, #132; the web's configuration until then, S11, #107): `public.ts`'s `PlatformContact` reads `GET /settings/public` (`['public', 'platform-settings', 'contact']`, kept 5 minutes, as the server's cache), keeps each channel only when it is valid (the shared email rule; the shared phone rule's stored form) and draws the channels set, WhatsApp first; nothing while it is read; with none set, or a failed read, nothing, or the caller's line. It is the one seam a page reads the contact through; the admin's save of the contact reads it again.

**Names match the backend.** A capability carries the name of the backend module it calls ([backend conventions §7](../backend/conventions.md#7-modules)). A feature may be finer than its module only when it serves a different audience on different screens: `staff` (the owner's reception accounts) is a feature over the `space-links` module, apart from [`space-links`](../features/space-links.md) itself, which holds the admin's lists and linking. A sub-part with the same audience and the same screens stays inside its module's feature. Check-ins stay in `subscriptions`, for example, because a check-in changes the subscription's progress: split apart, one feature would have to import the other's query keys. **The exception, `desk`:** `desk` on the web holds the desk's screens: it calls the desk module's routes and those of `visits`, `payments`, `customers` and `subscriptions` that the same staff call on the same screens; each of those capabilities gets a web feature of its own only with a screen of its own (step 9's payments) (S1, 2026-10-24, #116). **`announcements`** holds screen 18: the announcements module's writes and the managed list, its summary and a closure's extension that `subscriptions` composes at the same path, the contract's one section (S2, 2026-10-28, #129). What a feature exports is set below ([What a feature exports](#what-a-feature-exports)).

**The dashboard-only rule:** `pages/site` never imports a dashboard-only capability, so the site never pulls dashboard code in. The dashboard may import any capability. The list above lives in code once, `apps/web/scripts/dashboardOnly.ts`, and two checks hold the rule ([ADR 0011](../architecture/decisions/0011-one-web-app.md)):
- **lint** refuses a dashboard-only capability in `pages/site`, as it refuses one page group in another (§1);
- **the build** puts the dashboard's code (the `dashboard` group, its route definitions aside, and the dashboard-only capabilities) in one chunk of its own, loaded lazily; what only the dashboard imports besides (a capability's dashboard parts, `@masaha/shared`'s dashboard schemas, TanStack Query's `useQuery`: each module whose every chain of static importers ends in dashboard code, none loaded lazily) is a second chunk, `dashboard-shared`, that the dashboard loads beside it and that never imports the dashboard's chunk back ([finding 27](../architecture/findings/27-two-dashboard-chunks-import-each-other.md); 2026-10-29, #132). `check:build` reads the build's manifest: the site's first download, its entry and every chunk the entry imports statically, must not reach either chunk, nor a chunk made from a dashboard module; and no chunk the dashboard's chunk reaches through its static imports may import it back, a cycle that would fail the first page loaded at a module-level use. The group's route definitions (`index.ts`, `routes.tsx`, `navigation.ts`, `placeOf.ts`) are in the first download by design, so they hold paths, guards, lazy imports and titles only.
- **The heavy libraries** that only some dashboard pages use are each built into a chunk of their own, named in `apps/web/scripts/libraryChunks.ts`: TanStack Table (`data-table`), under the design system's data entry, Leaflet (`leaflet`), under `shared/map` (§6), react-day-picker with date-fns (`calendar`), under the design system's calendar entry ([finding 169](../architecture/findings/169-the-calendar-rides-in-the-sites-first-download.md)), and dnd-kit (`sortable`), under the design system's sortable entry, which the space profile draws (2026-11-11, #143). `check:build` refuses each of those chunks in the site's first download, and a build that has no such chunk ([finding 45](../architecture/findings/45-the-data-tables-library-reaches-the-sites-first-download.md)). It also refuses Leaflet's stylesheet in the first download (§6).
- **The sign-in's code** (`features/auth`: its forms, its hooks, its repositories and Google's loader) is a chunk of its own, `sign-in`, named in `apps/web/scripts/signInChunk.ts`, which the sign-in over the page loads the first time it opens, with a short wait inside it and its own retry should the load fail ([ADR 0021](../architecture/decisions/0021-sign-in-where-the-action-is.md), point 6). `check:build` refuses a build with no such chunk, the chunk in the site's first download, and any chunk of `pages/site/public` or `pages/site/shell` whose static imports, deeply, reach it; the auth pages and the account's settings load it by design (2026-11-24, #157).

**A capability's public entry** ([finding 180](../architecture/findings/180-a-site-pages-chunk-reaches-the-tables-and-the-calendars-libraries.md); 2026-10-29, #132): a capability both groups draw may export what the site draws from a second entry, `public.ts`, beside its `index.ts`, which keeps what only the dashboard draws, so a site page never loads the dashboard's screens of it: `data-reports` (`ReportAction`, `MyReportsList`), `announcements` (`ClosureNotice`, `SpaceAnnouncements`) and `platform-settings` (`PlatformContact`). The site imports such a capability through `@features/<capability>/public` alone. Two checks hold it:
- **lint** allows the entry beside the index, as it allows the layer's entries, and refuses the site the index of a capability that has one (read from the features' folders);
- **`check:build`** refuses a site page, any chunk made from a module of `pages/site` (its pages, shells and layouts), whose chunk with its static imports, deeply, reaches a heavy library's chunk (`data-table`, `leaflet`, `calendar`, `sortable`). The map loads Leaflet lazily (§6), so the pages that draw one pass.

### Capability layout

A feature, and a shared module where the roles apply, is grouped by **the kind of code**:

```
features/<capability>/
  index.ts        the only way in (below)
  repository/     what fetches the data: the server calls through `api` (`@shared/api`, §7); later
                  also its request types, DTOs and mappers, split into files as it grows
  hooks/          React hooks: queries, mutations, form hooks
  components/     React components: presentation only (below)
  services/       plain, non-React helpers
  types/          types shared inside the capability, only when more than one file uses them
```

- **A folder the capability does not need is absent, not empty.** `features/users` has no `services/`.
- **One component, one hook, one responsibility per file, internal ones included,** named after what it holds: `hooks/sign-in/useSignIn.ts`, `components/SpaceName.tsx`, `repository/authRepository.ts`. A file's name tells what it holds, so a reader never hunts inside a file. No file groups several hooks or components, a component used only inside its capability stays out of `index.ts`, and a pure helper sits in `services/`, never in `components/`.
- **One folder per operation.** A role folder (`hooks/`, `components/`) that holds more than one operation groups its files in one folder per operation, named after it in kebab-case (`hooks/sign-in/`, `components/register/`); what two or more operations share stays at the role folder's root. Inner folders have no `index.ts` (§1), and a test stays beside its file.
- **The data layer is the repository:** an interface named for what it fetches (`AuthRepository`) and its factory (`createAuthRepository()`), whose calls go through the app's one client (`api`, §7); a hook makes it once, at module level. `shared/session` names its own the same way (§4).
- **Names inside `hooks/`:** `useXQuery` for a read, `useX` for a write (a verb and the resource: `useSignIn`, `useRegister`), `useXForm` for a form. The query keys live in `hooks/queryKeys.ts`, scoped as §7 says.
- **Folders by role** (§1). Inner folders have no `index.ts`, and tests sit beside their files.
- **Growth:** a file that grows becomes a folder, with one file per resource, as a backend module's service does ([backend conventions › Growth](../backend/conventions.md#growth)).

### Components present; hooks prepare

**A component renders, and that is all.** It gets everything it needs from its hook, **ready to render**: values, actions (submit, retry), states (pending, disabled), and errors as **text and view models**. A component never touches an `AppError`, an error code, `Retry-After`, a mutation, the transport or a query client.

- `SignInForm` renders what `useSignInForm` returns; `AccountMenu` (`features/users`) renders what `useAccount` returns.
- A hook may hand another hook more than a component gets, such as the form instance for `useWatch`; a component never receives it.

### React Query in a feature

- **Side effects:**
  - **what belongs to the capability lives in the hook.** A sign-in's hook (`useSignIn`) hands the session it receives to `establishSession(session, { source: 'signIn' })` itself, in `useMutation`'s own callback, which runs even when the page has gone by the time the answer arrives;
  - **a capability's toast is its hook's too,** fired from the same callback with the design system's `toast`, after the session's change, and worded with `currentCopy()` read then: a sign-in may switch the interface to the account's language, and the toast speaks the language it lands in. The one `Toaster` is mounted in `app/` (§1);
  - **what belongs to the place lives in the page.** A feature takes no callback for it: the place reacts to the capability's own state, as `RequireGuest` reacts to the session and sends a signed-in user on (§2).
- **Tests, layer by layer:** [testing › A feature, layer by layer](../development/testing.md#a-feature-layer-by-layer).

### Where state lives

- Server data → TanStack Query ([ADR 0004](../architecture/decisions/0004-frontend-data-and-state.md), §7).
- Global client state → Zustand: the session and the preferences (§4).
- Where a flow stands, when the server holds it, such as a password recovery ([ADR 0017](../architecture/decisions/0017-recovery-session.md)) → TanStack Query, read on load and written with each answer; never browser storage, so a reload or another tab shows the server's step.
- What must survive a reload or be shared by a link (filters, views, the selected space) → the URL ([ADR 0016](../architecture/decisions/0016-dashboard-urls.md)).
- What this device keeps for its user (the language, the theme, the last space) → the browser's storage, through `shared/storage` only (§4).
- A guest's held favourite or report, for its round trip through the sign-in → memory, and the browser's storage (`localStorage`, `masaha.heldIntent`, never `sessionStorage`, so a reset link's new tab reads it) for 15 minutes; run only by the round trip it serves — a sign-in in the tab that held it, over the page or through the pages, the stored intent carrying that tab's mark, so an action another tab held over it is not run there, or the sign-in after a password reset completed in this browser, which the reset page marks (`masaha.recoveredAt`, 10 minutes, let go by the next sign-in) —, any other sign-in letting it go unrun, never a restore (2026-11-01, #132); let go when it runs, when the guest lands on another site page, and on a sign-out; never in the address (`shared/routing`'s `guest/heldIntent.ts`, 2026-10-29, #132). It holds the kind, the space and its name, the page and the time, never a credential nor the email; its page is read back as `next` is (`returnUrlOf`), and the path that yields is the one followed, so one that would leave the site is dropped; it runs only once a session may run it, with no temporary password still to change (`intentMayRun`); a reset link asked for from the sign-in over the page starts its 15 minutes again (`renewHeldIntent`), and the link sent and the reset link's page read it without taking it, to say where it returns (`heldIntentPreview`) (ADR 0021; 2026-11-24, #157).
- The device's location for near me → memory only: the rounded point, in `directory`'s store; never the URL or the browser's storage (2026-10-21, #103).
- One component's own state → `useState`.

> **Context inside a feature** *(experimental: not part of the stable core; to be judged after its first use)*: only when several components of the capability, in one subtree, share client state that none of the places above fits. The capability's own component mounts it; it is never exported.

### What a feature exports

**A feature exports UI first.** It exports a hook only when a higher layer needs the capability's data or actions to compose something the capability does not own. **Nothing internal leaves `index.ts`:** no repository, no keys, no form setup, no internal types. Outside sees only what the capability chooses to offer. Each capability's document lists its exports ([`docs/features/`](../README.md#features--one-document-per-capability)).

- **One capability, several places.** Ask who owns the variation (a screen is not a capability):
  - **the places show the capability's own fact differently:** the feature exports the UI, with props or as two components (the account in a header's menu, and in a phone menu's section);
  - **a place mixes the capability with others, or arranges its own layout:** the feature exports small pieces or hooks, and the page composes.
- **A section of one capability owns its own states.** A section that shows one capability's list whole, with its own query, such as `GovernoratesSection`, shows its own loading, failure (with "Try again") and empty states, as the space switcher does, so a page can set several such sections side by side, under tabs, for example. What the page arranges around them, and a route's own states, stay the page's (§1).
- **A component that combines several capabilities never lives in one of them.** It lives in the page, which composes the card, the title and the links around a feature's form.
- **Features know no routes.** No path is written inside a feature: links are props the page passes (`forgotPasswordLink`, `signInLink`).

A feature's wire types, its requests and the server's answers, come from `@masaha/shared/<module>` ([shared-package.md](../architecture/shared-package.md)), never a copy.

### Forms

`shared/forms`, **built**, is the one place every form uses: react-hook-form over the schemas of `packages/shared` ([ADR 0004](../architecture/decisions/0004-frontend-data-and-state.md)). Every form is one pattern, `useServerForm`, and a feature's form hook only passes it what is the feature's: the contract's schema, the default values, the fields in display order, the server call, the title of a refusal, and the form's own words for some codes. `useSignInForm` is such a hook. Two more are passed only when a form needs them:
- **`prepare`** builds the schema's input from the fields' values, when a field holds what the contract reads otherwise: an optional text left blank, which is no value rather than one too short, or a point typed as text. Each field's code is read from that input, so a field it leaves out is `required`.
- **`failureLines`** are the form's own words for a refusal that lands on no field, by `code ?? type`, where the form knows its cause (a 409 the contract explains, for example).

- **The browser names a failure as the server does.**
  - The form's values are checked with `toFieldErrors`, the rule the API answers with (`packages/shared`, `core`).
  - So each field's error is the field-error code the server would send for the same value, and one line serves both: the form's own line for that field and code, else `validation.<code>`. The hook hands each field's error to the component as text.
  - The form submits the parsed value.
- **A refusal lands where it belongs.**
  - The server's `errors` land on the form's own fields, and the first of them takes the focus once the fields are enabled again.
  - Whatever lands on no field becomes the form's failure, a view model (`useFormFailure`) that `FormFailure` renders:
    - too many attempts counts down the server's `Retry-After`, and the submit stays disabled until the count ends;
    - no connection, or no answer in time, offers to try again;
    - any other refusal shows the form's title and the failure's line (`code ?? type`), with the request's reference when it has no domain code (§5).
  - A refusal outside a form, such as a reset link's check, is read the same way by `useRefusalView`, which `useFormFailure` uses for every answered refusal, so the wording has one owner; and `RefusalText` renders such a refusal under a toast's title.
- **The password:**
  - `PasswordInput` reads left to right and can show and hide the password;
  - `usePasswordRules` words the policy as one line under the field, the field's description (A7; 2026-11-24, #157): before typing, «8 أحرف على الأقل، فيها حرف ورقم»; while typing, only what is still missing («ينقصها: …»); once met, «كلمة المرور مناسبة» with a tick; past the upper bound, «طويلة جدًا — اختصرها»; sent without meeting it, what is missing as failed. It is read from the policy's own `passwordRules`, so it says exactly what the server accepts, and `PasswordRules` renders it.
- Validation runs on submit, and the first invalid field takes the focus ([foundation §10](design-system/foundation.md#10-accessibility-baseline)).

## 4. Session and preferences

- `shared/session` (Zustand), **built**: the session's state, its restore, refresh and sign-out ([ADR 0003](../architecture/decisions/0003-session-model.md)). No UI.
  - **What it holds:** the `SessionUser` and the access token exactly as the server sends them (the contract's types from `@masaha/shared`, no copy and no mapper), and the status. The token lives in memory only.
  - **The status:** `restoring`, `authenticated`, `anonymous`, or `unreachable` with its reason, `offline` (no answer, or a timeout) or `error` (an answer that is not a verdict).
  - **Why the last session ended** (`endedBy`), beside the status: `idle` when a refresh — the restore's or the transport's — is refused 401 `SESSION_IDLE` (the server ended a reception session left idle), else `null`; cleared once a session is established. Read with `useSessionEnd()`, elsewhere `getSessionEnd()`; the sign-in page says it (2026-10-25, #122).
  - **Read** in a component with `useSession(select)`, elsewhere with `getSession()`. The raw store is never exported; only the session's own functions write it.
  - **The repository** (`repository/`) holds the server calls, `refresh` and `logout`, behind one interface (`SessionRepository`, made by `createSessionRepository()`), on the app's one client; beside it, the session hint.
  - **The restore** runs at bootstrap and never blocks a render: public pages show at once, and only the guards wait (§2).
    - no session hint (`masaha_session`): `anonymous` at once, with no request;
    - a hint and a successful refresh: `authenticated`;
    - a refresh refused with 401, or with 403 because the account is suspended (`ACCOUNT_SUSPENDED`): the server's verdict on the session, so the hint is cleared and the status is `anonymous`;
    - any other failure (no connection, a timeout, a 5xx, a 429, or a 403 without that code, such as the API's refusal of a cross-site request, which keeps the cookies): the hint stays and the status is `unreachable`, which the guards offer to retry. A power or internet cut while the site opens never signs the user out.
  - **The refresh** is single-flight: the restore and the transport's 401 (§7) share one request. On success the store holds the new session before the promise resolves, and the transport reads the token from its getter. The same refusals end the session; any other failure leaves it as it was and rejects, so only the request that needed it fails, and the next 401 refreshes again. A refresh that succeeds after the session has ended, because a sign-out was answered first, drops its answer and rejects as `canceled`: it never brings a signed-out session back.
  - **A listener's failure is its own:** each listener of the two events below runs on its own, and an error it throws is logged with `console.error`. It never undoes the session's change, and never stops the other listeners.
  - **Sign-out** is the server's: the session ends here only once `POST /auth/logout` succeeds. A failed request clears nothing, because the refresh cookie would still be valid; `useSignOut()` exposes its pending and error state, and the user retries.
  - **A password change** answers with a new access token only, so `passwordChanged(userId, accessToken)` renews the token and clears `mustChangePassword`, keeping the rest of the session. It changes only that user's session, while it is still held: a sign-out answered first stays signed out, and another user who signed in meanwhile keeps their own token. It tells no listener: the session is the same one.
  - **Two events** let the composition root react without the session importing anything: `onSessionEstablished(listener)`, with the source (`signIn`, or `restore` for a restore and a refresh), and `onSessionEnded(listener)`, when a session that was held ends. Bootstrap connects them (`app/session.ts`):
    - a session that ends clears the QueryClient, so the next user never sees the last one's data; a sign-in clears nothing;
    - a sign-in makes the account's language the interface's; a restore or a refresh never does, so the user's later choice on this device wins.
- `shared/preferences` (Zustand), **built**: the language, the theme choice and the theme shown. No UI: each shell wires its own toggles to it, and `otherLanguage` names the language a two-language toggle offers.
  - **Derived, never listed.** The languages are those with a catalogue (`CATALOGUES`); the themes are those the design system exports (`THEMES`). Adding either touches no preferences code.
  - **Theme choice:** a theme, or `system`, which stores nothing and follows the device's `prefers-color-scheme` live while it is the choice. The top-bar toggle sets the opposite of the theme shown, as an explicit choice.
  - **Persisted** through `shared/storage`, as plain strings at the keys it declares and the pre-paint script reads ([localisation.md › Mechanism](localisation.md#mechanism)), never in Zustand's own `persist` format. Each change writes `lang`, `dir` and `data-theme` on `<html>`, and reaches every open tab through the `storage` event.
  - Read in a component with `usePreferences(select)`, elsewhere with `getPreferences()`.
- `shared/uploads`, **built**: shrinking an image in the browser and sending a file with its own progress. It names no capability: `fitInside` (pure, the longest side bounded), `shrinkImage` (decode → draw → encode, refusing a file the browser cannot read with `UnsupportedImageError`), `sendMultipart` (one part through `api`, §7) and `canRetryUpload` (pure). No UI. It imports `shared/api` and `shared/errors` and nothing else, so the dependency rule holds; a later avatar or another file kind reads the same entry.
- `shared/storage`, **built**: the one way to the browser's storage. No UI.
  - **What it owns:** reaching `localStorage`, on each call and inside its guard; the guard; and the keys. Every key the app keeps is declared in `STORAGE_KEYS`, under the `masaha.` prefix, and the layer takes no other key (`StorageKey`). A key's name never changes once shipped, or every user loses what it held.
  - **The guard:** storage that is blocked (reaching it throws, as in a browser that blocks site data) or full reads nothing and stores nothing, and never throws, so the page works without it: a choice holds until the page is left.
  - **What it does not own:** what a value means. Values are plain strings, and each owner checks what it reads (the preferences, the landing), since anything may have written them. The `storage` event is the window's, heard by the preferences, and by the held intent's `onRecoveryDoneElsewhere` for the reset mark, so the sign-in over the page still waiting on its link learns of a reset in another tab (2026-11-24, #157).
  - **The rule:** nothing else reaches `localStorage` or `sessionStorage`, held by lint. The exceptions are the pre-paint script in `index.html`, which runs before the bundle and reads the same keys ([localisation › Mechanism](localisation.md#mechanism)), and the tests, which stand in for the browser's storage. `sessionStorage` joins the layer with its first use.
  - **Not storage:** the session hint is a cookie the server sets, and stays the session's (above).

## 5. Errors

One normaliser, `toAppError` in `shared/errors`, turns any failure (Axios, network, timeout, unknown) into `AppError { type, status, code?, errors?, requestId?, retryAfterSeconds? }`. Screens pick catalogue text from `code ?? type`; no raw error ever reaches a component. `AppError` decides a failure's type and never words it: it carries no user-facing message.

- **The type:** the server's envelope type when it is one the contract defines ([api-contract §3](../api/api-contract.md#3-error-types)), else inferred from the status. With no answer, the client's own types: `network`, `timeout`, `canceled`, and `unknown` for anything else. Every type has a line in both catalogues.
- **The domain code** is kept only when the client knows it, so `code ?? type` always has a line.
- **`requestId`** is the server's request id ([api-contract §1](../api/api-contract.md#1-conventions)), from the envelope, else from the `X-Request-Id` header (a proxy's answer has no body), so it is present whenever the server answered. Every refusal read through `shared/forms` (`useRefusalView`, §3 › Forms) shows it when it has no domain code: a form's failure, and a section's or Google's failure area. So a user's report can be matched to the log. The route's status states do not show it.
- **`retryAfterSeconds`** comes from `Retry-After`, in its delta-seconds form only.

## 6. Map

`shared/map` wraps React Leaflet and OpenStreetMap tiles (loaded lazily). **What a mark means belongs to the feature that draws it (the `directory`'s pins); `shared/map` draws the marks its caller names by shape and tone** (2026-10-21, #105).

- **Built:** `PointPicker`, a generic map to place one point on, with the coordinates' text helpers (`parseCoordinates`, `formatCoordinates`). It opens on the box it is given, with no pin until it holds a point. A click places the pin, a drag moves it, and each hands the point back. The pin is named by its coordinates and drawn from the tokens, never Leaflet's default image.
- **Built:** `MarkerMap`, a generic map of many places. Each mark is a button named by its caller's label, pressed when selected, chosen by a click, Enter or Space, and drawn by shape and tone (`MapMark`), so a state is never told by colour alone; its name shows beside it on hover and always beside the selected one, for the eye: hidden from assistive technology, with no description on the mark, since the mark's name says it (2026-11-18, #150). It also draws the visitor's point, a picture named by its label; brings a point into view, above the centre when a bottom sheet covers the map's foot; hands back the box in view after each move when asked; and draws its caller's overlay over the map, where `MapMarkSample` draws a legend's marks, and what its caller draws under it, with the same controls. To pick a point it shows a crosshair at the centre, takes the marks out of the tab order, and places the point with a tap or its caller's button; the arrow keys pan the map, and the keys' line describes it.
- **Built:** `PlaceMap`, one place on a map: centred on its point, the layer's pin on it, a picture named by its caller's label, never a button and never dragged (PU-026); the zoom and the attribution as the others', no keyboard panning and no wheel zoom, so the page scrolls past it (2026-10-22, #107).
- **Loaded lazily:** Leaflet, React Leaflet and the map's stylesheet (`leaflet.css`, the design system's, [foundation §3](design-system/foundation.md#3-architecture)) arrive only when a map renders. The build puts the libraries in a chunk of their own (`leaflet`), and `check:build` holds it and the stylesheet out of the site's first download (§3).
- **Left to right in both languages:** the map's box is `dir="ltr"`, with the zoom at the start and the attribution, "© OpenStreetMap contributors", always visible at the end. The words are the catalogue's, and "OpenStreetMap" stays untranslated.
- **When it cannot load:** if any tile of one of Leaflet's loads fails, whatever loaded before it, or the map's code cannot be fetched, a line under it says so in its caller's words (the picker's: to enter the coordinates instead); a load in which every tile loads clears it, and a map rebuilt for another language starts afresh. A form offers the coordinates beside the map. A content-security policy must let the tiles load ([finding 46](../architecture/findings/46-the-deployments-headers-must-let-the-maps-tiles-load.md)).
- **The map of many places is an application** (`role="application"`, named by its caller), so a screen reader hands it the arrow keys, which pan it, at every time and not only while a point is picked. Its cost: inside it a screen reader's browse mode is off, so the marks are reached by Tab as the buttons they are, and the attribution's link is not read by browsing (2026-10-22, #107).
- **Only `shared/map` imports Leaflet** (`leaflet`, `react-leaflet`, `@react-leaflet/*`), held by lint as Axios is held to `shared/api`.

## 7. Server state

TanStack Query holds the server state ([ADR 0004](../architecture/decisions/0004-frontend-data-and-state.md)). The transport, `shared/api`, is built: one Axios client at `/api/v1`, relative in every environment ([ADR 0014](../architecture/decisions/0014-deployment.md)), with a 15 s timeout a request may override, the token through a getter the composition root hands in (every attempt sends its current token), and single-flight refresh on 401 through a function it hands in. Bootstrap hands it the session's (§4): the getter reads `getSession().accessToken`, and the refresh is `refreshSession`. The QueryClient and its defaults are built: the app makes one, at bootstrap, outside React. The rules on keys, invalidation and polling apply from the first feature that fetches.

- **Calls go through `api`** (`@shared/api`), whose helpers unwrap the envelope ([api-contract §2](../api/api-contract.md#2-response-envelope)), so no capability writes `unwrap` or sees the envelope:
  - `api.get<T>`, `api.post<T>`, `put`, `patch` and `delete` resolve to the envelope's `data`; a 204 resolves with nothing;
  - `api.getPage<T>` resolves to `{ data, meta }`, for a paginated list or an endpoint's own `meta`, such as the front desk's warnings. An answer with no `meta` breaks the contract, so it rejects as `unknown`;
  - a failure rejects with the `AppError` (§5);
  - `apiClient` and `unwrap` stay exported for the rare call the helpers do not fit.

- **Query keys start with their scope:**
  - `['space', spaceId, '<capability>', …]` for a space's data;
  - `['me', …]` for the signed-in user's own;
  - `['public', …]` for the public site's;
  - `['admin', '<capability>', …]` for the admin's views of the platform's data, such as the lookups with their hidden rows: never the public's, whose lists leave those out.
- **Invalidation:** each feature invalidates only its own keys. `desk`'s operations span several capabilities, so they invalidate the whole `['space', spaceId]` prefix, without importing the other features. So do `announcements`' writes (a closure changes the state now and an extension the subscriptions) (2026-10-28, #129). So does an admin's write whose screen shows another capability's list: it invalidates the whole `['admin']` scope (the admin's actions on a space, whose list is `space-links`'). An owner's write whose screen shows another capability's view invalidates the whole `['me']` scope (the space editor's saves, whose space switcher is `space-links`'), as does a 404 on the owner's packages, staff, settings and capacity routes, a link ended meanwhile (`useLinkEnded`, `shared/api`'s, beside the one QueryClient: the scope it marks is this section's), and the editor's lookups fields, refused a retired amenity, invalidate the scope their lists sit in (`['admin']` or `['public']`, `lookups`'). A package saved with a shift gone meanwhile invalidates the whole `['space', spaceId]` scope, since the shifts are `spaces`'. `favorites`' save and removal invalidate the whole `['me']` scope, whose favourites list is `directory`'s (2026-10-28, #129). A write whose screen shows the list it changes returns that invalidation from its `onSuccess`, so it stays pending until the list has arrived again: its controls wait for the server's answer, and the next action starts from the server's list (the admin's lookups).
- **Retries live in one place, the transport.** TanStack Query's own `retry` is off, for queries and mutations, so attempts never multiply:
  - a `GET`, so every query, is retried;
  - a mutation is retried only when it carries an idempotency key ([backend conventions §13](../backend/conventions.md#13-idempotency-and-concurrency)). The key is generated once per user action and reused on every retry of it;
  - **One key per intent:** a dialog or sheet opened for one item, or one tap that writes without one, holds one `Idempotency-Key` (`useIntentKey`, sent with `withIdempotencyKey`), kept across the transport's re-sends, a second press, a retry after a lost answer and an edit of the form; a new opening is a new key (2026-10-24, #116);
  - on a 5xx, a network failure or a timeout, twice, after 1 s and then 2 s. A 4xx is the server's answer and is never retried, 429 included; nor is a cancellation.
- **Query defaults** (`createQueryClient` in `shared/api`):
  - refetch on window focus, so the front desk refreshes when its window comes back;
  - data stays fresh for 30 s (`staleTime`), which spares slow connections a request per screen. A query that must refresh on every focus, such as the desk's list, sets `refetchOnWindowFocus: 'always'`;
  - `networkMode: 'always'`: a lost connection fails as a `network` error the screen shows, never a query paused on `navigator.onLine`, which stays true on a network with no internet; and a mutation is never held back to be sent later (see *Offline*);
  - the rest are TanStack Query's own.
- **Polling:**
  - a space's page reads its live status every 60 s while visible, and on returning to it; the lists are never polled (decision 3, 2026-10-22, #108);
  - the front desk's list of who is present every 30 s while visible, never in the background, and on window focus always (built: `occupancy`'s state now, 2026-10-24, #116);
  - the directory's lists are never polled: they are fetched again on returning to the window once stale, and on a new visit (2026-10-21, #101).
- **Optimistic updates** never for money or presence; only for favourites.
- **Offline:** there is no offline queue. A lost connection shows a clear "no connection" state, and the user retries.
- **A file travels through the same client.** A multipart body is sent by `shared/uploads`'s `sendMultipart`, which calls `api.post` with an `AxiosRequestConfig` carrying `onUploadProgress`, so the envelope and the `AppError` are the same as for every other call and Axios stays inside `shared/api`. The progress event is read by the caller; an event with no `total` says nothing of a percentage. The upload sets its own 120-second `timeout`, because the client's 15 seconds cover the whole request, upload included, and takes an `AbortSignal` that stops one in flight. **A POST without an idempotency key is never re-sent** (above), so an upload is retried only by the user, and only where a re-send of the same bytes could work — `canRetryUpload` in the same module.
