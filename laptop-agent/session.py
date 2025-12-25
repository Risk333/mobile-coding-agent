import uuid
import qrcode
import io

class SessionManager:
    @staticmethod
    def generate_session_id():
        return str(uuid.uuid4())

    def print_qr_code(self, session_id: str, secret_key: str, relay_url: str):
        """
        Generates and prints a QR code for the mobile app to scan.
        The data encoded is a JSON object string.
        """
        # Data to be scanned
        connection_data = {
            "session_id": session_id,
            "secret_key": secret_key,
            "relay_url": relay_url
        }
        
        import json
        data_str = json.dumps(connection_data)

        # Generate QR
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_L,
            box_size=10,
            border=4,
        )
        qr.add_data(data_str)
        qr.make(fit=True)

        print("\n" + "="*50)
        print("MOBILE AGENT PAIRING CODE")
        print("="*50)
        
        # Print TTY compatible QR
        qr.print_tty()

        print("\n" + "="*50)
        print("FALLBACK CONNECTION DATA (If QR fails)")
        print(f"Session ID: {session_id}")
        print(f"Secret Key: {secret_key}")
        print(f"Full JSON: {data_str}")
        print("="*50 + "\n")
