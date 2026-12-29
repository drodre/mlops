import { describe, expect, it } from 'vitest';
// @ts-expect-error JavaScript module without declarations
import { createRateLimit } from '../rateLimit.mjs';

function request(path = '/api/strata/generate', ip = '127.0.0.1') {
  return { url: path, socket: { remoteAddress: ip } };
}

function response() {
  const res: any = {
    status: 0,
    headers: {},
    body: '',
    writeHead(status: number, headers: Record<string, string>) { res.status = status; res.headers = headers; },
    end(body: string) { res.body = body; },
  };
  return res;
}

describe('production API rate limit', () => {
  it('allows the configured limit and returns 429 afterwards', () => {
    let now = 0;
    let calls = 0;
    const middleware = createRateLimit({ max: 2, windowMs: 1000, now: () => now });
    const next = () => { calls += 1; };

    middleware(request(), response(), next);
    middleware(request(), response(), next);
    expect(calls).toBe(2);

    const res = response();
    middleware(request(), res, next);
    expect(res.status).toBe(429);
    expect(res.headers['Retry-After']).toBe('1');
    expect(calls).toBe(2);

    now = 1001;
    middleware(request(), response(), next);
    expect(calls).toBe(3);
  });

  it('separates clients and ignores static and status routes', () => {
    let calls = 0;
    const middleware = createRateLimit({ max: 1, windowMs: 1000, now: () => 0 });
    const next = () => { calls += 1; };
    middleware(request('/api/strata/generate', 'one'), response(), next);
    middleware(request('/api/strata/generate', 'two'), response(), next);
    middleware(request('/api/strata/status'), response(), next);
    middleware(request('/'), response(), next);
    expect(calls).toBe(4);
  });
});
