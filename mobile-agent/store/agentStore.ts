import { create } from 'zustand';
import { Message, Project } from '../types';
import { RelayClient } from '../services/network/RelayClient';

interface AgentState {
    messages: Message[];
    projects: Project[];
    activeProjectId: string | null;
    status: 'disconnected' | 'connecting' | 'connected';

    addMessage: (msg: Message) => void;
    addProject: (project: Project) => void;
    setProjects: (projects: Project[]) => void;
    setStatus: (status: AgentState['status']) => void;

    // Actions
    connectToProject: (projectId: string) => void;
    disconnect: () => void;
    sendMessage: (text: string, channelId?: string) => void;
    handleIncomingMessage: (msg: any) => void;
}

export const useAgentStore = create<AgentState>((set, get) => ({
    messages: [],
    projects: [
        {
            id: 'dummy-1',
            name: 'Local Dev Project',
            status: 'inactive',
            lastActive: '2m ago',
            relayUrl: 'ws://localhost:8080',
            secretKey: 'dummy-key'
        },
    ],
    activeProjectId: null,
    status: 'disconnected',

    addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),

    addProject: (project) => set((state) => {
        const exists = state.projects.find(p => p.id === project.id);
        if (exists) return state;
        return { projects: [project, ...state.projects] };
    }),

    setProjects: (projects) => set({ projects }),

    setStatus: (status) => set({ status }),

    connectToProject: (projectId) => {
        const project = get().projects.find(p => p.id === projectId);
        if (!project) return;

        set({ activeProjectId: projectId });

        // Pass callback to decouple Client from Store
        RelayClient.getInstance().connect(
            project.relayUrl,
            project.secretKey,
            project.id,
            (msg) => get().handleIncomingMessage(msg)
        );
    },

    disconnect: () => {
        RelayClient.getInstance().disconnect();
        set({ activeProjectId: null });
    },

    sendMessage: (text, channelId = 'general') => {
        const msg: Message = {
            id: Date.now().toString(),
            text,
            sender: 'user',
            timestamp: new Date().toISOString(),
            channelId // Tag message with channel
        };
        // Optimistic Update
        get().addMessage(msg);

        // Only send network command if it's the general channel (Aider stream)
        // For other channels, it might just be local chat or different protocol (future)
        if (channelId === 'general') {
            RelayClient.getInstance().send('COMMAND', text);
        }
    },

    handleIncomingMessage: (decrypted) => {
        console.log('[Store] Incoming:', decrypted);

        // 1. Handle Status Updates (Don't show as chat bubbles)
        if (decrypted.type === 'STATUS') {
            set({ status: decrypted.payload });
            return;
        }

        let text = '';
        let channelId = 'general';

        // 2. Handle Task Completion (High priority message)
        if (decrypted.type === 'SUCCESS') {
            // Check if payload is string or object with message
            let payloadMsg = typeof decrypted.payload === 'string'
                ? decrypted.payload
                : (decrypted.payload.message || JSON.stringify(decrypted.payload));

            // Filter "Task Completed" phrase if present (case insensitive)
            payloadMsg = payloadMsg.replace(/task completed\.?/gi, '').trim();

            if (!payloadMsg) {
                // It was just a status message, treat as such
                // Optional: setStatus('connected') or similar if needed to reset state
                return;
            }

            text = payloadMsg;
        }
        // 3. Handle Standard Logs/Chat
        else if (decrypted.type === 'LOG' || decrypted.type === 'chat') {
            text = typeof decrypted.payload === 'string' ? decrypted.payload : JSON.stringify(decrypted.payload);
        }
        // 4. Fallback for unknown types (but ignore purely internal ones if any)
        else {
            text = typeof decrypted.payload === 'string' ? decrypted.payload : JSON.stringify(decrypted);
        }

        // Create Message
        const msg: Message = {
            id: Date.now().toString(),
            text,
            sender: 'agent',
            timestamp: new Date().toISOString(),
            channelId
        };
        get().addMessage(msg);
    }
}));
