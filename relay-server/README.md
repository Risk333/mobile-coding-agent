# Relay Server

A minimal, high-throughput WebSocket broadcaster. The relay server acts as the rendezvous point for the Laptop Agent and Mobile App.

## Operational Logic

The server is designed to be a "Zero Knowledge" component. It forwards traffic without inspection.

### Blind Broadcasting
1.  **Connection**: Clients connect to `ws://server:8080/SESSION_ID`.
2.  **Room Assignment**: The server uses the URL path (Session ID) to group sockets.
3.  **Forwarding**: When a message is received from one client, it is immediately broadcast to all other connected clients in the same session.
4.  **Payload Handling**: Messages are treated as opaque binary blobs. The server does not attempt to parse or decrypt the content, ensuring privacy even if the server infrastructure is compromised.

## Deployment

### Local Development
To run the server locally:

```bash
npm install
npm start
```
The server listens on port 8080 by default.

### Cloud Deployment
The server is stateless (except for active socket connections) and can be deployed to any Node.js environment.

**Environment Variables**:
*   `PORT`: The port on which the WebSocket server should listen.

### Scaling Considerations
For deployments requiring multiple server instances (e.g., Kubernetes), a Redis Pub/Sub adapter would be required to synchronize broadcasts across nodes. The current implementation supports a single-node deployment.
