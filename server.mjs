import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { basicAuth } from './basic-auth.mjs';
import { strataApi } from './strata-api.mjs';
import { createRateLimit } from './rateLimit.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(root, 'dist');
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

async function readEnvFile(filename) {
  try {
    const content = await readFile(path.join(root, filename), 'utf8');
    const values = {};
    for (const line of content.split(/\r?\n/)) {
      const match = /^\s*(?:export\s+)?(NEXO_[A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
      if (!match) continue;
      let value = match[2];
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      } else {
        value = value.replace(/\s+#.*$/, '').trim();
      }
      values[match[1]] = value;
    }
    return values;
  } catch (error) {
    if (error.code === 'ENOENT') return {};
    throw error;
  }
}

// File values provide local convenience; real environment variables take precedence.
const env = {
  ...await readEnvFile('.env'),
  ...await readEnvFile('.env.local'),
  ...process.env,
};
const port = Number(process.env.PORT ?? 5173);
const host = process.env.HOST ?? '127.0.0.1';
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT debe ser un número válido.');

try {
  await stat(path.join(distDir, 'index.html'));
} catch {
  throw new Error('No existe dist/index.html. Ejecuta npm run build antes de npm start.');
}

const rateLimitMax = Number(env.NEXO_RATE_LIMIT_MAX ?? 30);
const rateLimitWindowMs = Number(env.NEXO_RATE_LIMIT_WINDOW_MS ?? 900_000);
if (!Number.isInteger(rateLimitMax) || rateLimitMax < 0 || !Number.isInteger(rateLimitWindowMs) || rateLimitWindowMs < 1) {
  throw new Error('NEXO_RATE_LIMIT_MAX debe ser ≥ 0 y NEXO_RATE_LIMIT_WINDOW_MS debe ser positivo.');
}

// Reuse the Vite middleware plugins without requiring Vite in production.
const middlewares = [];
const register = (plugin) => plugin.configureServer({ middlewares: { use(fn) { middlewares.push(fn); } } });
register(basicAuth(env));
if (rateLimitMax > 0) middlewares.push(createRateLimit({ max: rateLimitMax, windowMs: rateLimitWindowMs }));
register(strataApi(env));

function securityHeaders() {
  return {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
  };
}

async function serveStatic(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { ...securityHeaders(), Allow: 'GET, HEAD' });
    res.end('Método no permitido.');
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
  } catch {
    res.writeHead(400, securityHeaders());
    res.end('Ruta inválida.');
    return;
  }
  if (pathname.startsWith('/api/')) {
    res.writeHead(404, securityHeaders());
    res.end('Ruta no encontrada.');
    return;
  }

  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const resolved = path.resolve(distDir, relative);
  if (resolved !== distDir && !resolved.startsWith(`${distDir}${path.sep}`)) {
    res.writeHead(403, securityHeaders());
    res.end('Acceso no permitido.');
    return;
  }

  let filePath = resolved;
  try {
    const info = await stat(filePath);
    if (info.isDirectory()) filePath = path.join(filePath, 'index.html');
  } catch {
    if (path.extname(relative)) {
      res.writeHead(404, securityHeaders());
      res.end('Archivo no encontrado.');
      return;
    }
    filePath = path.join(distDir, 'index.html');
  }

  try {
    const data = await readFile(filePath);
    const extension = path.extname(filePath);
    const isAsset = filePath.includes(`${path.sep}assets${path.sep}`);
    res.writeHead(200, {
      ...securityHeaders(),
      'Content-Type': contentTypes[extension] ?? 'application/octet-stream',
      'Cache-Control': isAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch {
    res.writeHead(404, securityHeaders());
    res.end('Archivo no encontrado.');
  }
}

const server = http.createServer((req, res) => {
  let index = 0;
  const next = async () => {
    if (res.writableEnded) return;
    const middleware = middlewares[index++];
    if (!middleware) return serveStatic(req, res);
    return middleware(req, res, next);
  };
  next().catch((error) => {
    console.error('Error en el servidor:', error);
    if (!res.headersSent) res.writeHead(500, { ...securityHeaders(), 'Content-Type': 'text/plain; charset=utf-8' });
    if (!res.writableEnded) res.end('Error interno del servidor.');
  });
});

server.listen(port, host, () => {
  console.log(`Nexo disponible en http://${host}:${port}`);
});

export { server };
