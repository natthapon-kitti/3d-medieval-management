import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';

const page = await readFile(new URL('./index.html', import.meta.url));
const port = Number(process.env.PORT || 3000);
const address = process.env.HOST || '0.0.0.0';
const clients = new Map();
const actions = new Set(['build', 'worker', 'upgrade', 'garden', 'patrol', 'survey', 'keepRuling']);
let host;
let snapshot;

function send(stream, event, data) {
  stream.write('event: ' + event + '\ndata: ' + JSON.stringify(data) + '\n\n');
}

function sendSession(id, stream) {
  send(stream, 'session', { id, host: id === host, snapshot, players: clients.size });
}

function updatePlayerCount() {
  for (const stream of clients.values()) send(stream, 'players', clients.size);
}

function leave(id) {
  clients.delete(id);
  if (id === host) {
    host = clients.keys().next().value;
    if (host) sendSession(host, clients.get(host));
  }
  updatePlayerCount();
}

async function readMessage(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 64 * 1024) throw new Error('Message too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

const server = createServer(async (request, response) => {
  const { method, url, headers } = request;
  const finish = status => response.writeHead(status).end();

  if (method === 'GET' && url === '/') {
    return response.writeHead(302, { Location: '/play' }).end();
  }

  if (method === 'GET' && url === '/play') {
    return response.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    }).end(page);
  }

  if (method === 'GET' && url === '/api/events') {
    const id = randomUUID();
    response.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-store',
    });
    response.on('close', () => leave(id));
    clients.set(id, response);
    host ??= id;
    sendSession(id, response);
    updatePlayerCount();
    return;
  }

  if (method !== 'POST' || (url !== '/api/action' && url !== '/api/state')) {
    return finish(404);
  }

  if (headers.origin !== 'http://' + headers.host) return finish(403);
  const id = headers['x-alderhold-player'];
  if (!clients.has(id)) return finish(403);

  let message;
  try {
    message = await readMessage(request);
  } catch {
    if (!response.destroyed) finish(400);
    return;
  }
  if (!message || typeof message !== 'object') return finish(400);
  if (!clients.has(id)) return finish(403);

  if (url === '/api/action') {
    const { action, args } = message;
    if (!actions.has(action) || !Array.isArray(args) || args.length > 3 || !args.every(Number.isInteger)) {
      return finish(400);
    }
    if (!host || !snapshot) return finish(409);
    send(clients.get(host), 'action', { action, args });
    return finish(204);
  }

  if (id !== host) return finish(403);
  if (!Number.isSafeInteger(message.revision) ||
      ![0, 1, 2, 4].includes(message.speed) ||
      ![1, 2, 4].includes(message.previousSpeed) ||
      !message.state || !Array.isArray(message.state.land)) return finish(400);
  if (message.revision <= (snapshot?.revision ?? 0)) return finish(204);
  snapshot = message;
  for (const [clientId, stream] of clients) {
    if (clientId !== host) send(stream, 'state', snapshot);
  }
  finish(204);
});

const heartbeat = setInterval(() => {
  for (const stream of clients.values()) stream.write(': heartbeat\n\n');
}, 15000);
heartbeat.unref();

server.listen(port, address, () => {
  const activePort = server.address().port;
  const localAddress = address === '0.0.0.0' ? 'localhost' : address;
  console.log('Play at http://' + localAddress + ':' + activePort);
  if (address === '0.0.0.0') {
    for (const interfaces of Object.values(networkInterfaces())) {
      for (const entry of interfaces) {
        if (entry.family === 'IPv4' && !entry.internal) {
          console.log('LAN link: http://' + entry.address + ':' + activePort);
        }
      }
    }
  }
});
