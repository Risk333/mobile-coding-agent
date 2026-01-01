import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import Animated, { useAnimatedStyle, withTiming, useSharedValue } from 'react-native-reanimated';
import { FileCode, MessageSquare, GitGraph, Plus } from 'lucide-react-native';
import { useUIStore } from '../../store/uiStore';
import { useAgentStore } from '../../store/agentStore';
import { Project } from '../../types/domain';

const AccordionItem = ({ project }: { project: Project }) => {
    const { expandedProjectId, toggleProject, setMode, getMode } = useUIStore();
    const isExpanded = expandedProjectId === project.id;
    const activeMode = getMode(project.id);
    const { status, activeProjectId } = useAgentStore();

    // Check if this project is the currently active/connected one
    const isConnected = activeProjectId === project.id && status === 'connected';

    // Height Animation
    const height = useSharedValue(0);

    useEffect(() => {
        // Reduced height to tighten layout and avoid overlap
        height.value = withTiming(isExpanded ? 144 : 0, { duration: 300 });
    }, [isExpanded]);

    const animatedStyle = useAnimatedStyle(() => ({
        height: height.value,
        overflow: 'hidden',
    }));

    return (
        <View style={styles.projectGroup}>
            {/* Project Icon */}
            <TouchableOpacity
                style={[styles.projectIcon, isExpanded && styles.activeProject]}
                onPress={() => toggleProject(project.id)}
            >
                {project.icon ? (
                    <Image source={{ uri: project.icon }} style={styles.projectIconParams} />
                ) : (
                    <View style={[styles.avatarPlaceholder, isConnected && { borderColor: '#23a559', borderWidth: 2, borderRadius: 24 }]}>
                        <Text style={styles.avatarText}>{project.name.substring(0, 2).toUpperCase()}</Text>
                    </View>
                )}
            </TouchableOpacity>

            {/* Accordion Content (Sub-Icons) */}
            <Animated.View style={animatedStyle}>
                <View style={styles.subIconsContainer}>
                    <TouchableOpacity
                        style={[styles.modeIcon, activeMode === 'FILES' && styles.activeMode]}
                        onPress={() => setMode('FILES', project.id)}
                    >
                        <FileCode size={20} color={activeMode === 'FILES' ? '#fff' : '#b5bac1'} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.modeIcon, activeMode === 'CHAT' && styles.activeMode]}
                        onPress={() => setMode('CHAT', project.id)}
                    >
                        <MessageSquare size={20} color={activeMode === 'CHAT' ? '#fff' : '#b5bac1'} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.modeIcon, activeMode === 'GIT' && styles.activeMode]}
                        onPress={() => setMode('GIT', project.id)}
                    >
                        <GitGraph size={20} color={activeMode === 'GIT' ? '#fff' : '#b5bac1'} />
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </View>
    );
};

export default function LeftRail() {
    const { expandedProjectId, toggleProject } = useUIStore();
    const { projects } = useAgentStore();
    const isHomeActive = expandedProjectId === null;

    return (
        <View style={styles.rail}>
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Home/Discord Icon Placeholder */}
                <TouchableOpacity
                    style={[styles.homeIcon, isHomeActive && styles.activeHome]}
                    onPress={() => toggleProject(null)}
                >
                    <Text style={{ color: '#fff', fontWeight: 'bold' }}>AI</Text>
                </TouchableOpacity>

                <View style={styles.divider} />

                {projects.map(p => (
                    <AccordionItem key={p.id} project={p} />
                ))}

                <TouchableOpacity
                    style={styles.addBtn}
                    onPress={() => require('expo-router').router.push('/add-project')}
                >
                    <Plus size={24} color="#23a559" />
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    rail: {
        width: 72,
        backgroundColor: '#1e1e1e',
        borderRightWidth: 1,
        borderRightColor: '#000',
    },
    scrollContent: {
        alignItems: 'center',
        paddingVertical: 12,
        gap: 8,
    },
    homeIcon: {
        width: 48,
        height: 48,
        borderRadius: 24, // Circle by default
        backgroundColor: '#313338',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    activeHome: {
        borderRadius: 16, // Squircle when active
        backgroundColor: '#5865f2',
    },
    divider: {
        width: 32,
        height: 2,
        backgroundColor: '#35363c',
        marginBottom: 8,
    },
    projectGroup: {
        alignItems: 'center',
        marginBottom: 8,
    },
    projectIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#313338',
    },
    activeProject: {
        borderRadius: 16, // Discord squircle effect
        backgroundColor: '#5865f2',
    },
    avatarPlaceholder: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center'
    },
    avatarText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14
    },
    projectIconParams: {
        width: 48,
        height: 48,
        borderRadius: 24,
    },
    subIconsContainer: {
        alignItems: 'center',
        paddingTop: 8,
        gap: 8,
        paddingBottom: 8,
    },
    modeIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    activeMode: {
        backgroundColor: '#3f4147',
    },
    addBtn: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#313338',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#23a559',
        borderStyle: 'dashed'
    }
});
