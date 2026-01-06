import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Message, Project } from '../types';
import AgentClient from '../services/AgentClient';
import { useDataStore } from './dataStore';
import { storageAdapter } from '../utils/storage';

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

export const useAgentStore = create<AgentState>()(
    persist(
        (set, get) => ({
            messages: [
                { id: '1', text: 'Welcome to Mobile Agent! 🚀', sender: 'agent', timestamp: new Date(Date.now() - 3600000).toISOString(), channelId: 'general' },
                { id: '2', text: 'I am ready to help you code.', sender: 'agent', timestamp: new Date(Date.now() - 3500000).toISOString(), channelId: 'general' },

                // Mock #dev-updates
                { id: '3', text: 'Deployment pipeline failed at stage: Build Docker Image 🔴', sender: 'agent', timestamp: new Date(Date.now() - 100000).toISOString(), channelId: 'dev-updates' },
                { id: '4', text: 'Log: Error: Cannot find module "express" in /app/backend', sender: 'agent', timestamp: new Date(Date.now() - 95000).toISOString(), channelId: 'dev-updates' },
                { id: '5', text: 'I noticed the package.json is missing the dependency. Should I install it?', sender: 'agent', timestamp: new Date(Date.now() - 90000).toISOString(), channelId: 'dev-updates' },
                { id: '6', text: 'Yes, please fix it.', sender: 'user', timestamp: new Date(Date.now() - 60000).toISOString(), channelId: 'dev-updates' },
                { id: '7', text: 'Installing express...', sender: 'agent', timestamp: new Date(Date.now() - 55000).toISOString(), channelId: 'dev-updates' },
                { id: '8', text: 'Build Succeeded! ✅\nDeployed to staging-v2.api.dev', sender: 'agent', timestamp: new Date(Date.now() - 20000).toISOString(), channelId: 'dev-updates' },
            ],
            projects: [
                {
                    id: 'LO',
                    name: 'Offline Mock Project',
                    status: 'inactive',
                    lastActive: 'Now',
                    relayUrl: 'mock://local',
                    secretKey: 'mock-key'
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

                // Connect via AgentClient (Handles Mock/Real internally)
                AgentClient.getInstance().connect(project, (msg) => {
                    const dataStore = useDataStore.getState();

                    // --- Message Dispatcher ---
                    switch (msg.type) {
                        // Agent/Chat Messages
                        case 'STATUS':
                        case 'LOG':
                        case 'chat':
                        case 'SUCCESS':
                            get().handleIncomingMessage(msg);
                            break;

                        // Data/File Messages
                        case 'FS_RES':
                            if (msg.payload && msg.payload.path && msg.payload.items) {
                                dataStore.receiveDirectory(msg.payload.path, msg.payload.items);
                            } else if (msg.payload && msg.payload.path && msg.payload.error) {
                                dataStore.receiveDirectory(msg.payload.path, []);
                            }
                            break;

                        case 'FS_READ_RES':
                            if (msg.payload && msg.payload.path) {
                                dataStore.receiveFileContent(msg.payload.path, msg.payload.content || '');
                            }
                            break;

                        case 'GIT_RES':
                            const commits = Array.isArray(msg.payload) ? msg.payload : msg.payload.commits;
                            if (Array.isArray(commits)) {
                                dataStore.receiveGitHistory(commits);
                            }
                            break;

                        case 'GIT_DIFF_RES':
                            if (msg.payload && msg.payload.path && msg.payload.commit) {
                                dataStore.receiveDiff(msg.payload.path, msg.payload.commit, {
                                    oldCode: msg.payload.oldCode,
                                    newCode: msg.payload.newCode
                                });
                            }
                            break;

                        default:
                            console.log('[Dispatcher] Unhandled message:', msg.type);
                    }
                });
            },

            disconnect: () => {
                AgentClient.getInstance().disconnect();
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
                    AgentClient.getInstance().send('COMMAND', text);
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
        }), {
        name: 'mobile-agent-storage',
        storage: createJSONStorage(() => storageAdapter),
        partialize: (state) => ({
            projects: state.projects,
            activeProjectId: state.activeProjectId
        }),
        onRehydrateStorage: () => (state) => {
            console.log('[Storage] AgentStore rehydrated. Projects:', state?.projects?.length);
        }
    }));
