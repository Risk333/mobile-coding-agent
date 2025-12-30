const WebSocket = require('ws');

const PORT = process.env.PORT || 8080;

const wss = new WebSocket.Server({
  port: PORT,
  host: '0.0.0.0',
  perMessageDeflate: false,
  handleProtocols: () => true,
});

console.log(`Relay Server started on port ${PORT}`);

// Map path -> Set of sockets
const channels = new Map();

wss.on('connection', function connection(ws, req) {
  // Use the URL path as the channel/session ID (e.g., /session-abc-123)
  const path = req.url.replace(/^\/+/, '/');
  console.log(`New connection on path: ${path}`);

  if (!channels.has(path)) {
    channels.set(path, new Set());
  }
  const clients = channels.get(path);
  clients.add(ws);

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
    console.log(`Connection closed on path: ${path}`);
    clients.delete(ws);
    if (clients.size === 0) {
      channels.delete(path);
    }
  });

  ws.on('error', (err) => {
    console.error(`Socket error on path ${path}:`, err);
  });

  ws.on('ping', (data) => {
    console.log(`Received PING from client on ${path}`);
  });
});

wss.on('error', (error) => {
  console.error('WebSocket Server Error:', error);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
