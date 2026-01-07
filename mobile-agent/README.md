# Mobile Agent Client

The React Native application that serves as the remote control interface for the system. Built with Expo, it provides a native experience for browsing code and interacting with the AI agent.

## Technical Architecture

### State Management
The application employs a split-store architecture using Zustand to balance data persistence with cache freshness.

*   **`agentStore` (Persisted)**: Manages connection credentials and session keys. It persists the Session ID and Secret Key to allow auto-reconnection without scanning the QR code again.
*   **`uiStore` (Persisted)**: Manages the user interface state, such as the currently active project and expanded folders in the file explorer. This preserves user context across app restarts.
*   **`dataStore` (Ephemeral)**: Acts as a cache for file contents and git history. This store is cleared upon disconnection to ensure data consistency and prevent stale content display.

### Networking
The `AgentClient.ts` service acts as a singleton facade for all network operations.

*   **Connection**: Manages the secure WebSocket handshake.
*   **Routing**: Dispatches incoming messages to the appropriate store. File system responses update the `dataStore`, while log messages are appended to the chat history.
*   **Error Handling**: Catches network and decryption errors, surfacing them via the global toast notification system.

### Navigation
The application uses a custom split-view navigation architecture ("Hub & Spoke") implemented in `app/index.tsx`. This avoids the standard drawer pattern to provide a bespoke, high-density interface optimized for code navigation on mobile devices.

## Development

### Setup

```bash
npm install
```

### Running
To start the development server:

```bash
npx expo start -c
```

Using the `-c` flag is recommended to clear the Metro bundler cache, ensuring changes are reflected correctly.

### Styling
The application uses a consolidated styling system.
*   **Theme**: Dark mode colors are defined in `globals.ts` (Background: `#0d1117`).
*   **Icons**: Uses `lucide-react-native` for consistent iconography.
