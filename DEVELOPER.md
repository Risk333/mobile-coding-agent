# Developer Guide and Architecture

This document serves as the technical reference for the Mobile-Controlled AI Coding Agent. It details the system topology, security model, and internal protocols.

## System Topology

The system uses a relay-based topology to enable secure, bi-directional communication between a Mobile App (Client) and a Laptop Agent (Host) without requiring port forwarding.

```mermaid
graph TD
    subgraph Laptop_Environment_Trusted
        HA[Main Network Loop]
        HB[Aider Worker Thread]
        HC[FS Module]
        HD[Git Module]

        HA <-->|Queue| HB
        HA -->|Direct Call| HC
        HA -->|Direct Call| HD
    end

    subgraph Relay_Infrastructure_Untrusted
        R[NodeJS Relay Server]
    end

    subgraph Mobile_Environment_Trusted
        MA[React Native App]
        MB[AgentClient Service]
        MC[Zustand Store]

        MA --> MC
        MC --> MB
    end

    HA <-->|WSS Encrypted| R
    MB <-->|WSS Encrypted| R
```

## Security Model

We adhere to a Zero Trust model regarding the Relay Server.

1.  **Encryption**: All payloads are encrypted using NaCl SecretBox (XSalsa20-Poly1305 Symmetric Encryption).
2.  **Key Exchange**: Out-of-band via QR Code which contains the Session ID and a 32-byte Secret Key.
3.  **Transport**: WebSocket (wss:// or ws://). Standard TLS encryption applies on top of the application-layer encryption.

## Communication Protocol

The system uses a custom binary protocol wrapped in JSON.

### Message Structure

On the wire, a message is an encrypted binary blob. When decrypted, it follows this JSON schema:

```typescript
type ProtocolMessage = {
  type: MessageType;    // Discriminator
  req_id?: string;      // UUID for Request-Response correlation
  payload: any;         // Domain-specific data
  time: number;         // Timestamp
}
```

### Traffic Lanes

To ensure UI responsiveness, we route traffic into two distinct lanes:

*   **Fast Lane (Synchronous)**:
    *   **Purpose**: File System and Git operations that must feel instant.
    *   **Handling**: Processed immediately by the Laptop Agent's main AsyncIO loop, bypassing the AI processing queue.
    *   **Types**: `FS_LS`, `FS_READ`, `GIT_LOG`, `GIT_DIFF`.

*   **Slow Lane (Asynchronous)**:
    *   **Purpose**: AI reasoning and code generation.
    *   **Handling**: Queued to the Aider worker thread. The Mobile App displays a typing indicator during processing.
    *   **Types**: `COMMAND` (Input), `REPLY` (Output), `LOG` (Status).

## Developer Setup

If you are contributing to the project, you need to run all components locally.

### 1. Relay Server (Localhost)
In development, we run the relay server locally to facilitate debugging and low-latency testing.

```bash
cd relay-server
npm install
npm start
# Output: Relay Server started on port 8080
```

### 2. Laptop Agent
Run the agent in "editable" mode so changes are reflected immediately.

```bash
cd laptop-agent
# Aider requires Python < 3.12 (e.g., 3.10 or 3.11)
uv venv --python 3.10
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
uv pip install -r requirements.txt
uv pip install -e .
# Create a .env file with OPENAI_API_KEY=...
# Ensure RELAY_URL is set to ws://localhost:8080 (default behavior if not set)
mobile-agent
```

### 3. Mobile App
Run the Expo development server.

```bash
cd mobile-agent
npm install
npx expo start -c
```

## Component Details

### Laptop Agent (`/laptop-agent`)
**Stack**: Python 3.10+, PyNaCl, Aider.

*   **`main.py`**: The entry point.
    *   `main_network_loop()`: Reads from the output queue, encrypts, and sends to the Relay.
    *   `handle_incoming_network_message()`: Decrypts messages and routes them to the appropriate module (FS, Git, or AI).
*   **`agent_io.py`**: Subclasses `aider.io.InputOutput` to intercept stdout/stderr and redirect it to the WebSocket connection.
*   **`fs_module.py`**: Stateless file system operations (list, read).
*   **`git_module.py`**: Wrapper around subprocess calls to `git log` and `git diff`.

### Mobile Agent (`/mobile-agent`)
**Stack**: React Native, Expo, Zustand, Reanimated.

*   **State Management**:
    *   `agentStore`: Manages the connection lifecycle and session keys.
    *   `dataStore`: Ephemeral cache for files and git history.
    *   **`uiStore`**: Persists UI state (navigation history, expanded folders).
*   **Networking**:
    *   `AgentClient.ts`: High-level service that manages data flow.
    *   `RelayClient.ts`: Low-level WebSocket wrapper handling auto-reconnection.

### Relay Server (`/relay-server`)
**Stack**: Node.js, ws.

*   **Logic**: A "Blind Repeater" that forwards encrypted binary blobs between clients sharing the same Session ID. It does not inspect or decrypt payloads.

## Future Direction and Roadmap

We have a comprehensive roadmap for Version 2, including:

*   **Connection Multiplexing**: Handling multiple projects on a single socket.
*   **System-Level Integration**: Installing as a global service.
*   **Renaming Proposal**: Transitioning to "Host Agent", "Signal Relay", and "Mobile Controller".

For the detailed execution plan and V2 specifications, please refer to:
**[Product Roadmap (V2)](./future-plans.md)**
