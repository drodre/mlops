import { createHash, timingSafeEqual } from 'node:crypto';

function parseBasicCredentials(header) {
  if (typeof header !== 'string') return null;
  const match = /^Basic\s+(\S+)$/i.exec(header.trim());
  if (!match) return null;

  const decoded = Buffer.from(match[1], 'base64').toString('utf8');
  const separator = decoded.indexOf(':');
  if (separator === -1) return null;

  return {
    username: decoded.slice(0, separator),
    password: decoded.slice(separator + 1),
  };
}

function secureEqual(actual, expected) {
  // Hashing gives both values the same length, as required by timingSafeEqual.
  const actualHash = createHash('sha256').update(actual, 'utf8').digest();
  const expectedHash = createHash('sha256').update(expected, 'utf8').digest();
  return timingSafeEqual(actualHash, expectedHash);
}

function isAuthorized(req, username, password) {
  const credentials = parseBasicCredentials(req.headers.authorization);
  if (!credentials) return false;

  const validUsername = secureEqual(credentials.username, username);
  const validPassword = secureEqual(credentials.password, password);
  return validUsername && validPassword;
}

const authenticationRequired = (res) => {
  res.writeHead(401, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'WWW-Authenticate': 'Basic realm="Nexo", charset="UTF-8"',
  });
  res.end('Autenticación requerida.');
};

export function basicAuth(env) {
  const username = env.NEXO_AUTH_USERNAME ?? '';
  const password = env.NEXO_AUTH_PASSWORD ?? '';

  if (Boolean(username) !== Boolean(password)) {
    throw new Error('Define NEXO_AUTH_USERNAME y NEXO_AUTH_PASSWORD juntos, o déjalas vacías para desactivar la autenticación.');
  }

  const enabled = Boolean(username && password);
  const mount = (server) => {
    if (!enabled) return;
    server.middlewares.use((req, res, next) => {
      if (isAuthorized(req, username, password)) return next();
      authenticationRequired(res);
    });
  };

  return {
    name: 'nexo-basic-auth',
    configureServer: mount,
    configurePreviewServer: mount,
  };
}
