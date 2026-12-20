const http = require('http');
const { PORT } = require('./config');
const { resolve } = require('./router');
const { HttpError, sendError } = require('./utils');

function logRequest(req, res) {
  const startedAt = Date.now();
  const timestamp = new Date(startedAt).toISOString();
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    console.log(`[${timestamp}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
  });
}

async function handleRequest(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const route = resolve(req.method, url.pathname);

  if (route.kind === 'not-found') {
    throw new HttpError(404, `Route ${url.pathname} not found`);
  }
  if (route.kind === 'method-not-allowed') {
    const allow = route.allowed.join(', ');
    sendError(res, 405, `Method ${req.method} not allowed. Allowed: ${allow}`, undefined, {
      Allow: allow,
    });
    return;
  }

  await route.handler(req, res, { params: route.params, query: url.searchParams });
}

function handleError(err, res) {
  if (err instanceof HttpError) {
    sendError(res, err.status, err.message, err.details);
    return;
  }

  console.error('Unexpected error:', err);
  if (res.headersSent) {
    res.destroy();
    return;
  }
  sendError(res, 500, 'Internal server error');
}

const server = http.createServer(async (req, res) => {
  logRequest(req, res);
  try {
    await handleRequest(req, res);
  } catch (err) {
    handleError(err, res);
  }
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});
