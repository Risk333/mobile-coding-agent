import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, MoreHorizontal } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DiffBlock from '../components/DeepScreens/DiffBlock';

// Mock content generator since we don't have a real git backend yet
const getMockData = (filename: string, status: string) => {
    const baseContent = `import React from 'react';
import { View, Text } from 'react-native';

export const Helper = () => {
    const value = 100;
    return <View><Text>{value}</Text></View>;
};`;

    if (status === 'A') {
        return { oldCode: '', newCode: baseContent };
    }
    if (status === 'D') {
        return { oldCode: baseContent, newCode: '' };
    }

    // Modification (M)
    const newContent = baseContent.replace('const value = 100;', 'const value = 200; // Updated value');
    return { oldCode: baseContent, newCode: newContent };
};

export default function DiffViewerScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { filename, status } = useLocalSearchParams<{ filename: string, status: string }>();

    const safeFilename = filename || 'unknown.ts';
    const safeStatus = status || 'M';

    // In a real app, these would come from params or a query
    const { oldCode, newCode } = getMockData(safeFilename, safeStatus);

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
                <DiffBlock oldCode={oldCode} newCode={newCode} />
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
});
