import { CryptoService } from '../security/CryptoService';

export class RelayClient {
    private static instance: RelayClient;
    private ws: WebSocket | null = null;
    private secretKey: string | null = null;
    private reconnectInterval: NodeJS.Timeout | null = null;
    private intentionalDisconnect: boolean = false;

    // Callback to notify the controller (Store)
    private onMessageCallback: ((msg: any) => void) | null = null;

    private constructor() { }

    public static getInstance(): RelayClient {
        if (!RelayClient.instance) {
            RelayClient.instance = new RelayClient();
        }
        return RelayClient.instance;
    }

    public connect(
        relayUrl: string,
        key: string,
        sessionId: string,
        onMessage: (msg: any) => void
    ): void {
        if (this.ws) {
            console.log('[RelayClient] Already connected or connecting');
            return;
        }

        this.intentionalDisconnect = false;
        this.onMessageCallback = onMessage;
        this.secretKey = key;

        // Construct full URL: relay_url + "/" + session_id
        const sanitizedRelayUrl = relayUrl.replace(/\/$/, '');
        const fullUrl = `${sanitizedRelayUrl}/${sessionId}`;

        console.log(`[RelayClient] Connecting to ${fullUrl}...`);

        try {
            this.ws = new WebSocket(fullUrl);
            this.ws.binaryType = 'arraybuffer';

            this.ws.onopen = () => {
                console.log('[RelayClient] WS Open');
                this.stopReconnect();
                this.notifyStore({ type: 'STATUS', payload: 'connected' });
            };

            this.ws.onmessage = (event) => {
                if (event.data instanceof ArrayBuffer) {
                    this.handleMessage(new Uint8Array(event.data));
                }
            };

            this.ws.onclose = () => {
                console.log('[RelayClient] WS Close');
                this.notifyStore({ type: 'STATUS', payload: 'disconnected' });
                this.ws = null;

                if (!this.intentionalDisconnect) {
                    this.startReconnect(relayUrl, key, sessionId);
                }
            };

            this.ws.onerror = (e) => {
                console.error('[RelayClient] WS Error:', e);
                const msg = (e as any).message || 'Connection Failed';
                this.notifyStore({
                    type: 'ERROR',
                    payload: {
                        code: 'CONNECTION_ERROR',
                        message: `Network Error: ${msg}. Maybe Relay Server is not running!`
                    }
                });
            };

            this.notifyStore({ type: 'STATUS', payload: 'connecting' });

        } catch (e) {
            console.error('[RelayClient] Connection Error:', e);
            this.notifyStore({
                type: 'ERROR',
                payload: {
                    code: 'CONNECTION_START_FAILED',
                    message: 'Could not start connection. Invalid URL?'
                }
            });
            this.startReconnect(relayUrl, key, sessionId);
        }
    }

    public send(type: string, payload: any): void {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.secretKey) {
            console.warn('[RelayClient] Cannot send: Not connected');
            return;
        }

        const wrapper = { type, payload, time: Date.now() };
        const encrypted = CryptoService.encrypt(wrapper, this.secretKey);
        this.ws.send(encrypted);
    }

    public disconnect(): void {
        this.intentionalDisconnect = true;
        this.stopReconnect();
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
        this.notifyStore({ type: 'STATUS', payload: 'disconnected' });
    }

    private handleMessage(data: Uint8Array): void {
        if (!this.secretKey) return;

        try {
            const decrypted = CryptoService.decrypt(data, this.secretKey);

            // Smart Logging to avoid polluting terminal with file content
            if (decrypted.type === 'FS_READ_RES') {
                const len = decrypted.payload?.content?.length || 0;
                console.log('[RelayClient] Inbound: FS_READ_RES', { path: decrypted.payload?.path, size: `${len} chars` });
            }
            else if (decrypted.type === 'FS_RES') {
                const count = decrypted.payload?.items?.length || 0;
                console.log('[RelayClient] Inbound: FS_RES', { path: decrypted.payload?.path, items: count });
            }
            else if (decrypted.type === 'GIT_RES') {
                const count = decrypted.payload?.commits?.length || 0;
                console.log('[RelayClient] Inbound: GIT_RES', { commits: count });
            }
            else if (decrypted.type === 'GIT_DIFF_RES') {
                console.log('[RelayClient] Inbound: GIT_DIFF_RES', {
                    path: decrypted.payload?.path,
                    commit: decrypted.payload?.commit,
                    hasOld: !!decrypted.payload?.oldCode,
                    hasNew: !!decrypted.payload?.newCode
                });
            }
            else {
                console.log('[RelayClient] Inbound:', decrypted);
            }

            if (this.onMessageCallback) {
                this.onMessageCallback(decrypted);
            }

        } catch (e) {
            console.error('[RelayClient] Message handling error:', e);
            this.notifyStore({
                type: 'ERROR',
                payload: {
                    code: 'DECRYPT_FAILED',
                    message: 'Failed to decrypt message. Check your Secret Key.'
                }
            });
        }
    }

    private notifyStore(msg: any) {
        if (this.onMessageCallback) {
            this.onMessageCallback(msg);
        }
    }

    private startReconnect(relayUrl: string, key: string, sessionId: string) {
        if (this.reconnectInterval) return;
        console.log('[RelayClient] Reconnecting in 5s...');
        this.reconnectInterval = setInterval(() => {
            if (this.onMessageCallback) {
                this.connect(relayUrl, key, sessionId, this.onMessageCallback);
            }
        }, 5000);
    }

    private stopReconnect() {
        if (this.reconnectInterval) {
            clearInterval(this.reconnectInterval);
            this.reconnectInterval = null;
        }
    }
}
