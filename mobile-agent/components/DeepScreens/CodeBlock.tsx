import React, { useMemo } from 'react';
import { Text, StyleSheet, ScrollView, View, TextStyle } from 'react-native';

// Standard Import
import Prism from 'prismjs';

// HACK: Expose Prism to global scope because some Prism components (like clike) 
// expect 'Prism' to be globally available or try to require it and might get a distinct instance.
(global as any).Prism = Prism;

// Order matters! Dependencies must be loaded first.
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-bash';

// Custom One Dark / GitHub Dark inspired theme
const theme: Record<string, string> = {
    'comment': '#6a737d',
    'prolog': '#6a737d',
    'doctype': '#6a737d',
    'cdata': '#6a737d',
    'punctuation': '#79b8ff',
    'namespace': '#f1f8ff',
    'property': '#79b8ff',
    'tag': '#85e89d',
    'boolean': '#56d364',
    'number': '#56d364',
    'constant': '#79b8ff',
    'symbol': '#79b8ff',
    'deleted': '#ff6b6b',
    'selector': '#85e89d',
    'attr-name': '#b392f0',
    'string': '#9ecbff',
    'char': '#9ecbff',
    'builtin': '#b392f0',
    'url': '#9ecbff',
    'inserted': '#2ecc71',
    'atrule': '#f97583',
    'attr-value': '#9ecbff',
    'keyword': '#f97583',
    'function': '#b392f0',
    'class-name': '#f1f8ff',
    'regex': '#9ecbff',
    'important': '#f97583',
    'variable': '#ffab70',
    'bold': '#f1f8ff', // mimicking fontWeight
    'italic': '#f1f8ff', // mimicking fontStyle
};

interface CodeBlockProps {
    code: string;
    language?: string;
    showLineNumbers?: boolean;
}

const CodeBlock = ({ code, language = 'javascript', showLineNumbers = true }: CodeBlockProps) => {
    // 1. Tokenize Code using Prism
    const tokens = useMemo(() => {
        const grammar = Prism.languages[language] || Prism.languages.javascript;
        return Prism.tokenize(code, grammar);
    }, [code, language]);

    // 2. Recursive Renderer for nested tokens
    const renderToken = (token: string | Prism.Token, key: string): React.ReactNode => {
        if (typeof token === 'string') {
            return <Text key={key} style={styles.text}>{token}</Text>;
        }

        const color = theme[token.type] || '#e6edf3'; // Default text color
        const style: TextStyle = { color: color };

        // Handle nested content (e.g. inside a generic token)
        if (Array.isArray(token.content)) {
            return (
                <Text key={key} style={style}>
                    {token.content.map((t, i) => renderToken(t, `${key}-${i}`))}
                </Text>
            );
        }

        return <Text key={key} style={style}>{token.content.toString()}</Text>;
    };

    // 3. Line Number Generation
    const lines = code.split('\n');

    return (
        <ScrollView horizontal style={styles.container} contentContainerStyle={styles.horizontalContent}>
            <ScrollView style={styles.innerVertical} contentContainerStyle={styles.innerVerticalContent}>
                <View style={styles.codeContainer}>
                    {showLineNumbers && (
                        <View style={styles.lineNumberContainer}>
                            {lines.map((_, i) => (
                                <Text key={i} style={styles.lineNumber}>{i + 1}</Text>
                            ))}
                        </View>
                    )}
                    <View style={styles.codeTextContainer}>
                        <Text style={styles.codeBase}>
                            {tokens.map((token: any, i: number) => renderToken(token, `root-${i}`))}
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0d1117', // GitHub Dimmed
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
    codeContainer: {
        flexDirection: 'row',
        paddingVertical: 16,
        paddingRight: 16, // Add padding to end of horizontal scroll
    },
    lineNumberContainer: {
        paddingHorizontal: 12,
        borderRightWidth: 1,
        borderRightColor: '#30363d',
        alignItems: 'flex-end',
        marginRight: 12,
        backgroundColor: '#0d1117',
    },
    lineNumber: {
        color: '#484f58',
        fontFamily: 'monospace',
        fontSize: 12,
        lineHeight: 20, // Must match codeBase lineHeight
    },
    codeTextContainer: {
        flex: 1,
        paddingRight: 16,
    },
    codeBase: {
        color: '#e6edf3',
        fontFamily: 'monospace',
        fontSize: 12,
        lineHeight: 20,
    },
    text: {
        color: '#e6edf3',
    }
});

export default CodeBlock;
