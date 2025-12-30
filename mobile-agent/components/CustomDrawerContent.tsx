import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import { Folder, FileCode, FileText, ChevronRight, ChevronDown, File } from 'lucide-react-native';

// --- Types ---
interface FileSystemNode {
    id: string;
    name: string;
    type: 'folder' | 'file';
    children?: FileSystemNode[];
}

// --- Dummy Data ---
const DUMMY_FS: FileSystemNode = {
    id: 'root',
    name: 'MOBILE-AGENT',
    type: 'folder',
    children: [
        {
            id: 'src',
            name: 'src',
            type: 'folder',
            children: [
                { id: 'c1', name: 'chat_interface.tsx', type: 'file' },
                { id: 'c2', name: 'git_history.log', type: 'file' },
                { id: 'c3', name: 'utils.ts', type: 'file' },
            ],
        },
        { id: 'p1', name: 'package.json', type: 'file' },
        { id: 'r1', name: 'README.md', type: 'file' },
    ],
};

// --- Recursive Component ---
const FileTreeNode = ({ node, depth = 0 }: { node: FileSystemNode; depth?: number }) => {
    const [isExpanded, setIsExpanded] = useState(true);

    // Helper to determine icon
    const getIcon = () => {
        if (node.type === 'folder') return <Folder size={16} color="#b5bac1" />;
        if (node.name.endsWith('.tsx') || node.name.endsWith('.ts')) return <FileCode size={16} color="#5865f2" />;
        if (node.name.endsWith('.log') || node.name.endsWith('.md')) return <FileText size={16} color="#b5bac1" />;
        return <File size={16} color="#b5bac1" />;
    };

    const handlePress = () => {
        if (node.type === 'folder') {
            setIsExpanded(!isExpanded);
        } else {
            // User requested "don't do anything currently" for files
            console.log(`Clicked file: ${node.name}`);
        }
    };

    return (
        <View>
            <TouchableOpacity
                style={[styles.row, { paddingLeft: 8 + depth * 16 }]}
                onPress={handlePress}
                activeOpacity={0.7}
            >
                <View style={styles.iconContainer}>
                    {node.type === 'folder' ? (
                        isExpanded ? <ChevronDown size={14} color="#b5bac1" /> : <ChevronRight size={14} color="#b5bac1" />
                    ) : <View style={{ width: 14 }} />}
                </View>

                {getIcon()}
                <Text style={[styles.label, node.type === 'folder' && styles.folderLabel]}>{node.name}</Text>
            </TouchableOpacity>

            {node.type === 'folder' && isExpanded && node.children && (
                <View>
                    {node.children.map((child) => (
                        <FileTreeNode key={child.id} node={child} depth={depth + 1} />
                    ))}
                </View>
            )}
        </View>
    );
};

// --- Main Drawer Component ---
export function CustomDrawerContent(props: any) {
    return (
        <DrawerContentScrollView {...props} style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>EXPLORER</Text>
            </View>

            <View style={styles.section}>
                {/* We treat the root as just another node, starting at depth 0 */}
                <FileTreeNode node={DUMMY_FS} depth={0} />
            </View>
        </DrawerContentScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#2b2d31',
        flex: 1,
    },
    header: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#1e1e1e',
        marginBottom: 8,
    },
    headerTitle: {
        color: '#b5bac1',
        fontSize: 12,
        fontWeight: 'bold',
    },
    section: {
        flex: 1,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 4,
        height: 28,
    },
    iconContainer: {
        width: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 4,
    },
    label: {
        color: '#b5bac1',
        fontSize: 14,
        marginLeft: 6,
        fontFamily: 'monospace', // Gives it a more code-like feel
    },
    folderLabel: {
        color: '#fff',
        fontWeight: 'bold',
    },
});
