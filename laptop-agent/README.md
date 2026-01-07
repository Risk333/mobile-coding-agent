# Laptop Agent

The Python-based host application that runs on your development machine. It bridges your local file system and the Aider AI coding assistant to the mobile app via a secure relay.

## Architecture

The agent is designed as a multi-threaded application to ensure high responsiveness.

### Message Routing
The `main.py` script functions as the central router. It processes incoming messages based on their type:

*   **Fast Lane**: Operations like listing files (`FS_LS`) or retrieving git logs (`GIT_LOG`) are handled immediately by stateless modules (`fs_module.py`, `git_module.py`). These operations run on the main thread and typically complete in under 10 milliseconds.
*   **Slow Lane**: AI commands (`COMMAND`) are placed into a queue and processed by a dedicated worker thread running the Aider library. This prevents heavy AI processing from blocking the UI.

### Input/Output Interception
The `agent_io.py` module facilitates communication with Aider. Instead of running Aider as a subprocess, we import it as a library and subclass `aider.io.InputOutput`. This allows us to intercept `stdout` and `stderr` streams programmatically and broadcast them to the mobile client in real-time.

## Setup and Usage

### 1. Installation

**For End Users** (GitHub Releases):
```bash
# Note: Aider requires Python < 3.12 (3.10 or 3.11 recommended)
pip install https://github.com/Risk333/mobile-coding-agent/releases/download/v0.1/mobile_agent_backend-0.1-py3-none-any.whl
```

**For Developers** (Source):
```bash
cd laptop-agent
# Aider requires Python < 3.12 (e.g., 3.10 or 3.11)
uv venv --python 3.10
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
uv pip install -r requirements.txt
uv pip install -e .
```

### 2. Configuration (`.env`)
The agent requires API keys to function. Create a `.env` file in your project root or the agent's directory:

```ini
OPENAI_API_KEY=sk-...
# Optional: Override Relay URL
# RELAY_URL=wss://relay.mobile-coding.com
```

### 3. Running the Agent
Navigate to your project directory and run the agent:

```bash
mobile-agent
```

## Specific Implementation Details

*   **Session Management**: Currently, the agent generates a new ephemeral Session ID and Secret Key upon each startup.
*   **Networking**: Uses `websockets` for the connection layer and `pynacl` for encryption.
*   **File System**: The `fs_module` provides read-only access to the directory where the agent was started. It does not allow access to parent directories.
