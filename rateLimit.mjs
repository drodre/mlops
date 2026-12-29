export function createRateLimit({ max = 30, windowMs = 900_000, now = () => Date.now() } = {}) {
  const requests = new Map();

  return (req, res, next) => {
    const path = req.url?.split('?')[0] ?? '';
    if (!path.startsWith('/api/strata/') || path === '/api/strata/status') return next();

    const currentTime = now();
    const key = req.socket?.remoteAddress ?? 'unknown';
    let entry = requests.get(key);
    if (!entry || entry.resetAt <= currentTime) {
      entry = { count: 0, resetAt: currentTime + windowMs };
      requests.set(key, entry);
    }
    entry.count += 1;

    if (entry.count > max) {
      const retryAfter = Math.max(1, Math.ceil((entry.resetAt - currentTime) / 1000));
      res.writeHead(429, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'Retry-After': String(retryAfter),
      });
      res.end(JSON.stringify({ error: 'Demasiadas peticiones a la API. Inténtalo de nuevo más tarde.' }));
      return;
    }

    // Avoid retaining an unbounded number of expired clients.
    if (requests.size > 1000) {
      for (const [client, value] of requests) if (value.resetAt <= currentTime) requests.delete(client);
    }
    return next();
  };
}
