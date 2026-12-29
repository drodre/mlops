import { Readable } from 'node:stream';
import { afterEach, describe, expect, it } from 'vitest';
// @ts-expect-error JavaScript module without declarations
import { strataApi } from '../strata-api.mjs';

const originalFetch = globalThis.fetch;
const env = { NEXO_STRATA_BASE_URL: 'http://strata.test/v1', NEXO_STRATA_MODEL: 'test-model' };
const validBody = {
  topic: 'GPU y memoria',
  format: 'Lección',
  level: 'Intermedio',
  sources: [{ title: 'GPU y memoria', source: 'documento-local', url: 'https://example.com/gpu', excerpt: 'VRAM y rendimiento.' }],
};

afterEach(() => { globalThis.fetch = originalFetch; });

async function callApi(body: unknown, configuration = env) {
  let handler: ((req: any, res: any, next: () => void) => Promise<void>) | undefined;
  const plugin = strataApi(configuration);
  plugin.configureServer({ middlewares: { use(fn: typeof handler) { handler = fn; } } });
  const req = Readable.from([Buffer.from(JSON.stringify(body))]) as any;
  req.url = '/api/strata/generate';
  req.method = 'POST';
  req.headers = { 'content-type': 'application/json', host: 'localhost' };
  const res: any = {
    status: 0,
    body: undefined,
    writeHead(status: number) { res.status = status; },
    end(data: string) { res.body = JSON.parse(data); },
  };
  await handler?.(req, res, () => {});
  return res;
}

function mockModel(content: unknown) {
  globalThis.fetch = async () => new Response(JSON.stringify({
    choices: [{ message: { content: typeof content === 'string' ? content : JSON.stringify(content) } }],
  }), { status: 200, headers: { 'Content-Type': 'application/json' } });
}

describe('Strata generate HTTP endpoint', () => {
  it('returns validated content and known citations', async () => {
    let requestedUrl = '';
    globalThis.fetch = async (input) => {
      requestedUrl = String(input);
      return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify({
        title: 'GPU y memoria', intro: 'Introducción', sections: [{ heading: 'VRAM', body: 'Explicación' }], sourceIndexes: [0],
      }) } }] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    };
    const response = await callApi(validBody);
    expect(response.status).toBe(200);
    expect(requestedUrl).toBe('http://strata.test/v1/chat/completions');
    expect(response.body.sources).toEqual([{ title: 'GPU y memoria', source: 'documento-local', url: 'https://example.com/gpu' }]);
  });

  it('rejects invalid requests without calling the model', async () => {
    let called = false;
    globalThis.fetch = async () => { called = true; return new Response('{}'); };
    const response = await callApi({ ...validBody, sources: [] });
    expect(response.status).toBe(400);
    expect(called).toBe(false);
  });

  it('returns 502 for malformed model JSON', async () => {
    mockModel('not valid JSON');
    const response = await callApi(validBody);
    expect(response.status).toBe(502);
    expect(response.body.error).toContain('JSON');
  });

  it('reports when Strata is not configured', async () => {
    const response = await callApi(validBody, {});
    expect(response.status).toBe(503);
  });
});
