import asyncio
import websockets
import json
import threading
import sys
from crypto import EncryptionManager

# Config
RELAY_URL = "ws://localhost:8080" # Must match your relay

async def receive_loop(ws, crypto):
    """Listen for messages from the Relay (Agent) and print them."""
    try:
        async for message in ws:
            try:
                # Decrypt
                if isinstance(message, str):
                    message = message.encode('utf-8')
                
                payload = crypto.decrypt_payload(message)
                msg_type = payload.get("type")
                content = payload.get("payload") or payload.get("content")

                print(f"\n[RECEIVED] Type: {msg_type}")
                if isinstance(content, dict):
                    print(json.dumps(content, indent=2))
                else:
                    print(f"Content: {content}")
                print("\n> ", end="", flush=True)
                
            except Exception as e:
                print(f"\n[ERROR] Failed to decrypt/parse: {e}")
    except websockets.exceptions.ConnectionClosed:
        print("\n[DISCONNECTED] Relay closed connection.")

async def input_loop(ws, crypto):
    """Read user input from CLI and send to Relay (Agent)."""
    print("Commands:")
    print("  CMD: <instruction>   -> Start a new task")
    print("  REPLY: <response>    -> Reply to agent question/input req")
    print("  REVIEW: <json>       -> Send review response (e.g. {\"rejected_files\":[], \"commit_msg\":\"ok\"})")
    
    loop = asyncio.get_event_loop()
    
    while True:
        # We use a run_in_executor to make input() non-blocking for the async loop
        text = await loop.run_in_executor(None, input, "> ")
        
        payload = None
        
        if text.startswith("CMD:"):
            content = text[4:].strip()
            payload = {"type": "COMMAND", "content": content}
            
        elif text.startswith("REPLY:"):
            content = text[6:].strip()
            payload = {"type": "REPLY", "content": content} # or "payload": {"content": ...} depending on strictness
            # Our AgentIO accepts top-level content for REPLY in one branch, or payload wrapper.
            # let's stick to the protocol we implemented in AgentIO: 
            # "if msg_type == 'REPLY': content = msg.get('content') or msg.get('payload')"
            
        elif text.startswith("REVIEW:"):
            try:
                json_content = text[7:].strip()
                review_data = json.loads(json_content)
                payload = {"type": "REPLY", "payload": review_data} 
                # AgentRunner expects: review_msg.get("payload") -> { rejected_files:..., commit_msg:... }
            except json.JSONDecodeError:
                print("[ERROR] Invalid JSON for REVIEW")
                continue
        
        if payload:
            encrypted = crypto.encrypt_payload(payload)
            await ws.send(encrypted)
            print(f"[SENT] {payload['type']}")

async def main():
    print("=== Mobile Client Simulator ===")
    session_id = input("Enter Session ID (from Agent QR): ").strip()
    secret_key = input("Enter Secret Key (from Agent QR): ").strip()
    
    crypto = EncryptionManager(key_b64=secret_key)
    full_url = f"{RELAY_URL}/{session_id}"
    
    print(f"Connecting to {full_url}...")
    
    async with websockets.connect(full_url) as ws:
        print("Connected! Listening for messages...")
        print("> ", end="", flush=True)
        
        # Run receive and input loops concurrently
        await asyncio.gather(
            receive_loop(ws, crypto),
            input_loop(ws, crypto)
        )

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nBye!")
