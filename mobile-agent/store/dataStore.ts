import { create } from 'zustand';
import { Commit, FileNode } from '../types';
import AgentClient from '../services/AgentClient';

export type FileType = 'file' | 'dir';

interface DataState {
    // State
    fileTree: Record<string, FileNode[]>; // Key: Dir Path, Value: Children
    openFiles: Record<string, string>;    // Key: File Path, Value: Content
    commits: Commit[];                    // History
    diffCache: Record<string, { oldCode: string, newCode: string }>; // Key: "commit:path"
    loadingPaths: Record<string, boolean>; // Track loading state

    // Actions
    fetchDirectory: (path: string) => void;
    readFile: (path: string) => void;
    fetchGitHistory: () => void;
    fetchDiff: (path: string, commit: string) => void;

    // Reducers
    receiveDirectory: (path: string, children: FileNode[]) => void;
    receiveFileContent: (path: string, content: string) => void;
    receiveGitHistory: (commits: Commit[]) => void;
    receiveDiff: (path: string, commit: string, data: { oldCode: string, newCode: string }) => void;
}

export const useDataStore = create<DataState>((set, get) => ({
    fileTree: {},
    openFiles: {},
    commits: [],
    diffCache: {},
    loadingPaths: {},

    fetchDirectory: (path) => {
        const state = get();
        // If already cached and not empty, maybe don't fetch? 
        // For now, let's allow re-fetch or check if it exists.
        // But to support "lazy", we typically check if we have it.
        // However, user might want to refresh. Let's assume if it's missing, we fetch.
        if (state.fileTree[path]) return;

        set((state) => ({
            loadingPaths: { ...state.loadingPaths, [path]: true }
        }));

        AgentClient.getInstance().send('FS_LS', { path });
    },

    readFile: (path) => {
        const state = get();
        if (state.openFiles[path]) return;

        set((state) => ({
            loadingPaths: { ...state.loadingPaths, [path]: true }
        }));

        AgentClient.getInstance().send('FS_READ', { path });
    },

    fetchGitHistory: () => {
        AgentClient.getInstance().send('GIT_LOG', {});
    },

    fetchDiff: (path, commit) => {
        const key = `${commit}:${path}`;
        const state = get();
        if (state.diffCache[key]) return;

        set((state) => ({ loadingPaths: { ...state.loadingPaths, [key]: true } }));
        AgentClient.getInstance().send('GIT_DIFF', { path, commit });
    },

    receiveDirectory: (path, children) => {
        set((state) => ({
            fileTree: {
                ...state.fileTree,
                [path]: children
            },
            loadingPaths: { ...state.loadingPaths, [path]: false }
        }));
    },

    receiveFileContent: (path, content) => {
        set((state) => ({
            openFiles: {
                ...state.openFiles,
                [path]: content
            },
            loadingPaths: { ...state.loadingPaths, [path]: false }
        }));
    },

    receiveGitHistory: (commits) => {
        set({ commits });
    },

    receiveDiff: (path, commit, data) => {
        const key = `${commit}:${path}`;
        set((state) => ({
            diffCache: { ...state.diffCache, [key]: data },
            loadingPaths: { ...state.loadingPaths, [key]: false }
        }));
    }
}));
