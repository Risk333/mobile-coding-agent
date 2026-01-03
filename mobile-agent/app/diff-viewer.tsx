import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, MoreHorizontal } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DiffBlock from '../components/DeepScreens/DiffBlock';
import { useDataStore } from '../store/dataStore';

export default function DiffViewerScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { filename, status, commit } = useLocalSearchParams<{ filename: string, status: string, commit: string }>();
    const { fetchDiff, diffCache, loadingPaths } = useDataStore();

    const safeFilename = filename || 'unknown.ts';
    const safeStatus = status || 'M';
    const safeCommit = commit || '';
    const cacheKey = `${safeCommit}:${safeFilename}`;

    useEffect(() => {
        if (safeFilename && safeCommit) {
            fetchDiff(safeFilename, safeCommit);
        }
    }, [safeFilename, safeCommit]);

    const isLoading = loadingPaths[cacheKey];
    const diffData = diffCache[cacheKey];

    // Default to empty strings if loading or not found (prevents crash, relies on indicator)
    const oldCode = diffData?.oldCode || '';
    const newCode = diffData?.newCode || '';

    const getStatusColor = (s: string) => {
        switch (s) {
            case 'A': return '#2ecc71';
            case 'D': return '#ff6b6b';
            case 'M': return '#e6a23c';
            default: return '#b5bac1';
        }
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft color="#fff" size={24} />
                </TouchableOpacity>
                <View style={[styles.statusBadge, { borderColor: getStatusColor(safeStatus) }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(safeStatus) }]}>{safeStatus}</Text>
                </View>
                <Text style={styles.title} numberOfLines={1}>{safeFilename}</Text>
                <TouchableOpacity>
                    <MoreHorizontal color="#fff" size={24} />
                </TouchableOpacity>
            </View>

            <View style={styles.content}>
                {isLoading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#5865f2" />
                        <Text style={styles.loadingText}>Fetching Diff...</Text>
                    </View>
                ) : (
                    <DiffBlock oldCode={oldCode} newCode={newCode} />
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0d1117', // Match DiffBlock
    },
    header: {
        height: 48,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#30363d',
        backgroundColor: '#0d1117',
    },
    backBtn: { marginRight: 12 },
    title: {
        flex: 1,
        color: '#e6edf3',
        fontSize: 14,
        fontWeight: 'bold',
        fontFamily: 'monospace',
    },
    statusBadge: {
        borderWidth: 1,
        borderRadius: 4,
        paddingHorizontal: 4,
        paddingVertical: 1,
        marginRight: 8,
    },
    statusText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingText: {
        color: '#8b949e',
        marginTop: 12,
        fontSize: 14,
    }
});
