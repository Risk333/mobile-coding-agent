import { CryptoService } from './CryptoService';
// NOTE: No Store Import - Strict Modularity

export class AgentClient {
    private static instance: AgentClient;
    private ws: WebSocket | null = null;
    private secretKey: string | null = null;
    private reconnectInterval: NodeJS.Timeout | null = null;

    // Callback to notify the controller (Store)
    private onMessageCallback: ((msg: any) => void) | null = null;

    private constructor() { }

    public static getInstance(): AgentClient {
        if (!AgentClient.instance) {
            AgentClient.instance = new AgentClient();
        }
        return AgentClient.instance;
    }

    public connect(
        relayUrl: string,
        key: string,
        sessionId: string,
        onMessage: (msg: any) => void
    ): void {
        if (this.ws) {
            console.log('[AgentClient] Already connected or connecting');
            return; // Or maybe update callback if it changed?
        }

        this.onMessageCallback = onMessage;
        this.secretKey = key;

        // Construct full URL: relay_url + "/" + session_id
        const sanitizedRelayUrl = relayUrl.replace(/\/$/, '');
        const fullUrl = `${sanitizedRelayUrl}/${sessionId}`;

        console.log(`[AgentClient] Connecting to ${fullUrl}...`);

        try {
            this.ws = new WebSocket(fullUrl);
            this.ws.binaryType = 'arraybuffer';

            this.ws.onopen = () => {
                console.log('[AgentClient] WS Open');
                this.stopReconnect();
                this.notifyStore({ type: 'STATUS', payload: 'connected' });
            };

            this.ws.onmessage = (event) => {
                if (event.data instanceof ArrayBuffer) {
                    this.handleMessage(new Uint8Array(event.data));
                }
            };

            this.ws.onclose = () => {
                console.log('[AgentClient] WS Close');
                this.notifyStore({ type: 'STATUS', payload: 'disconnected' });
                this.ws = null;
                this.startReconnect(relayUrl, key, sessionId);
            };

            this.ws.onerror = (e) => {
                console.error('[AgentClient] WS Error:', e);
            };

            this.notifyStore({ type: 'STATUS', payload: 'connecting' });

        } catch (e) {
            console.error('[AgentClient] Connection Error:', e);
            this.startReconnect(relayUrl, key, sessionId);
        }
    }

    public send(type: string, payload: any): void {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.secretKey) {
            console.warn('[AgentClient] Cannot send: Not connected');
            return;
        }

        const wrapper = { type, payload, time: Date.now() };
        const encrypted = CryptoService.encrypt(wrapper, this.secretKey);
        this.ws.send(encrypted);
    }

    public disconnect(): void {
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
            console.log('[AgentClient] Inbound:', decrypted);
            this.notifyStore(decrypted);
        } catch (e) {
            console.error('[AgentClient] Decrypt Failure:', e);
        }
    }

    private notifyStore(msg: any) {
        if (this.onMessageCallback) {
            this.onMessageCallback(msg);
        }
    }

    private startReconnect(relayUrl: string, key: string, sessionId: string) {
        if (this.reconnectInterval) return;
        console.log('[AgentClient] Reconnecting in 5s...');
        this.reconnectInterval = setInterval(() => {
            // We reuse the existing callback on reconnect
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
