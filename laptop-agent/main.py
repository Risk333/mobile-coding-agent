import asyncio
import threading
import queue
import logging
import sys
import os
import subprocess
import fs_module
import git_module
from logging_config import configure_logging

from crypto import EncryptionManager
from session import SessionManager
from connection import ConnectionManager
from agent_runner import run_agent_loop

# 1. Setup Logging
configure_logging()
logger = logging.getLogger("LaptopAgent")

# Suppress Aider Analytics
os.environ["AIDER_ANALYTICS"] = "false"
os.environ["AIDER_NO_GIT"] = "false" # Ensure git is used

# Constants
import socket
def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "localhost"

LOCAL_IP = get_local_ip()
RELAY_URL = f"ws://{LOCAL_IP}:8080" # Default logic: assume Relay is on same machine


class LaptopAgent:
    """
    Main Application Class.
    Responsibilities:
    1. Startup & Session Management.
    2. Connection Management (WebSocket).
    3. Message Routing (Fast Lane vs Slow Lane).
    """
    def __init__(self, repo_path):
        self.repo_path = repo_path
        
        # 1. Setup Crypto & Session
        self.crypto = EncryptionManager() # Generates new random key
        self.session_data = SessionManager.generate_session_id()
        self.session_id = self.session_data

        # 2. Queues for Thread Communication
        self.input_queue = queue.Queue() # From Mobile -> Agent
        self.output_queue = queue.Queue() # From Agent -> Mobile

        # 3. Managers
        self.connection = ConnectionManager(
            relay_url=RELAY_URL,
            session_id=self.session_id,
            on_message_callback=self.handle_incoming_network_message,
            crypto_manager=self.crypto
        )

        # 4. State
        self.running = True

    def start(self):
        # 1. Print pairing info
        print(f"Starting Mobile Agent in: {self.repo_path}")
        
        key_b64 = self.crypto.get_key_b64()
        session_mgr = SessionManager()
        session_mgr.print_qr_code(self.session_id, key_b64, RELAY_URL)
        
        # 2. Start Worker Thread (Aider - Slow Lane)
        # Pass the bound method for broadcasting so AgentRunner can use it
        self.worker_thread = threading.Thread(
            target=run_agent_loop, 
            args=(self.repo_path, self.input_queue, self.broadcast_message),
            daemon=True
        )
        self.worker_thread.start()

        # 3. Start Main Loop (AsyncIO Network - The Router)
        try:
            asyncio.run(self.main_network_loop())
        except KeyboardInterrupt:
            logger.info("Stopping Agent...")
            self.running = False

    def broadcast_message(self, message_dict):
        """Helper to let Worker put messages into the Output Queue"""
        self.output_queue.put(message_dict)

    async def main_network_loop(self):
        # Start connection manager in background task
        conn_task = asyncio.create_task(self.connection.connect())
        
        # Loop to process output_queue and send to network
        try:
            while self.running:
                # Check output queue for messages to send to mobile
                try:
                    # Non-blocking get
                    msg = self.output_queue.get_nowait()
                    # Message is expected to be a dict ready for encryption
                    await self.connection.send_payload(msg)
                    self.output_queue.task_done()
                except queue.Empty:
                    # Small sleep to yield control
                    await asyncio.sleep(0.1)
        except asyncio.CancelledError:
            pass
        finally:
            await self.connection.stop()
            await conn_task

    def handle_incoming_network_message(self, encrypted_bytes):
        """
        The Core Router.
        Called by ConnectionManager when a message arrives.
        Executes on the Main/Network thread (inside the receive loop context).
        """
        try:
            payload = self.crypto.decrypt_payload(encrypted_bytes)
            msg_type = payload.get("type")
            req_id = payload.get("req_id") # Correlation ID (Optional)

            logger.info(f"Received payload type: {msg_type}")
            
            # --- ROUTING LOGIC ---

            # Route A: File System (Fast Lane)
            if msg_type == "FS_LS":
                req_payload = payload.get("payload", {})
                target_path = req_payload.get("path", ".")
                
                result = fs_module.list_files(self.repo_path, target_path)
                
                self.broadcast_message({
                    "type": "FS_RES",
                    "req_id": req_id,
                    "payload": result
                })
            
            elif msg_type == "FS_READ":
                req_payload = payload.get("payload", {})
                target_path = req_payload.get("path", "")
                
                result = fs_module.read_file(self.repo_path, target_path)
                
                self.broadcast_message({
                    "type": "FS_READ_RES",
                    "req_id": req_id,
                    "payload": result
                })

            # Route C: Git Data (Fast Lane)
            elif msg_type == "GIT_LOG":
                req_payload = payload.get("payload", {})
                limit = req_payload.get("limit", 100)
                
                result = git_module.get_git_log(self.repo_path, limit)
                
                self.broadcast_message({
                    "type": "GIT_RES",
                    "req_id": req_id,
                    "payload": result
                })
                 
            elif msg_type == "GIT_DIFF":
                req_payload = payload.get("payload", {})
                commit_hash = req_payload.get("commit")
                fpath = req_payload.get("path")
                
                result = git_module.get_file_diff_content(self.repo_path, fpath, commit_hash)
                
                # Echo context
                if "error" not in result:
                    result["path"] = fpath
                    result["commit"] = commit_hash
                
                self.broadcast_message({
                    "type": "GIT_DIFF_RES",
                    "req_id": req_id,
                    "payload": result
                })

            # Route B: Aider Agent (Slow Lane)
            elif msg_type in ["COMMAND", "REPLY"]:
                # Push to worker thread for processing
                self.input_queue.put(payload)
                
            else:
                logger.warning(f"Unknown message type: {msg_type}")

        except Exception as e:
            logger.error(f"Failed to decrypt/handle message: {e}")

def check_and_init_git(repo_path):
    """
    Checks if .git exists. If not, prompts user to init.
    """
    git_dir = os.path.join(repo_path, ".git")
    if not os.path.exists(git_dir):
        print(f"[Warning] Current directory '{repo_path}' is not a git repository.")
        choice = input("Initialize git? [y/N]: ").strip().lower()
        if choice == 'y':
            try:
                subprocess.check_call(["git", "init"], cwd=repo_path)
                print(f"Initialized empty Git repository in {git_dir}/")
                # Also nice to do a first commit so aider doesn't complain, 
                # but Aider handles empty repos reasonably well or asks to make one.
            except subprocess.CalledProcessError as e:
                print(f"Failed to run git init: {e}")
                sys.exit(1)
        else:
            print("Aider requires a git repo. Exiting.")
            sys.exit(1)

def main():
    # 1. Determine Repo Path (CWD)
    repo_path = os.getcwd()
    
    # 2. Check for Git
    check_and_init_git(repo_path)
    
    # 3. Start Agent
    agent = LaptopAgent(repo_path)
    agent.start()

if __name__ == "__main__":
    main()
