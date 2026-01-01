import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { GitCommit } from 'lucide-react-native';

const CommitItem = ({ msg, hash }: { msg: string, hash: string }) => {
    const router = useRouter();
    return (
        <TouchableOpacity style={styles.commitRow} onPress={() => router.push('/diff-viewer')}>
            <View style={styles.timeline}>
                <View style={styles.line} />
                <View style={styles.dot} />
            </View>
            <View style={styles.commitContent}>
                <Text style={styles.commitMsg}>{msg}</Text>
                <View style={styles.commitMeta}>
                    <GitCommit size={12} color="#b5bac1" />
                    <Text style={styles.hash}>{hash}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const CommitList = ({ data }: { data: { msg: string, hash: string }[] }) => (
    <View style={styles.listView}>
        <Text style={styles.header}>HISTORY</Text>
        {data.map((commit, idx) => (
            <CommitItem key={idx} msg={commit.msg} hash={commit.hash} />
        ))}
    </View>
);

const styles = StyleSheet.create({
    listView: {
        gap: 4,
    },
    header: {
        color: '#b5bac1',
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    commitRow: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    timeline: {
        width: 20,
        alignItems: 'center',
    },
    line: {
        width: 2,
        flex: 1,
        backgroundColor: '#3f4147',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#b5bac1',
        position: 'absolute',
        top: 6,
    },
    commitContent: {
        flex: 1,
        marginLeft: 8,
        backgroundColor: '#1e1e1e',
        padding: 12,
        borderRadius: 8,
    },
    commitMsg: {
        color: '#fff',
        fontWeight: '600',
        marginBottom: 4,
    },
    commitMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    hash: {
        color: '#b5bac1',
        fontSize: 12,
        fontFamily: 'monospace',
    },
});

export default CommitList;
