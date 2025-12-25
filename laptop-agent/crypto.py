import json
import nacl.secret
import nacl.utils
import base64

class EncryptionManager:
    def __init__(self, key_b64: str = None):
        if key_b64:
            self.key = base64.b64decode(key_b64)
        else:
            self.key = nacl.utils.random(nacl.secret.SecretBox.KEY_SIZE)
        
        self.box = nacl.secret.SecretBox(self.key)

    def get_key_b64(self) -> str:
        return base64.b64encode(self.key).decode('utf-8')

    def encrypt_payload(self, payload: dict) -> bytes:
        """
        Takes a dict payload, converts to JSON string, checks for invalid JSON, 
        and encrypts it.
        """
        json_str = json.dumps(payload)
        # nacl encrypt returns bytes
        return self.box.encrypt(json_str.encode('utf-8'))

    def decrypt_payload(self, ciphertext: bytes) -> dict:
        """
        Decrypts the ciphertext and parses the JSON payload.
        """
        try:
            decrypted_bytes = self.box.decrypt(ciphertext)
            json_str = decrypted_bytes.decode('utf-8')
            return json.loads(json_str)
        except Exception as e:
            # Re-raise or handle decryption/parsing errors
            raise e
