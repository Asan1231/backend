const handlers = require('./handlers');
const { RESOURCE } = require('./config');

const routes = [
  { pattern: '/', methods: { GET: handlers.getInfo } },
  {
    pattern: RESOURCE.basePath,
    methods: { GET: handlers.listRecords, POST: handlers.createRecord },
  },
  {
    pattern: `${RESOURCE.basePath}/:id`,
    methods: {
      GET: handlers.getRecord,
      PUT: handlers.replaceRecord,
      PATCH: handlers.patchRecord,
      DELETE: handlers.deleteRecord,
    },
  },
];

function safeDecode(segment) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function splitPath(pathname) {
  return pathname.split('/').filter(Boolean);
}

// Compares a pattern like "/api/tasks/:id" with a real path segment by segment.
// Returns the collected params ({ id: "..." }) or null if the path does not match.
function matchPattern(pattern, pathname) {
  const patternParts = splitPath(pattern);
  const pathParts = splitPath(pathname);
  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(':')) {
      params[patternParts[i].slice(1)] = safeDecode(pathParts[i]);
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

// Result kinds: "found" (handler to call), "method-not-allowed" (path exists,
// method does not) or "not-found" (no route has this path).
function resolve(method, pathname) {
  for (const route of routes) {
    const params = matchPattern(route.pattern, pathname);
    if (!params) {
      continue;
    }
    const handler = route.methods[method];
    if (!handler) {
      return { kind: 'method-not-allowed', allowed: Object.keys(route.methods) };
    }
    return { kind: 'found', handler, params };
  }
  return { kind: 'not-found' };
}

module.exports = { resolve };
