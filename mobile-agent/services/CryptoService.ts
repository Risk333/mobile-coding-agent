import nacl from 'tweetnacl';
import { encodeBase64, decodeBase64 } from 'tweetnacl-util';
import * as Random from 'expo-crypto';

// Polyfill PRNG for TweetNaCl in Expo
nacl.setPRNG((x, n) => {
    const randomBytes = Random.getRandomBytes(n);
    for (let i = 0; i < n; i++) {
        x[i] = randomBytes[i];
    }
});

export class CryptoService {
    /**
   * Encrypts a JSON payload to Uint8Array (Nonce + Ciphertext).
   * Used for binary WebSocket transport.
   */
    static encrypt(payload: any, secretKeyBase64: string): Uint8Array {
        const key = decodeBase64(secretKeyBase64);
        if (key.length !== nacl.secretbox.keyLength) {
            throw new Error('Invalid key length');
        }

        const nonce = nacl.randomBytes(nacl.secretbox.nonceLength);
        const message = JSON.stringify(payload);
        const messageUint8 = this.stringToUint8Array(message);

        const box = nacl.secretbox(messageUint8, nonce, key);

        const fullMessage = new Uint8Array(nonce.length + box.length);
        fullMessage.set(nonce);
        fullMessage.set(box, nonce.length);

        return fullMessage;
    }

    /**
     * Decrypts a Uint8Array (Nonce + Ciphertext) to a JSON object.
     */
    static decrypt(fullMessage: Uint8Array, secretKeyBase64: string): any {
        const key = decodeBase64(secretKeyBase64);
        if (key.length !== nacl.secretbox.keyLength) {
            throw new Error('Invalid key length');
        }

        if (fullMessage.length < nacl.secretbox.nonceLength) {
            throw new Error('Message too short');
        }

        const nonce = fullMessage.slice(0, nacl.secretbox.nonceLength);
        const box = fullMessage.slice(nacl.secretbox.nonceLength);

        const decrypted = nacl.secretbox.open(box, nonce, key);

        if (!decrypted) {
            throw new Error('Decryption failed');
        }

        const jsonString = this.uint8ArrayToString(decrypted);
        return JSON.parse(jsonString);
    }

    // --- Utils ---
    private static stringToUint8Array(str: string): Uint8Array {
        const arr = new Uint8Array(str.length);
        for (let i = 0; i < str.length; i++) {
            arr[i] = str.charCodeAt(i);
        }
        return arr;
    }

    private static uint8ArrayToString(arr: Uint8Array): string {
        let str = '';
        for (let i = 0; i < arr.length; i++) {
            str += String.fromCharCode(arr[i]);
        }
        return str;
    }
}
