import asyncio
import threading
import queue
import logging
import sys
import os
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
RELAY_URL = "ws://localhost:8080" # Default
# Determine Repo Path - Default to parent directory of this agent code
REPO_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

class LaptopAgent:
    """
    Main Application Class.
    Responsibilities:
    1. Startup & Session Management.
    2. Connection Management (WebSocket).
    3. Message Routing (Fast Lane vs Slow Lane).
    """
    def __init__(self):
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
        key_b64 = self.crypto.get_key_b64()
        session_mgr = SessionManager()
        session_mgr.print_qr_code(self.session_id, key_b64, RELAY_URL)
        print(f"Agent managing repo at: {REPO_PATH}")

        # 2. Start Worker Thread (Aider - Slow Lane)
        # Pass the bound method for broadcasting so AgentRunner can use it
        self.worker_thread = threading.Thread(
            target=run_agent_loop, 
            args=(REPO_PATH, self.input_queue, self.broadcast_message),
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
            if msg_type == "FS_REQ":
                # Execute Synchronously (Acceptable for V1)
                fs_payload = payload.get("payload", {})
                result = fs_module.handle_command(fs_payload, REPO_PATH)
                
                # Construct Response
                response = {
                    "type": "FS_RES",
                    "req_id": req_id, # Echo back the correlation ID
                    "payload": result
                }
                
                # Send immediately (Bypass Agent Thread)
                self.broadcast_message(response)
            
            # Route C: Git Data (Fast Lane)
            elif msg_type == "GIT_REQ":
                 git_payload = payload.get("payload", {})
                 result = git_module.handle_git_command(git_payload, REPO_PATH)
                 
                 response = {
                     "type": "GIT_RES",
                     "req_id": req_id,
                     "payload": result
                 }
                 self.broadcast_message(response)

            # Route B: Aider Agent (Slow Lane)
            elif msg_type in ["COMMAND", "REPLY"]:
                # Push to worker thread for processing
                self.input_queue.put(payload)
                
            else:
                logger.warning(f"Unknown message type: {msg_type}")

        except Exception as e:
            logger.error(f"Failed to decrypt/handle message: {e}")

if __name__ == "__main__":
    agent = LaptopAgent()
    agent.start()
