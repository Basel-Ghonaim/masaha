import { randomUUID } from 'node:crypto';

import type { Request } from 'express';
import {
  destination as pinoDestination,
  pino,
  type DestinationStream,
  type Level,
  type Logger,
} from 'pino';
import { pinoHttp } from 'pino-http';

// What a log line never holds (docs/backend/security.md › HTTP hardening): the headers that carry
// a session, the one that carries the device's location (› Location), and any field named like a
// password or a token, at the depths the API logs them. A request's own line holds no request header
// at all (requestLogger); the paths stay for any other line. Request bodies are never logged.
const SECRET_FIELDS = [
  'password',
  'currentPassword',
  'newPassword',
  'temporaryPassword',
  'token',
  'accessToken',
  'refreshToken',
  'idToken',
];

const REDACTED_PATHS = [
  'req.headers.cookie',
  'req.headers.authorization',
  'req.headers["masaha-near"]',
  'res.headers["set-cookie"]',
  ...SECRET_FIELDS.flatMap((field) => [field, `*.${field}`, `*.*.${field}`]),
];

/**
 * The API's logger, with the redaction every line goes through. By default it writes to stdout
 * synchronously: the request's line is written as its response finishes, and online a function may
 * be frozen right after, so a buffered line could be lost (conventions §10, §12).
 */
export function createLogger(level: Level | 'silent', destination?: DestinationStream): Logger {
  const options = { level, redact: { paths: REDACTED_PATHS } };
  return pino(options, destination ?? pinoDestination({ dest: 1, sync: true }));
}

/**
 * The request logger (docs/backend/conventions.md §10). Every request gets a UUID generated here,
 * never taken from the client: it is in the request's log lines, the `X-Request-Id` header and the
 * error envelope. A 4xx is logged at `warn`, a 5xx at `error`.
 */
export function requestLogger(logger: Logger) {
  return pinoHttp({
    logger,
    genReqId: (_req, res) => {
      const id = randomUUID();
      res.setHeader('X-Request-Id', id);
      return id;
    },
    // A request's lines name the request and nothing of the person sending it: no header (online the
    // platform adds a signed token, the visitor's address and their place) and no address
    // (docs/backend/security.md › HTTP hardening). The url holds the path and the query.
    serializers: {
      req: ({ id, method, url }: { id: unknown; method: string; url: string }) => ({
        id,
        method,
        url,
      }),
    },
    // The signed-in user and their role, once requireAuth has read them, and the space, once the
    // links loader has put it on the request (conventions §10).
    customProps: (req) => {
      const { auth, space } = req as Request;
      return {
        ...(auth && { userId: auth.userId, role: auth.role }),
        ...(space && { spaceId: space.id }),
      };
    },
    customLogLevel: (_req, res, error) => {
      if (error || res.statusCode >= 500) return 'error';
      if (res.statusCode >= 400) return 'warn';
      return 'info';
    },
  });
}
