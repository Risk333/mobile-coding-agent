import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import * as Diff from 'diff';

interface DiffBlockProps {
    oldCode: string;
    newCode: string;
    language?: string;
}

const DiffBlock = ({ oldCode, newCode }: DiffBlockProps) => {
    // 1. Generate Diff (Lines)
    const diffLines = useMemo(() => {
        // Use jsdiff to compute line-by-line differences
        const changes = Diff.diffLines(oldCode, newCode);
        return changes;
    }, [oldCode, newCode]);

    let lineNumberOld = 1;
    let lineNumberNew = 1;

    // 2. Render each chunk
    return (
        <ScrollView horizontal style={styles.container} contentContainerStyle={styles.horizontalContent}>
            <ScrollView style={styles.innerVertical} contentContainerStyle={styles.innerVerticalContent}>
                <View style={styles.diffContainer}>
                    {diffLines.map((part, index) => {
                        const lines = part.value.replace(/\n$/, '').split('\n');
                        const isAdded = part.added;
                        const isRemoved = part.removed;

                        // GitHub Mobile Style Colors
                        const bg = isAdded ? 'rgba(35, 134, 54, 0.2)' : isRemoved ? 'rgba(218, 54, 51, 0.2)' : 'transparent';
                        const fg = '#e6edf3';

                        return lines.map((line, lineIdx) => {
                            const oldNum = lineNumberOld;
                            const newNum = lineNumberNew;

                            // Increment counters
                            if (!isAdded) lineNumberOld++;
                            if (!isRemoved) lineNumberNew++;

                            // Single Gutter Logic
                            const lineNumToDisplay = isRemoved ? oldNum : newNum;

                            return (
                                <View key={`${index}-${lineIdx}`} style={[styles.lineRow, { backgroundColor: bg }]}>
                                    {/* Single Gutter for Mobile Optimization */}
                                    <View style={styles.gutter}>
                                        <Text style={styles.lineNum}>{lineNumToDisplay}</Text>
                                    </View>

                                    <View style={styles.codeContent}>
                                        <Text style={[styles.text, { color: fg }]}>
                                            {isAdded ? '+ ' : isRemoved ? '- ' : '  '}{line}
                                        </Text>
                                    </View>
                                </View>
                            );
                        });
                    })}
                </View>
            </ScrollView>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        // Match App Background for seamless look
        backgroundColor: '#1e1e1e',
    },
    horizontalContent: {
        flexGrow: 1,
    },
    innerVertical: {
        flex: 1,
        minWidth: '100%',
    },
    innerVerticalContent: {
        flexGrow: 1,
    },
    diffContainer: {
        paddingVertical: 8,
    },
    lineRow: {
        flexDirection: 'row',
        minHeight: 24, // Slightly taller for touch targets
    },
    gutter: {
        width: 40, // Reduced width
        alignItems: 'flex-end',
        paddingRight: 8,
        borderRightWidth: 1,
        borderRightColor: '#30363d',
        opacity: 0.5,
        justifyContent: 'center',
    },
    lineNum: {
        color: '#8b949e',
        fontSize: 11,
        fontFamily: 'monospace',
    },
    codeContent: {
        flex: 1,
        paddingLeft: 8,
        justifyContent: 'center',
    },
    text: {
        fontFamily: 'monospace',
        fontSize: 13, // Readable on mobile
        lineHeight: 20,
    }
});

export default DiffBlock;
