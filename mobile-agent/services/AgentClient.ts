import { RelayClient } from './network/RelayClient';
import { handleMockRequest } from './MockDataService';
import { Project } from '../types';

type MessageCallback = (msg: any) => void;

class AgentClient {
    private static instance: AgentClient;
    private onMessage: MessageCallback | null = null;
    private isMock = false;
    private activeProjectId: string | null = null;

    private constructor() { }

    public static getInstance(): AgentClient {
        if (!AgentClient.instance) {
            AgentClient.instance = new AgentClient();
        }
        return AgentClient.instance;
    }

    public connect(project: Project, onMessage: MessageCallback) {
        this.onMessage = onMessage;
        this.activeProjectId = project.id;
        this.isMock = project.id === 'LO'; // Or check project.status/type

        if (this.isMock) {
            console.log('[AgentClient] Connecting to Mock Project...');
            setTimeout(() => {
                // Simulate successful connection
                this.handleIncoming({ type: 'STATUS', payload: 'connected' });
                this.handleIncoming({ type: 'LOG', payload: 'Connected to Offline Mock Project' });
            }, 500);
        } else {
            console.log('[AgentClient] Connecting to Relay:', project.relayUrl);
            RelayClient.getInstance().connect(
                project.relayUrl,
                project.secretKey,
                project.id,
                (msg) => this.handleIncoming(msg)
            );
        }
    }

    public disconnect() {
        if (this.isMock) {
            this.handleIncoming({ type: 'STATUS', payload: 'disconnected' });
        } else {
            RelayClient.getInstance().disconnect();
        }
        this.activeProjectId = null;
        this.onMessage = null;
    }

    public send(type: string, payload: any) {
        if (!this.activeProjectId) {
            console.warn('[AgentClient] Cannot send: Not connected');
            return;
        }

        if (this.isMock) {
            // Process Mock Request asynchronously
            setTimeout(() => {
                const response = handleMockRequest(type, payload);
                if (response) {
                    this.handleIncoming(response);
                }
            }, 200); // Simulate latency
        } else {
            RelayClient.getInstance().send(type, payload);
        }
    }

    private handleIncoming(msg: any) {
        if (this.onMessage) {
            this.onMessage(msg);
        }
    }
}

export default AgentClient;
