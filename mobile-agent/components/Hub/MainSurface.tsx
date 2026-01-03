import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUIStore } from '../../store/uiStore';
import { useAgentStore } from '../../store/agentStore';
import { getProjectData } from '../../services/MockDataService';
import FileList from './views/FileList';
import ChannelList from './views/ChannelList';
import CommitList from './views/CommitList';
import AppDetailsView from './views/AppDetailsView';
import ProjectDetailsView from './views/ProjectDetailsView';

export default function MainSurface() {
    const { expandedProjectId, getMode } = useUIStore();
    const insets = useSafeAreaInsets();

    // Get mode for the currently expanded project
    const activeMode = getMode(expandedProjectId);

    // Get Data from Agent Store
    const { projects } = useAgentStore();
    const activeProject = projects.find(p => p.id === expandedProjectId);

    // Get Mock Data for Views (Legacy)
    const ACTIVE_DATA = getProjectData(expandedProjectId);

    const renderContent = () => {
        switch (activeMode) {
            case 'APP_DETAILS': return <AppDetailsView />;
            case 'PROJECT_DETAILS': return <ProjectDetailsView project={activeProject} />;
            // Pass Data to Views
            case 'FILES': return <FileList />;
            case 'CHAT': return <ChannelList data={ACTIVE_DATA.CHANNELS} />;
            case 'GIT': return <CommitList />;

            default: return <AppDetailsView />;
        }
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 20 }}>
                {renderContent()}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#2b2d31',
    },
    content: {
        flex: 1,
        padding: 16,
    }
});
