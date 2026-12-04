# 237. The first request after a quiet hour waits for the function and the database

**Status:** Open · **Date:** 2026-12-03

**Evidence:** after an hour or more with no traffic, the first request to the API answered 500 (2026-12-02 and 2026-12-03): the database, asleep ([finding 213](213-a-cron-every-5-minutes-keeps-neons-free-database-awake-all-month.md)), took longer to wake than the connection's 2 s timeout. Since #166 the connection waits up to 10 s for it ([conventions §12](../../backend/conventions.md#12-environments)), so that visitor now waits instead of failing. How long they wait is not measured. It adds up:

- **the function's own start:** about 1.70 s on a cold instance, measured on the server's side on 2026-12-03 (one measurement): from the edge's receipt of the request to the handler's start, read from the platform's log; a warm instance took 0.02–0.06 s;
- **the database's wake:** more than 2 s, now waited for up to 10 s;
- **the visitor's own connection:** 0.3–4 s, seen from Gaza.

The web gives up on a request after 15 s ([frontend architecture §7](../../frontend/architecture.md#7-server-state)), over all of it. If the total passes it, a read is sent again and meets a warm instance, but a sign-in, a registration or a forgotten password is sent once and shows the visitor an error.

**Resolves when:** cold probes after #166's deployment measure the total wait after a quiet hour, and the owner accepts it or chooses a reduction.
