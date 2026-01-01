import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Folder, FileCode } from 'lucide-react-native';
import { useUIStore } from '../../../store/uiStore';
import { FileNode } from '../../../types/ui';

const FileSystemItem = ({ node, level = 0, parentPath = '' }: { node: FileNode, level?: number, parentPath?: string }) => {
    const router = useRouter();
    const { expandedPaths, toggleFileNode } = useUIStore();

    // Construct unique path key
    const currentPath = parentPath ? `${parentPath}/${node.name}` : node.name;
    const isExpanded = expandedPaths[currentPath] || false;

    const handlePress = () => {
        if (node.isFolder) {
            toggleFileNode(currentPath);
        } else {
            router.push({ pathname: '/file-viewer', params: { name: node.name } });
        }
    };

    return (
        <View>
            <TouchableOpacity
                style={[styles.itemRow, { paddingLeft: level * 16 }]}
                onPress={handlePress}
            >
                {node.isFolder ? (
                    <Folder size={18} color={isExpanded ? "#fff" : "#b5bac1"} />
                ) : (
                    <FileCode size={18} color="#5865f2" />
                )}
                <Text style={[styles.itemText, node.isFolder && styles.folderText]}>
                    {node.name}
                </Text>
            </TouchableOpacity>

            {/* Recursive Children */}
            {isExpanded && node.children && (
                <View>
                    {node.children.map((child, idx) => (
                        <FileSystemItem
                            key={idx}
                            node={child}
                            level={level + 1}
                            parentPath={currentPath}
                        />
                    ))}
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
        gap: 8,
    },
    itemText: {
        color: '#b5bac1',
        fontSize: 16,
        fontFamily: 'monospace',
    },
    folderText: {
        color: '#fff',
        fontWeight: 'bold',
    },
});

export default FileSystemItem;
