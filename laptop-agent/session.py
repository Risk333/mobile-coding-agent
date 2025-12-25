import uuid
import qrcode
import json

class SessionManager:
    @staticmethod
    def generate_session_id():
        return str(uuid.uuid4())

    def print_qr_code(self, session_id: str, secret_key: str, relay_url: str):
        """
        Generates and prints a QR code for the session data.
        """
        connection_data = {
            "session_id": session_id,
            "secret_key": secret_key,
            "relay_url": relay_url
        }
        data_str = json.dumps(connection_data)

        # Create a compact QR code
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_L,
            box_size=1,  # Minimal box size
            border=1,    # Minimal border
        )
        qr.add_data(data_str)
        qr.make(fit=True)

        print("\n" + "="*40)
        print("MOBILE AGENT PAIRING CODE")
        print("="*40)
        
        # Use tty=True to attempt better terminal rendering if supported
        try:
             qr.print_ascii(tty=True, invert=True)
        except:
             qr.print_ascii(invert=True)

        print("\n" + "="*40)
        print("FALLBACK CONNECTION DATA")
        print(f"Session ID: {session_id}")
        print(f"Secret Key: {secret_key}")
        print("-" * 20)
        print(f"JSON: {data_str}")
        print("="*40 + "\n")
