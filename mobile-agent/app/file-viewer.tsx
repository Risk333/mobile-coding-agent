import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, MoreVertical } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect } from 'react';
import CodeBlock from '../components/DeepScreens/CodeBlock';
import { useDataStore } from '../store/dataStore';

const getLanguageFromExt = (filename: string): string => {
    if (!filename) return 'javascript';
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
        case 'ts': case 'tsx': return 'typescript';
        case 'js': case 'jsx': return 'javascript';
        case 'py': return 'python';
        case 'sh': return 'bash';
        case 'json': return 'json';
        case 'md': return 'markdown';
        default: return 'javascript';
    }
};

export default function FileViewerScreen() {
    const router = useRouter();
    // Use 'path' as the primary key. 'name' is for display.
    const { name, path } = useLocalSearchParams<{ name: string, path: string }>();
    const insets = useSafeAreaInsets();

    // Store Integration
    const readFile = useDataStore((state) => state.readFile);
    const fileContent = useDataStore((state) => state.openFiles[path]);
    const isLoading = useDataStore((state) => state.loadingPaths[path]);

    useEffect(() => {
        if (path && !fileContent) {
            readFile(path);
        }
    }, [path, fileContent, readFile]);

    const language = getLanguageFromExt(name || '');

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Custom Top Bar */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft color="#fff" size={24} />
                </TouchableOpacity>
                <Text style={styles.title} numberOfLines={1}>{name || path}</Text>
                <TouchableOpacity>
                    <MoreVertical color="#fff" size={24} />
                </TouchableOpacity>
            </View>

            {/* Code Viewer */}
            <View style={styles.content}>
                {isLoading && !fileContent ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#5865f2" />
                        <Text style={styles.loadingText}>Fetching Content...</Text>
                    </View>
                ) : (
                    <CodeBlock
                        code={fileContent || '// Empty file or failed to load.'}
                        language={language}
                        showLineNumbers={true}
                    />
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0d1117', // Match GitHub Dark Dimmed of CodeBlock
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
    backBtn: {
        marginRight: 12,
    },
    title: {
        flex: 1,
        color: '#e6edf3',
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'monospace', // Tech feel
    },
    content: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: '#8b949e',
        marginTop: 12,
        fontFamily: 'monospace',
    }
});
