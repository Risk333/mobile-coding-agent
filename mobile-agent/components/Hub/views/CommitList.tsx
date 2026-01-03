import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { GitCommit, User } from 'lucide-react-native';
import { useDataStore } from '../../../store/dataStore';
import { Commit, FileChange } from '../../../types';

const getAvatarColor = (name: string) => {
    const colors = ['#5865f2', '#eb459e', '#fsa553', '#3ba55c', '#ed4245'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
};

const UserAvatar = ({ name }: { name: string }) => {
    // Handling unknown or empty names
    const initial = (name && name[0]) ? name[0].toUpperCase() : '?';
    const bg = name ? getAvatarColor(name) : '#b5bac1';
    return (
        <View style={[styles.avatar, { backgroundColor: bg }]}>
            <Text style={styles.avatarText}>{initial}</Text>
        </View>
    );
};

const CommitItem = ({ msg, hash, author, files }: Commit) => {
    const router = useRouter();
    const [expanded, setExpanded] = useState(false);

    const getStatusColor = (status: 'M' | 'A' | 'D') => {
        switch (status) {
            case 'A': return '#2ecc71'; // Green
            case 'D': return '#ff6b6b'; // Red
            case 'M': return '#faa61a'; // Orange
            default: return '#b5bac1';
        }
    };

    return (
        <View style={styles.itemContainer}>
            <View style={styles.timelineColumn}>
                <View style={styles.line} />
                <View style={[styles.node, expanded && styles.nodeActive]} />
            </View>

            <View style={styles.contentColumn}>
                <TouchableOpacity activeOpacity={0.7} onPress={() => setExpanded(!expanded)} style={styles.headerRow}>
                    <Text style={styles.commitMsg} numberOfLines={1}>{msg}</Text>

                    <View style={styles.metaRow}>
                        <View style={styles.authorBadge}>
                            <UserAvatar name={author} />
                            <Text style={styles.authorName}>{author}</Text>
                        </View>
                        <Text style={styles.dotSeparator}>•</Text>
                        <Text style={styles.hash}>{hash.substring(0, 7)}</Text>
                    </View>
                </TouchableOpacity>

                {expanded && (
                    <View style={styles.filesList}>
                        {files && files.map((file: any, idx: number) => {
                            // Debug log to see legitimate structure from Backend
                            if (idx === 0) console.log('[CommitList] File object:', JSON.stringify(file));

                            const rawPath = file.path || file.name || file.filename || file.file || 'unknown';
                            const displayPath = rawPath.split ? rawPath.split('/').pop() : rawPath;
                            const dirPath = (rawPath.includes && rawPath.includes('/')) ? rawPath.substring(0, rawPath.lastIndexOf('/')) : '';

                            return (
                                <TouchableOpacity
                                    key={idx}
                                    style={styles.fileRow}
                                    activeOpacity={0.7}
                                    onPress={() => router.push({ pathname: '/diff-viewer', params: { filename: rawPath, status: file.status, commit: hash } })}
                                >
                                    <View style={[styles.statusBadge, { borderColor: getStatusColor(file.status) }]}>
                                        <Text style={[styles.statusText, { color: getStatusColor(file.status) }]}>
                                            {file.status}
                                        </Text>
                                    </View>
                                    <Text style={styles.filePath} numberOfLines={1}>
                                        {displayPath}
                                        <Text style={styles.fileDir}> {dirPath}</Text>
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}
            </View>
        </View>
    );
};

const CommitList = () => {
    const { commits, fetchGitHistory } = useDataStore();

    useEffect(() => {
        fetchGitHistory();
    }, []);

    return (
        <View style={styles.listView}>
            <Text style={styles.header}>COMMITS</Text>

            {!commits || commits.length === 0 ? (
                <View style={{ padding: 16 }}>
                    <ActivityIndicator size="small" color="#5865f2" />
                    <Text style={{ color: '#484f58', marginTop: 8, textAlign: 'center' }}>Wait for Git Log...</Text>
                </View>
            ) : (
                commits.map((commit: Commit, idx: number) => (
                    <CommitItem key={idx} {...commit} />
                ))
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    listView: {
        marginTop: 8,
    },
    header: {
        color: '#949ba4',
        fontSize: 11,
        fontWeight: '800',
        marginBottom: 12,
        marginLeft: 4,
        letterSpacing: 0.5,
    },
    itemContainer: {
        flexDirection: 'row',
    },
    timelineColumn: {
        width: 24,
        alignItems: 'center',
    },
    line: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: 2,
        backgroundColor: '#383a40',
        zIndex: 0,
    },
    node: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#2b2d31',
        borderWidth: 2,
        borderColor: '#949ba4',
        marginTop: 6,
        zIndex: 1,
    },
    nodeActive: {
        backgroundColor: '#fff',
        borderColor: '#5865f2',
        width: 12,
        height: 12,
        marginLeft: -1,
    },
    contentColumn: {
        flex: 1,
        paddingLeft: 8,
        paddingBottom: 20,
    },
    headerRow: {
        marginBottom: 4,
    },
    commitMsg: {
        color: '#f2f3f5',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
        lineHeight: 18,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
    },
    authorBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    avatar: {
        width: 16,
        height: 16,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        color: '#fff',
        fontSize: 9,
        fontWeight: 'bold',
    },
    authorName: {
        color: '#b5bac1',
        fontSize: 12,
        fontWeight: '500',
    },
    dotSeparator: {
        color: '#4e5058',
        marginHorizontal: 6,
        fontSize: 10,
    },
    hash: {
        color: '#949ba4',
        fontSize: 11,
        fontFamily: 'monospace',
        backgroundColor: '#2b2d31',
        paddingHorizontal: 4,
        paddingVertical: 1,
        borderRadius: 3,
        overflow: 'hidden',
    },
    filesList: {
        marginTop: 8,
        backgroundColor: '#111214',
        borderRadius: 6,
        padding: 4,
        borderWidth: 1,
        borderColor: '#26272d',
    },
    fileRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 6,
        paddingHorizontal: 8,
        borderRadius: 4,
    },
    statusBadge: {
        width: 16,
        height: 16,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderRadius: 4,
        marginRight: 8,
    },
    statusText: {
        fontSize: 9,
        fontWeight: 'bold',
    },
    filePath: {
        color: '#dbdee1',
        fontSize: 13,
        flex: 1,
    },
    fileDir: {
        color: '#72767d',
        fontSize: 11,
    }
});

export default CommitList;
