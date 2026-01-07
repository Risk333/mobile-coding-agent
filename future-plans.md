# Product Roadmap: Local AI Coding Agent (V2)

## 1. Vision and Scope
Version 1 established the core capability: a secure, remote control interface for local AI coding. Version 2 focuses on **scalability, developer workflow integration, and multiplexing**. The goal is to transition from a single-task utility to a robust, "always-on" development companion that manages multiple projects and environments simultaneously.

## 2. Component Naming Convention
To professionalize the codebase, the following module names are proposed:
*   **Host Agent** (formerly `laptop-agent`): The Python background service running on the developer's machine.
*   **Signal Relay** (formerly `relay-server`): The websocket infrastructure facilitating communication.
*   **Mobile Controller** (formerly `mobile-agent` app): The React Native client application.

## 3. Architecture & Networking Enhancements

### 3.1. Connection Multiplexing
**Current State:** One WebSocket connection represents one active project.
**V2 Objective:** A single WebSocket connection handles multiple projects simultaneously.

*   **Session Management:** The Host Agent will maintain a registry of active projects in memory.
*   **Protocol Update:** The JSON protocol will include a `target_project_id` field in every packet. The Host Agent will act as a router, dispatching commands to the correct `Coder` instance (Aider session) based on this ID.
*   **Benefit:** Users can switch between "Project A" and "Project B" on their phone instantly without the Host Agent needing to disconnect or re-handshake.

### 3.2. Relay Authentication
**Current State:** The Relay is a "blind" pipe; security relies on client-side decryption.
**V2 Objective:** Prevent unauthorized usage and resource exhaustion on the public relay.

*   **Implementation:** Introduce a lightweight JWT (JSON Web Token) authentication layer.
*   **Flow:** The Mobile Controller authenticates via a unique User Profile ID. The Relay validates the token before allowing WebSocket upgrades. Only authenticated users can reserve channels.

## 4. Host Agent (Backend) Improvements

### 4.1. Configuration Hierarchy
Implement a tiered configuration system similar to Git (`system` vs. `local`).

*   **System Config (`~/.mobile-agent/config.yaml`):** Stores global settings, default LLM provider preferences, and global API keys.
*   **Project Config (`./.mobile-agent/config.yaml`):** Created via the `mobile-agent add .` command. Stores project-specific overrides (e.g., "Use Claude 3.5 for this project, but GPT-4 for others").

### 4.2. Intelligent Credential Management
Simplify the management of sensitive keys (`OPENAI_API_KEY`, etc.).

*   **Global .env:** The Host Agent will look for a master credential file in the user's home directory.
*   **Contextual loading:** When initializing a project, the agent checks for a local `.env`. If missing, it prompts the user to inherit keys from the global store or input new ones.
*   **Scope Promotion:** When a user inputs a key for a specific project, they will be prompted to "Promote to Global," making the key available for future projects automatically.

### 4.3. Git Integration & Safety
Move away from direct commits to the main branch to ensure code safety.

*   **Sandboxed Branching:** When a task begins, Aider will automatically create a temporary branch (e.g., `ai/task-timestamp`).
*   **Merge Request Workflow:** Upon task completion, the Mobile Controller will present a "Merge Request" interface, allowing the user to merge the AI branch into the working branch or discard it.
*   **Branch Switching:** The Mobile Controller will list available Git branches and allow the user to switch the Host Agent's active branch remotely.

### 4.4. Aider State Persistence
Ensure conversation continuity across sessions.

*   **Chat History:** Explicitly utilize Aider's chat history flags to save session context to `.mobile-agent/history.md`.
*   **Context Restoration:** When a user re-opens a project on mobile, the Host Agent reloads the previous chat history, allowing for follow-up questions on previous tasks.
*   **Advanced Modes:** Expose Aider's "Architect" and "Ask" modes via the API, allowing the user to select the agent's operating mode from the mobile UI.

## 5. Mobile Controller (Frontend) Experience

### 5.1. Unified Profile & Synchronization
*   **User Identity:** Implement a simple user profile system. A unique User ID links multiple Host Agents (e.g., "Work Laptop", "Personal Desktop") to a single mobile account.
*   **Cloud Sync (Optional):** Encrypted synchronization of project metadata (Project Names, Relay URLs) so the user does not need to re-scan QR codes when switching phones. *Note: Secret keys remain on-device only.*

### 5.2. Background Operations & Notifications
*   **Headless Operation:** Enable the backend to push status updates even when the app is backgrounded.
*   **Push Notifications:** Integrate with FCM (Firebase Cloud Messaging) or APNs (Apple Push Notification service).
    *   *Trigger:* "Task Completed", "Error Encountered", or "Input Required".
    *   *Action:* Tapping the notification deep-links directly into the relevant project chat.

### 5.3. Visual Polish
*   **Dynamic Icons:** Generate or allow selection of deterministic icons/avatars for projects based on the project name or language (e.g., Python icon for Python projects) for easier navigation in the sidebar.

## 6. Distribution Strategy

### 6.1. Host Agent
*   **Packaging:** Package the Python application using `setuptools` or `poetry`.
*   **Distribution:** Publish to PyPI (optional) or host Wheel (`.whl`) files on GitHub Releases.
*   **Installation:** `pip install mobile-agent` (globally).

### 6.2. Signal Relay
*   **Infrastructure:** Dockerize the Node.js application.
*   **Deployment:** Provide a `docker-compose.yml` for users who wish to self-host, alongside the official managed instance on DigitalOcean/Hetzner.

### 6.3. Mobile Controller
*   **App Stores:** Prepare standard build pipelines (Fastlane) for Google Play Store and Apple App Store submission.
*   **Compliance:** Ensure the app handles user data (API keys) securely to pass App Store review guidelines (keys must be stored in secure enclave/Keychain).

## 7. Implementation Priorities

1.  **Phase 2.1:** Implement the **Multiplexing Protocol** in the Host Agent and Relay. This is the foundation for all multi-project features.
2.  **Phase 2.2:** Build the **Configuration & Credential Manager** in the Host Agent.
3.  **Phase 2.3:** Implement the **Git Branching Strategy**.
4.  **Phase 2.4:** Develop **Push Notifications** and Background Services.
5.  **Phase 2.5:** Packaging and Distribution pipeline setup.