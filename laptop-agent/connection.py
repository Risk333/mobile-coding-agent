import asyncio
import websockets
import json
import logging
from typing import Callable, Optional

logger = logging.getLogger(__name__)
# Enable websockets debug logging
logging.getLogger("websockets").setLevel(logging.DEBUG)


class ConnectionManager:
    def __init__(self, 
                 relay_url: str, 
                 session_id: str, 
                 on_message_callback: Callable[[bytes], None],
                 crypto_manager):
        self.relay_url = relay_url
        self.session_id = session_id
        self.full_url = f"{relay_url}/{session_id}"
        self.ws = None
        self.on_message = on_message_callback
        self.crypto = crypto_manager
        self.running = False

    async def connect(self):
        self.running = True
        while self.running:
            try:
                logger.info(f"Connecting to Relay: {self.full_url}")
                # ping_interval=10 means it will send a ping every 30s automatically
                async with websockets.connect(self.full_url, ping_interval=30) as websocket:
                    self.ws = websocket
                    logger.info("Connected to Relay Server!")
                    
                    # Connection Loop
                    await self._receive_loop()
            except Exception as e:
                logger.error(f"Connection error: {e}")
                logger.info("Reconnecting in 5 seconds...")
                await asyncio.sleep(5)
    
    async def _receive_loop(self):
        try:
            async for message in self.ws:
                # message can be bytes or str.
                # Since we likely sent bytes (encrypted), we expect bytes.
                # However, relay might forward as is.
                if isinstance(message, str):
                    # Should be bytes if getting encrypted data from 'ws.send(bytes)'
                    # but check just in case it got decoded somewhere?
                    # usually WSS preserves type.
                    message = message.encode('utf-8')
                
                # We expect encryption.
                try:
                    # Pass the raw encrypted bytes to the callback (which is Main Loop's handler)
                    # Or we can decrypt here. Let's send raw to callback as per prompt design separation
                    # but actually Main is Async too, so we can decrypt here if we want.
                    # The Prompt said "Main Thread... Decrypts incoming messages."
                    # So we pass it up.
                    self.on_message(message)
                except Exception as e:
                    logger.error(f"Error handling message: {e}")

        except websockets.exceptions.ConnectionClosed:
            logger.warning("WebSocket connection closed")

    async def send_payload(self, payload: dict):
        if self.ws:
            try:
                encrypted_data = self.crypto.encrypt_payload(payload)
                await self.ws.send(encrypted_data)
            except Exception as e:
                logger.error(f"Failed to send message: {e}")
        else:
            logger.warning("Attempted to send message but not connected")

    async def stop(self):
        self.running = False
        if self.ws:
            await self.ws.close()
