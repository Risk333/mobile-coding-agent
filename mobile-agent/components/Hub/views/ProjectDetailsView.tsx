import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useAgentStore } from '../../../store/agentStore';
import { Project } from '../../../types/domain';

const ProjectDetailsView = ({ project }: { project?: Project }) => {
    const { connectToProject, disconnect, status, activeProjectId } = useAgentStore();

    // Check if this specific project is connected
    const isConnected = activeProjectId === project?.id && status === 'connected';
    const isConnecting = activeProjectId === project?.id && status === 'connecting';

    if (!project) {
        return (
            <View style={styles.centerView}>
                <Text style={styles.welcomeSub}>Select a project to view details.</Text>
            </View>
        );
    }

    const handleConnect = () => {
        if (isConnected) {
            disconnect();
        } else {
            connectToProject(project.id);
        }
    };

    return (
        <View style={styles.centerView}>
            <View style={[styles.centerIcon, { backgroundColor: isConnected ? '#23a559' : '#3f4147' }]}>
                <Text style={{ fontSize: 32, color: '#fff' }}>
                    {project.name.substring(0, 1).toUpperCase()}
                </Text>
            </View>
            <Text style={styles.welcomeTitle}>{project.name}</Text>
            <Text style={styles.welcomeSub}>ID: {project.id.substring(0, 8)}...</Text>
            <Text style={[styles.status, { color: isConnected ? '#23a559' : '#b5bac1' }]}>
                {isConnected ? 'Connected' : isConnecting ? 'Connecting...' : 'Disconnected'}
            </Text>

            <TouchableOpacity
                style={[styles.connectBtn, isConnected && styles.disconnectBtn]}
                onPress={handleConnect}
            >
                <Text style={styles.btnText}>
                    {isConnected ? 'Disconnect' : 'Connect to Agent'}
                </Text>
            </TouchableOpacity>

            <Text style={styles.instruction}>Select Files, Chat, or Git to view content.</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    centerView: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
    },
    welcomeTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    welcomeSub: {
        color: '#b5bac1',
        fontSize: 14,
    },
    centerIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    status: {
        fontSize: 12,
        fontWeight: 'bold',
        marginTop: 4,
    },
    instruction: {
        color: '#888',
        fontSize: 14,
        marginTop: 16,
    },
    connectBtn: {
        marginTop: 24,
        backgroundColor: '#5865f2',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    disconnectBtn: {
        backgroundColor: '#da373c',
    },
    btnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    }
});

export default ProjectDetailsView;
