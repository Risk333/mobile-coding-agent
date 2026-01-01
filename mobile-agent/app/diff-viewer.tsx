import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Settings } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function DiffViewerScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft color="#fff" size={24} />
                </TouchableOpacity>
                <Text style={styles.title}>Diff: utils.ts</Text>
                <TouchableOpacity>
                    <Settings color="#fff" size={24} />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content}>
                <View style={styles.diffBlock}>
                    <Text style={styles.lineParam}>@@ -12,7 +12,7 @@</Text>
                    <Text style={styles.lineDel}>- const oldVal = 10;</Text>
                    <Text style={styles.lineAdd}>+ const newVal = 20;</Text>
                    <Text style={styles.lineNeu}>  return newVal * 2;</Text>
                </View>
            </ScrollView>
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
    backBtn: { marginRight: 12 },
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
    diffBlock: {
        backgroundColor: '#2b2d31',
        padding: 12,
        borderRadius: 8,
    },
    lineParam: { color: '#888', fontFamily: 'monospace', marginBottom: 4 },
    lineDel: { color: '#ff6b6b', fontFamily: 'monospace', backgroundColor: 'rgba(255, 107, 107, 0.1)' },
    lineAdd: { color: '#2ecc71', fontFamily: 'monospace', backgroundColor: 'rgba(46, 204, 113, 0.1)' },
    lineNeu: { color: '#b5bac1', fontFamily: 'monospace' },
});
