import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { storageAdapter } from '../utils/storage';
import { NavMode } from '../types/ui';

interface UIState {
    expandedProjectId: string | null;
    projectModes: Record<string, NavMode>; // Mode per project
    projectChannels: Record<string, string>; // Active channel per project
    expandedPaths: Record<string, boolean>; // Persist file tree state
    toggleProject: (id: string | null) => void;
    setMode: (mode: NavMode, projectId: string) => void;
    setChannel: (projectId: string, channelId: string) => void;
    toggleFileNode: (path: string) => void;
    getMode: (projectId: string | null) => NavMode; // Selector helper
    getChannel: (projectId: string) => string;
}

export const useUIStore = create<UIState>()(
    persist(
        (set, get) => ({
            expandedProjectId: null,
            projectModes: {},
            projectChannels: {},
            expandedPaths: {},

            toggleProject: (id) => set((state) => ({
                expandedProjectId: state.expandedProjectId === id ? null : id
            })),

            setMode: (mode, projectId) => set((state) => {
                const currentMode = state.projectModes[projectId] || 'PROJECT_DETAILS';
                const newMode = currentMode === mode ? 'PROJECT_DETAILS' : mode;
                return {
                    projectModes: {
                        ...state.projectModes,
                        [projectId]: newMode
                    }
                };
            }),

            setChannel: (projectId, channelId) => set((state) => ({
                projectChannels: {
                    ...state.projectChannels,
                    [projectId]: channelId
                }
            })),

            getMode: (projectId) => {
                if (!projectId) return 'APP_DETAILS';
                const { projectModes } = get();
                return projectModes[projectId] || 'PROJECT_DETAILS';
            },

            getChannel: (projectId) => {
                const { projectChannels } = get();
                return projectChannels[projectId] || 'general';
            },

            toggleFileNode: (path) => set((state) => ({
                expandedPaths: {
                    ...state.expandedPaths,
                    [path]: !state.expandedPaths[path]
                }
            })),
        }),
        {
            name: 'mobile-agent-ui-storage',
            storage: createJSONStorage(() => storageAdapter),
            onRehydrateStorage: () => (state) => {
                console.log('[Storage] UIStore rehydrated. Mode:', state?.expandedProjectId);
            }
        }
    )
);
