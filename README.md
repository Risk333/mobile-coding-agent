# Mobile-Controlled Local AI Coding Agent

**"The Phone is the UI. The Laptop is the Brain."**

This project allows you to code on your local machine using a mobile app, without using Remote Desktop or SSH. It wraps the powerful [Aider](https://github.com/paul-gauthier/aider) AI coding assistant in a custom Python backend that communicates via a secure, blind relay server to your phone.

---

## 🏗 Architecture

The system uses a **Blind Relay** architecture with **End-to-End Encryption (E2EE)**. Your laptop and phone never connect directly, meaning no port forwarding or static IPs are required.

```mermaid
---
config:
  layout: elk
---
flowchart TB
 subgraph MOBILE["Mobile Client
*Trusted*"]
    direction TB
        UI["React Native UI"]
        MC["Client Crypto (libsodium)"]
  end
 subgraph CLOUD["Cloud Relay
*Untrusted*"]
    direction TB
        RELAY["WebSocket Relay
(Stateless, Blind)"]
  end
 subgraph FAST["Fast Lane
Non-Blocking / Async"]
    direction TB
        FS["FS Module
(Read/List)"]
        GIT["Git Graph Module"]
  end
 subgraph SLOW["Slow Lane
Blocking / Threaded"]
    direction TB
        AGENT["Aider Agent Wrapper
(Long Tasks)"]
  end
 subgraph LAPTOP["Laptop Client
*Trusted*"]
    direction TB
        ROUTER["main.py Router
**Stateless Dispatcher**"]
        FAST
        SLOW
  end
    UI --> MC
    ROUTER -- Immediate --> FS & GIT
    ROUTER -- Deferred --> AGENT
    MC -- Encrypted WSS --> RELAY
    RELAY -- Encrypted WSS --> ROUTER
    MOBILE -.-> CLOUD
    CLOUD -.-> LAPTOP
```

### Key Components

1.  **Laptop Agent (`laptop-agent`):** A Python application that runs on your computer. It wraps `aider` as a library, exposes a file system API, and manages the git repository.
2.  **Relay Server (`relay-server`):** A lightweight Node.js WebSocket server. It blindly forwards encrypted packets between the Phone and Laptop based on a Session ID.
3.  **Mobile App (Future):** A React Native application acting as the control plane (Chat, File Explorer, Git Graph).

---

## 🚀 Features (V1 Backend)

### 1. 🧠 Headless Aider Integration
*   Runs `aider` programmatically (not as a subprocess).
*   **Auto-Drive:** Automatically accepts file creation, edits, and adds relevant files to the chat context without nagging the user.
*   **Auto-Commit:** Commits changes automatically to keep the git history clean and safe.

### 2. ⚡ The "Fast Lane" & "Slow Lane"
The backend uses a dual-lane architecture to ensure the UI never freezes:
*   **Slow Lane:** Heavy AI reasoning runs in a background thread.
*   **Fast Lane:** File browsing and Git history requests are handled instantly in the main async thread. You can browse files *while* the AI is thinking.

### 3. 📂 Streaming File System
*   Stateless API to list directories and read files.
*   Secure path validation (prevents directory traversal attacks).
*   Allows the mobile app to lazily load the folder structure.

### 4. 🌳 Git Graph Data
*   Extracts raw topological data (hashes, parents, branches) from `git log`.
*   Sends structured JSON to the mobile app to render "VS Code-style" commit graphs.

### 5. 🛠 CLI Experience
*   Works like a native tool. Open any terminal, type `mobile-agent`, and it starts working on the current directory.
*   Smartly handles non-git directories (offers to run `git init`).

---

## 🛠 Tech Stack

**Laptop Agent:**
*   **Language:** Python 3.10+
*   **Package Manager:** `uv`
*   **Networking:** `websockets` (Async)
*   **Crypto:** `pynacl` (libsodium bindings)
*   **Core Logic:** `aider-chat` (installed in editable mode)

**Relay Server:**
*   **Language:** Node.js
*   **Library:** `ws`

**Mobile App (Planned):**
*   **Framework:** React Native (Expo)
*   **Crypto:** `react-native-sodium`

---

## 📦 Installation & Development Setup

We use `uv` for fast package management. The project structure requires a specific installation order because we modify the `aider` source code locally.

### Directory Structure
```text
/project-root
  ├── aider/           # Cloned source code of Aider
  ├── laptop-agent/    # Our custom backend
  └── relay-server/    # The WebSocket bridge
```

### Step 1: Install Dependencies
Open a terminal in `laptop-agent/`:

```powershell
# 1. Create virtual environment (if using uv)
uv venv

# 2. Activate environment
.venv\Scripts\activate

# 3. Install local Aider in Editable Mode
# This is CRITICAL. It links the ../aider folder to python.
uv pip install -e ../aider

# 4. Install Laptop Agent in Editable Mode
# This registers the 'mobile-agent' command.
uv pip install -e .
```

### Step 2: Start the Relay
Open a terminal in `relay-server/`:
```bash
npm install
node index.js
```

### Step 3: Run the Agent
You can now run the agent from **any** folder on your computer:

```powershell
# Go to any project you want to work on
cd C:\Projects\MyCoolApp

# Run the command
mobile-agent
```

---

## 📡 Protocol & API

The system uses a unified WebSocket connection with a **Router Pattern**.

### Routing Logic
All messages are JSON. The `main.py` router checks the `type` field:

| Message Type | Routed To | Description |
| :--- | :--- | :--- |
| `FS_REQ` | **Fast Lane** (`fs_module`) | Read/List files. Returns `FS_RES`. |
| `GIT_REQ` | **Fast Lane** (`git_module`) | Get commit log. Returns `GIT_RES`. |
| `COMMAND` | **Slow Lane** (`agent_runner`) | Chat instruction (e.g., "Refactor code"). |
| `GET_FILE_LIST`| **Slow Lane** (`agent_runner`) | Helper for AI to know available files. |

### Message Format (Decrypted)
```json
{
  "type": "FS_REQ",
  "req_id": "unique-uuid-from-mobile",
  "payload": {
    "command": "LIST",
    "path": "src/components"
  }
}
```

---

## ✅ Todo & Roadmap

### Phase 1: Infrastructure (Done)
- [x] Node.js Relay Server (Broadcasting).
- [x] Python WebSocket Client (Reconnects, Pings).
- [x] End-to-End Encryption (NaCl SecretBox).
- [x] QR Code Pairing.

### Phase 2: Core Logic (Done)
- [x] Threaded Architecture (Async Main + Sync Worker).
- [x] Aider "Headless" Wrapper (`InteractiveMobileIO`).
- [x] Auto-Commit / Auto-Add strategy.
- [x] CLI Argument Parsing (`mobile-agent` command).

### Phase 3: Modules (Done)
- [x] File System Module (Independent Router).
- [x] Git Data Module (Topological export).

### Phase 4: Output Buffering (Done)
- [x] Implement Buffered Output Mode (Complete Task Output).
- [x] Refactor `agent_io.py` and `LogBuffer`.

### Phase 5: Git Graph Data Module (Done)
*Note: Phase 3 Modules included FS, but Git was a separate significant effort.*
- [x] Create `git_module.py` (Stateless Git Log Handler).
- [x] Update `main.py` (Route `GIT_REQ` -> Fast Lane).

### Phase 6: CLI Packaging & Cleanup (Done)
- [x] Refactor `main.py` (CLI Entry Point, Git Check, `getcwd`).
- [x] Create `setup.py` (Entry Point `mobile-agent`).
- [x] Verify Installation (`uv pip install -e .`).

### Phase 7: Mobile App Development (Next Steps)
- [ ] **Setup:** Initialize Expo React Native project.
- [ ] **Networking:** Implement WebSocket + Decryption layer.
- [ ] **UI:**
    - [ ] Chat Interface (WhatsApp style).
    - [ ] File Explorer (Lazy loading tree).
    - [ ] Git Graph (Canvas/SVG rendering).
- [ ] **Project Manager:** Save session keys for multiple projects.

### Phase 8: Future Polish
- [ ] **Architect Mode:** Toggle switch in UI to send `/architect` commands.
- [ ] **Voice Support:** Send voice notes -> Whisper (Laptop) -> Text -> Aider.
- [ ] **GUI Launcher:** Simple Python GUI to select folders for users who hate terminals.

---

## 🏗 Development Practices

We follow a strict protocol to maintain stability and security:

1.  **Task-Driven Development**: All work is tracked in `task.md` and `implementation_plan.md` (in `.gemini/brain/`).
2.  **Modular Design**:
    *   **Modules:** `fs_module.py` and `git_module.py` are strictly stateless.
    *   **Router:** `main.py` contains *no business logic*, only routing.
    *   **Buffering:** All Aider output is intercepted and buffered to provide a clean mobile experience.
3.  **Logs & Debugging**:
    *   Production logs (INFO) go to `debug.log`.
    *   Terminal output is kept minimal for the user.
    *   Use `logging_config.py` for consistent setup.
4.  **Testing**:
    *   Use `python test_mobile_client.py` to simulate the mobile app during backend development.
    *   Verify both Fast Lane (FS/Git) and Slow Lane (AI) flows.

---

## 📝 Developer Notes

*   **Global Access:** If `mobile-agent` command isn't found in new terminals, create a PowerShell Alias pointing to the `.venv` executable as discussed.
*   **Security:** The Relay Server is untrusted. Never send raw JSON strings. Always encrypt/decrypt at the edge.
*   **Git Safety:** The agent runs with `dirty_commits=True`. It will work even if you have uncommitted changes, but it's safer to commit your manual work before letting the AI drive.