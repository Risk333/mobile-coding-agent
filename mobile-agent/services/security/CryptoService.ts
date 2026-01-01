import { Buffer } from 'buffer';
import nacl from 'tweetnacl';
import util from 'tweetnacl-util';
import * as Random from 'expo-crypto';

// Polyfill PRNG for Expo
nacl.setPRNG((x, n) => {
    const bytes = Random.getRandomBytes(n);
    for (let i = 0; i < n; i++) x[i] = bytes[i];
});

export class CryptoService {
    // Encrypt JSON payload -> Uint8Array (Nonce + Ciphertext)
    static encrypt(json: any, key: string): Uint8Array {
        const secretKey = util.decodeBase64(key);
        const nonce = nacl.randomBytes(nacl.secretbox.nonceLength);
        const message = util.decodeUTF8(JSON.stringify(json));

        const box = nacl.secretbox(message, nonce, secretKey);

        const fullMessage = new Uint8Array(nonce.length + box.length);
        fullMessage.set(nonce);
        fullMessage.set(box, nonce.length);

        return fullMessage;
    }

    // Decrypt Uint8Array -> JSON
    static decrypt(data: Uint8Array, key: string): any {
        const secretKey = util.decodeBase64(key);
        const nonceLength = nacl.secretbox.nonceLength;

        const nonce = data.slice(0, nonceLength);
        const box = data.slice(nonceLength);

        const decrypted = nacl.secretbox.open(box, nonce, secretKey);

        if (!decrypted) {
            throw new Error('Could not decrypt message');
        }

        const jsonString = util.encodeUTF8(decrypted);
        return JSON.parse(jsonString);
    }
}
