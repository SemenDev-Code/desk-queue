import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isAssigneeId, isStatus } from '../src/model.ts';
import { openStore } from './store.mjs';

const assetTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
};

function sendJson(response, status, payload) {
  response.writeHead(status, {
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
  });
  response.end(JSON.stringify(payload));
}

async function readUpdate(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    length += chunk.length;
    if (length > 1024) {
      request.resume();
      return null;
    }
    chunks.push(chunk);
  }

  try {
    const values = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!values || Object.keys(values).length !== 2) return null;
    const { status, assigneeId } = values;
    if (!isStatus(status) || (assigneeId !== null && !isAssigneeId(assigneeId))) return null;
    return { status, assigneeId };
  } catch {
    return null;
  }
}

async function serveAsset(response, staticDirectory, fileName, method) {
  const type = assetTypes[extname(fileName)];
  if (!type) return sendJson(response, 404, { error: 'Not found.' });

  try {
    const content = await readFile(join(staticDirectory, fileName));
    response.writeHead(200, {
      'Cache-Control': fileName === 'index.html' ? 'no-store' : 'public, max-age=31536000, immutable',
      'Content-Length': content.length,
      'Content-Type': type,
    });
    response.end(method === 'HEAD' ? undefined : content);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    sendJson(response, 404, { error: 'File not found. Run npm run build to create the demo.' });
  }
}

export function createQueueServer({
  databasePath,
  staticDirectory = fileURLToPath(new URL('../dist/', import.meta.url)),
}) {
  const store = openStore(databasePath);
  const server = createServer(async (request, response) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Content-Security-Policy',
      "default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");

    try {
      const host = `127.0.0.1:${server.address().port}`;
      if (request.headers.host !== host) {
        return sendJson(response, 403, { error: 'Open the app at its local address.' });
      }

      const { pathname } = new URL(request.url, `http://${host}`);
      const method = request.method;
      if (method === 'GET' && pathname === '/api/tickets') {
        return sendJson(response, 200, { tickets: store.list() });
      }

      const ticketId = /^\/api\/tickets\/(DQ-\d{4})$/.exec(pathname)?.[1];
      if (method === 'PATCH' && ticketId) {
        if (request.headers.origin && request.headers.origin !== `http://${host}`) {
          return sendJson(response, 403, { error: 'Use the local queue to edit a case.' });
        }
        if (request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
          return sendJson(response, 415, { error: 'Send updates as JSON.' });
        }
        const values = await readUpdate(request);
        if (!values) return sendJson(response, 400, { error: 'Choose a valid status and assignee.' });
        const ticket = store.update(ticketId, values);
        if (!ticket) return sendJson(response, 404, { error: 'This case could not be found.' });
        return sendJson(response, 200, { ticket });
      }

      if (method === 'GET' || method === 'HEAD') {
        if (pathname === '/') return await serveAsset(response, staticDirectory, 'index.html', method);
        if (/^\/assets\/[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(pathname)) {
          return await serveAsset(response, staticDirectory, pathname.slice(1), method);
        }
      }
      return sendJson(response, 404, { error: 'Not found.' });
    } catch (error) {
      console.error(error);
      if (!response.headersSent) sendJson(response, 500, { error: 'The queue is temporarily unavailable.' });
    }
  });
  server.once('close', () => store.close());
  return server;
}
