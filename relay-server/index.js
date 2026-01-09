const WebSocket = require('ws');

const PORT = process.env.PORT || 8080;

const wss = new WebSocket.Server({
  port: PORT,
  host: '0.0.0.0',
  perMessageDeflate: false,
});

console.log(`Relay Server started on port ${PORT}`);

// Map: sessionPath -> Set<WebSocket>
const channels = new Map();

// ---- SAFETY LIMITS ----
const MAX_CLIENTS_PER_CHANNEL = 2; // laptop + mobile
const MAX_PATH_LENGTH = 128;

// ---- HEARTBEAT ----
// Required to detect dead connections on mobile / cloud networks
const HEARTBEAT_INTERVAL = 30_000;

wss.on('connection', function connection(ws, req) {
  let path;
  try {
    const url = new URL(req.url, 'http://localhost');
    path = url.pathname;
  } catch {
    ws.close(1008, 'Invalid URL');
    return;
  }

  if (!path || path.length > MAX_PATH_LENGTH) {
    ws.close(1008, 'Invalid session path');
    return;
  }

  console.log(`New connection on path: ${path}`);

  if (!channels.has(path)) {
    channels.set(path, new Set());
  }

  const clients = channels.get(path);

  // ---- ENFORCE 2-CLIENT MODEL ----
  if (clients.size >= MAX_CLIENTS_PER_CHANNEL) {
    ws.close(1008, 'Channel full');
    return;
  }

  // ---- TRACK LIVENESS ----
  ws.isAlive = true;
  clients.add(ws);

  ws.on('pong', () => {
    ws.isAlive = true;
  });

  ws.on('message', function incoming(message, isBinary) {
    // Broadcast to everyone else in this channel
    // 'message' is a Buffer if isBinary is true, otherwise string/Buffer depending on config.
    // We just forward it blindly.

    // console.log(`Received message on ${path}, broadcasting to ${clients.size - 1} clients`);

    for (const client of clients) {
      if (client !== ws && client.readyState === WebSocket.OPEN) {
        client.send(message, { binary: isBinary });
      }
    }
  });

  ws.on('close', function () {
    clients.delete(ws);
    if (clients.size === 0) {
      channels.delete(path);
    }
    console.log(`Connection closed on path: ${path}`);
  });

  ws.on('error', (err) => {
    console.error(`Socket error on path ${path}:`, err.message);
  });
});

// ---- GLOBAL HEARTBEAT LOOP ----
// Ensures relay never leaks dead sockets
const heartbeatInterval = setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) {
      ws.terminate(); // hard close dead connection
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, HEARTBEAT_INTERVAL);

wss.on('close', () => {
  clearInterval(heartbeatInterval);
});

// ---- GRACEFUL SHUTDOWN (PM2 / reboot safe) ----
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down relay...');
  wss.close(() => process.exit(0));
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});
