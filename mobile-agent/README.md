# Mobile Agent

## TODO & Architecture Notes

### Lifecycle Questions (V1 Architecture)

**1. Multiple Connections**
*   **Question**: If I have 10 projects and 3 are connected, what happens on background/resume?
*   **Answer**: The V1 architecture is designed for **Single Active Connection**. Even if you have 10 saved projects, only the **one** you are currently viewing (stored in `activeProjectId`) is "live".
*   **Behavior**: When the app resumes, **only that one active project** will reconnect. The others remain offline until you switch to them. This saves battery and bandwidth.

**2. Disconnect Timing & Backgrounding**
*   **Timing**: Mobile OSs are aggressive. Android might kill a socket in ~60 seconds; iOS often suspends it immediately.
*   **Strategy**: We **intentionally disconnect immediately** when the app goes to the background. This is cleaner than waiting for a timeout and prevents "zombie" connections.

**3. Infrastructure Links**
*   **Laptop <-> Relay**: This connection is **independent** and persistent. It stays connected 24/7.
*   **Mobile <-> Relay**: Ephemeral. When your mobile disconnects (background or force quit), the Laptop connection remains active. The Laptop simply waits for you to return.

**4. Message Loss & Recovery**
*   **Scenario**: Laptop sends a message while Mobile is backgrounded/disconnected.
*   **Result**: In V1 (Dumb Relay), the message is **lost**.
*   **Solution**: We implement a **"Pull on Connect"** strategy. When the Mobile app reconnects, it immediately asks for a fresh file list and git log ("Sync") to ensure it sees the latest state, missing nothing.
