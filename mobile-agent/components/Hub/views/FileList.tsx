import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import FileSystemItem from './FileSystemItem';
import { useDataStore } from '../../../store/dataStore';

const FileList = ({ rootPath = '.' }: { rootPath?: string }) => {
    const { fileTree, fetchDirectory, loadingPaths } = useDataStore();
    const rootFiles = fileTree[rootPath];
    const isLoading = loadingPaths[rootPath];

    useEffect(() => {
        fetchDirectory(rootPath);
    }, [rootPath]);

    return (
        <View style={styles.listView}>
            <Text style={styles.header}>EXPLORER</Text>

            {/* Loading Indicator */}
            {isLoading && !rootFiles && (
                <ActivityIndicator size="small" color="#5865f2" style={{ alignSelf: 'flex-start', marginLeft: 8 }} />
            )}

            {/* List */}
            {rootFiles && rootFiles.map((node) => (
                <FileSystemItem key={node.path} node={node} />
            ))}

            {/* Empty State */}
            {!isLoading && (!rootFiles || rootFiles.length === 0) && (
                <Text style={styles.emptyText}>No files found.</Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    listView: {
        gap: 2,
    },
    header: {
        color: '#8b949e',
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 8,
        marginLeft: 8,
    },
    emptyText: {
        color: '#484f58',
        fontStyle: 'italic',
        marginLeft: 8,
    }
});

export default FileList;
