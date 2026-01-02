import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, MoreVertical } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CodeBlock from '../components/DeepScreens/CodeBlock';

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
    const { name, content } = useLocalSearchParams<{ name: string, content: string }>();
    const insets = useSafeAreaInsets();

    const language = getLanguageFromExt(name || '');
    // Fallback content if none provided (for testing from Hub)
    const displayContent = content || `// No content loaded for ${name}\n// Use Agent to fetch real content.`;

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Custom Top Bar */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft color="#fff" size={24} />
                </TouchableOpacity>
                <Text style={styles.title}>{name}</Text>
                <TouchableOpacity>
                    <MoreVertical color="#fff" size={24} />
                </TouchableOpacity>
            </View>

            {/* Code Viewer */}
            <View style={styles.content}>
                <CodeBlock
                    code={displayContent}
                    language={language}
                    showLineNumbers={true}
                />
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
    }
});
