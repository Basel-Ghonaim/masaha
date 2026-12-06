import { Writable } from 'node:stream';

import { Router } from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '../../app.ts';
import { AppError } from '../errors/index.ts';
import { createLogger } from './requestLogging.ts';

const lines: string[] = [];
const stream = new Writable({
  write(chunk: Buffer, _encoding, done) {
    lines.push(chunk.toString());
    done();
  },
});

const router = Router();
router.get('/missing', () => {
  throw AppError.notFound();
});
router.get('/bug', () => {
  throw new Error('bug');
});

const app = createApp({
  corsOrigin: 'http://localhost:5173',
  logger: createLogger('info', stream),
  checkDatabase: () => Promise.resolve(true),
  apiRouter: router,
});

/** The request log line of the response with this request id. */
function logLineOf(requestId: string): Record<string, unknown> {
  const line = lines
    .map((text) => JSON.parse(text) as { req?: { id?: string }; responseTime?: number })
    .find((entry) => entry.req?.id === requestId && entry.responseTime !== undefined);
  if (!line) throw new Error(`No log line for request ${requestId}`);
  return line;
}

describe('the request log', () => {
  it('carries the request id and never the session headers', async () => {
    const response = await request(app)
      .get('/health')
      .set('Cookie', 'masaha_refresh=secret-refresh')
      .set('Authorization', 'Bearer secret-access');

    const id = String(response.headers['x-request-id']);
    expect(logLineOf(id)).toMatchObject({ level: 30, res: { statusCode: 200 } });
    expect(lines.join('\n')).not.toMatch(/secret-refresh|secret-access/);
  });

  // What the platform adds to a request online, and the browser's own header.
  const PLATFORM_HEADERS = {
    'x-vercel-oidc-token': 'oidc-token-secret',
    'x-vercel-proxy-signature': 'proxy-signature-secret',
    'x-real-ip': '203.0.113.71',
    'x-forwarded-for': '203.0.113.72',
    'x-vercel-ip-city': 'Probe-City',
    'x-vercel-ip-latitude': '31.50173',
    'x-vercel-ip-longitude': '34.46672',
    'user-agent': 'Probe-Agent/9',
  };
  const PLATFORM_VALUES = new RegExp(
    Object.values(PLATFORM_HEADERS).join('|').replace(/\./g, '\\.'),
  );

  /** Every line logged for the request with this id. */
  function linesOf(requestId: string): string[] {
    return lines.filter((text) => text.includes(requestId));
  }

  it('names the request and never its headers or address', async () => {
    const response = await request(app).get('/api/v1/missing?page=2').set(PLATFORM_HEADERS);

    const id = String(response.headers['x-request-id']);
    const line = logLineOf(id) as { req: Record<string, unknown> };
    expect(line.req).toEqual({ id, method: 'GET', url: '/api/v1/missing?page=2' });
    expect(linesOf(id).join('\n')).not.toMatch(PLATFORM_VALUES);
  });

  it("keeps the headers out of a server error's lines too", async () => {
    const response = await request(app).get('/api/v1/bug').set(PLATFORM_HEADERS);

    const id = String(response.headers['x-request-id']);
    expect(logLineOf(id)).toMatchObject({ level: 50, req: { id, url: '/api/v1/bug' } });
    // The handler's "Unhandled error" and the response's own line.
    expect(linesOf(id)).toHaveLength(2);
    for (const text of linesOf(id)) {
      const entry = JSON.parse(text) as { req?: unknown };
      expect(entry.req).toEqual({ id, method: 'GET', url: '/api/v1/bug' });
    }
    expect(linesOf(id).join('\n')).not.toMatch(PLATFORM_VALUES);
  });

  it('logs a 4xx at warn and a 5xx at error', async () => {
    const missing = await request(app).get('/api/v1/missing');
    const bug = await request(app).get('/api/v1/bug');

    expect(logLineOf(String(missing.headers['x-request-id']))).toMatchObject({ level: 40 });
    expect(logLineOf(String(bug.headers['x-request-id']))).toMatchObject({ level: 50 });
  });
});
