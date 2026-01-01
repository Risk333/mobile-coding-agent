import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, MoreVertical } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function FileViewerScreen() {
    const router = useRouter();
    const { name } = useLocalSearchParams();
    const insets = useSafeAreaInsets();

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

            {/* Mock Code Viewer */}
            <View style={styles.content}>
                <Text style={styles.code}>// Viewing content of: {name}</Text>
                <Text style={styles.code}>// TODO: Fetch real file content</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1e1e1e',
    },
    header: {
        height: 48,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    backBtn: {
        marginRight: 12,
    },
    title: {
        flex: 1,
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
        padding: 16,
    },
    code: {
        color: '#b5bac1',
        fontFamily: 'monospace',
    }
});
