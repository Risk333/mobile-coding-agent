import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Folder, FileCode, ChevronRight, ChevronDown } from 'lucide-react-native';
import { useUIStore } from '../../../store/uiStore';
import { useDataStore, FileNode } from '../../../store/dataStore';

const FileSystemItem = ({ node, level = 0 }: { node: FileNode, level?: number }) => {
    const router = useRouter();
    const { expandedPaths, toggleFileNode } = useUIStore();
    const { fileTree, fetchDirectory, loadingPaths } = useDataStore();

    // Expansion State
    const isExpanded = expandedPaths[node.path] || false;
    // Loading State
    const isLoading = loadingPaths[node.path] || false;
    // Children from Store (Flat Map)
    const children = fileTree[node.path];

    const handlePress = () => {
        if (node.type === 'dir') {
            toggleFileNode(node.path);
            // Lazy Load: If expanding and no children, fetch.
            if (!isExpanded && !children) {
                fetchDirectory(node.path);
            }
        } else {
            router.push({ pathname: '/file-viewer', params: { name: node.name, path: node.path } });
        }
    };

    return (
        <View>
            <TouchableOpacity
                style={[styles.itemRow, { paddingLeft: level * 16 }]}
                onPress={handlePress}
            >
                <View style={styles.iconContainer}>
                    {node.type === 'dir' ? (
                        <>
                            {isExpanded ? <ChevronDown size={14} color="#8b949e" /> : <ChevronRight size={14} color="#8b949e" />}
                            <Folder size={18} color={isExpanded ? "#58a6ff" : "#8b949e"} style={styles.typeIcon} />
                        </>
                    ) : (
                        <>
                            <View style={{ width: 14 }} />
                            <FileCode size={18} color="#e6edf3" style={styles.typeIcon} />
                        </>
                    )}
                </View>

                <Text style={[styles.itemText, node.type === 'dir' && styles.folderText]} numberOfLines={1}>
                    {node.name}
                </Text>

                {isLoading && <ActivityIndicator size="small" color="#5865f2" style={{ marginLeft: 'auto', marginRight: 8 }} />}
            </TouchableOpacity>

            {/* Recursive Children */}
            {isExpanded && (
                <View>
                    {children ? (
                        children.map((child) => (
                            <FileSystemItem
                                key={child.path}
                                node={child}
                                level={level + 1}
                            />
                        ))
                    ) : (
                        // If expanded but no children and not loading (or loading initial), show nothing or loading
                        null
                    )}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 6,
        height: 32,
    },
    iconContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 6,
        width: 36, // Fixed width for alignment
    },
    typeIcon: {
        marginLeft: 4,
    },
    itemText: {
        color: '#8b949e',
        fontSize: 14,
        fontFamily: 'monospace',
        flex: 1,
    },
    folderText: {
        color: '#e6edf3',
        fontWeight: 'bold',
    },
});

export default FileSystemItem;
