import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useAgentStore } from '../store/agentStore';
import AgentClient from '../services/AgentClient';

/**
 * useAppLifecycle
 * 
 * Manages the agent connection cycle based on the app's foreground/background state.
 * 
 * Logic:
 * 1. On Mount: Checks if we have an active project (hydrated). If so, connects.
 * 2. On Background: Disconnects to save resources and prevent zombie sockets.
 * 3. On Active: Reconnects to the active project.
 */
export const useAppLifecycle = () => {
    const appState = useRef(AppState.currentState);
    const { activeProjectId, connectToProject, disconnect, projects } = useAgentStore();

    useEffect(() => {
        // Initial Mount Logic (wait for hydration if needed, but Zustand is usually fast)
        // If we are already active and have an ID, connect.
        if (activeProjectId && AppState.currentState === 'active') {
            console.log('[Lifecycle] App Mounted. Connecting to:', activeProjectId);
            connectToProject(activeProjectId);
        }

        const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
            if (
                appState.current.match(/inactive|background/) &&
                nextAppState === 'active'
            ) {
                // App has come to the foreground!
                console.log('[Lifecycle] App Foregrounded.');
                const currentActiveId = useAgentStore.getState().activeProjectId;
                if (currentActiveId) {
                    console.log('[Lifecycle] Auto-reconnecting project:', currentActiveId);
                    connectToProject(currentActiveId);
                }
            } else if (nextAppState.match(/inactive|background/)) {
                // App went to background
                console.log('[Lifecycle] App Backgrounded. Disconnecting...');
                disconnect();
            }

            appState.current = nextAppState;
        });

        return () => {
            subscription.remove();
        };
    }, []); // Run once on mount
};
