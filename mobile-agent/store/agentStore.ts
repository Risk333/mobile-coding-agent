import { create } from 'zustand';
import { Message, Project } from '../types';
import { AgentClient } from '../services/AgentClient';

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
    sendMessage: (text: string) => void;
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
        AgentClient.getInstance().connect(
            project.relayUrl,
            project.secretKey,
            project.id,
            (msg) => get().handleIncomingMessage(msg)
        );
    },

    disconnect: () => {
        AgentClient.getInstance().disconnect();
        set({ activeProjectId: null });
    },

    sendMessage: (text) => {
        const msg: Message = {
            id: Date.now().toString(),
            text,
            sender: 'user',
            timestamp: new Date().toISOString()
        };
        // Optimistic Update
        get().addMessage(msg);

        AgentClient.getInstance().send('COMMAND', text);
    },

    handleIncomingMessage: (decrypted) => {
        // console.log('[Store] Incoming:', decrypted);

        if (decrypted.type === 'STATUS') {
            set({ status: decrypted.payload });
            return;
        }

        if (decrypted.type === 'LOG') {
            const msg: Message = {
                id: Date.now().toString(),
                text: decrypted.payload?.text || JSON.stringify(decrypted.payload),
                sender: 'agent',
                timestamp: new Date().toISOString()
            };
            get().addMessage(msg);
        } else if (decrypted.type === 'FS_RES') {
            console.log('File System Update:', decrypted.payload);
        }
    }
}));
