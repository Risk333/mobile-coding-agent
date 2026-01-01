import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import FileSystemItem from './FileSystemItem';
import { FileNode } from '../../../types/ui';

const FileList = ({ data }: { data: FileNode[] }) => (
    <View style={styles.listView}>
        <Text style={styles.header}>EXPLORER</Text>
        {data.map((node, idx) => (
            <FileSystemItem key={idx} node={node} />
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
    }
});

export default FileList;
