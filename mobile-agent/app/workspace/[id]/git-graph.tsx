import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { GitCommit, ChevronLeft } from 'lucide-react-native';
import { useNavigation, useRouter } from 'expo-router';
import { useEffect } from 'react';

const COMMITS = [
    { hash: 'a1b2c3d', message: 'feat: add chat ui', author: 'Ravih', time: '2m ago' },
    { hash: 'e5f6g7h', message: 'chore: init project', author: 'Ravih', time: '1h ago' },
];

export default function GitGraphScreen() {
    const navigation = useNavigation();
    const router = useRouter();

    useEffect(() => {
        navigation.setOptions({
            headerLeft: () => (
                <TouchableOpacity style={{ marginLeft: 16 }} onPress={() => router.back()}>
                    <ChevronLeft color="#fff" size={24} />
                </TouchableOpacity>
            ),
        });
    }, [navigation, router]);
    return (
        <View style={styles.container}>
            <Text style={styles.header}>Git Graph</Text>
            <ScrollView contentContainerStyle={styles.list}>
                {COMMITS.map((c, i) => (
                    <View key={c.hash} style={styles.row}>
                        <View style={styles.timeline}>
                            <View style={styles.line} />
                            <View style={[styles.dot, i === 0 && styles.activeDot]} />
                        </View>
                        <View style={styles.card}>
                            <Text style={styles.msg}>{c.message}</Text>
                            <View style={styles.meta}>
                                <GitCommit size={14} color="#b5bac1" />
                                <Text style={styles.hash}>{c.hash}</Text>
                                <Text style={styles.author}>{c.author} • {c.time}</Text>
                            </View>
                        </View>
                    </View>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1e1e1e',
        padding: 16,
    },
    header: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 24,
    },
    list: {
        gap: 0,
    },
    row: {
        flexDirection: 'row',
        height: 80,
    },
    timeline: {
        width: 24,
        alignItems: 'center',
    },
    line: {
        width: 2,
        backgroundColor: '#40444b',
        position: 'absolute',
        top: 0,
        bottom: 0,
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#b5bac1',
        marginTop: 6,
        zIndex: 1,
        borderWidth: 2,
        borderColor: '#1e1e1e',
    },
    activeDot: {
        backgroundColor: '#5865f2',
        width: 12,
        height: 12,
        marginTop: 5,
    },
    card: {
        flex: 1,
        backgroundColor: '#2b2d31',
        borderRadius: 6,
        padding: 12,
        marginLeft: 12,
        marginBottom: 16,
        justifyContent: 'center',
    },
    msg: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
    meta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    hash: {
        color: '#72767d',
        fontFamily: 'monospace',
        fontSize: 12,
    },
    author: {
        color: '#b5bac1',
        fontSize: 12,
    },
});
