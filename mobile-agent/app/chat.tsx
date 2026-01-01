import { View, Text, TouchableOpacity, StyleSheet, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Info, Send } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAgentStore } from '../store/agentStore';
import { useUIStore } from '../store/uiStore';
import { useEffect, useState, useRef } from 'react';
import { FlatList } from 'react-native';

export default function ChatScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [text, setText] = useState('');

    // Store Hooks
    const activeProjectId = useUIStore(s => s.expandedProjectId);
    const activeChannel = useUIStore(s => s.getChannel(activeProjectId || ''));

    const { messages, sendMessage, connectToProject, status } = useAgentStore();

    // Filter messages for current channel (defaulting 'general' if undefined in msg)
    const channelMessages = messages.filter(m => {
        const msgChannel = m.channelId || 'general';
        return msgChannel === activeChannel;
    });

    // NOTE: Auto-connection logic moved to Add Project or user Manual Connect
    // useEffect(() => {
    //     if (activeProjectId) {
    //         connectToProject(activeProjectId);
    //     }
    // }, [activeProjectId]);

    const handleSend = () => {
        if (!text.trim()) return;
        sendMessage(text, activeChannel);
        setText('');
    };

    const renderItem = ({ item }: { item: any }) => {
        const isUser = item.sender === 'user';
        return (
            <View style={[
                styles.bubble,
                isUser ? styles.bubbleUser : styles.bubbleAgent
            ]}>
                <Text style={styles.bubbleText}>{item.text}</Text>
                <Text style={styles.timestamp}>{new Date(item.timestamp).toLocaleTimeString()}</Text>
            </View>
        );
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft color="#fff" size={24} />
                </TouchableOpacity>
                <Text style={styles.title}>
                    {status === 'connected' ? `# ${activeChannel} (Connected)` : `# ${activeChannel} (Connecting...)`}
                </Text>
                <TouchableOpacity>
                    <Info color="#fff" size={24} />
                </TouchableOpacity>
            </View>

            <View style={styles.content}>
                <FlatList
                    data={channelMessages}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={{ paddingVertical: 16 }}
                />
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                    <TextInput
                        style={styles.input}
                        placeholder={`Message #${activeChannel}`}
                        placeholderTextColor="#72767d"
                        value={text}
                        onChangeText={setText}
                        onSubmitEditing={handleSend}
                    />
                    <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
                        <Send size={20} color="#fff" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#313338',
    },
    header: {
        height: 48,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#26272d',
        backgroundColor: '#313338',
    },
    backBtn: { marginRight: 12 },
    title: {
        flex: 1,
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
        padding: 16,
        justifyContent: 'flex-end',
    },
    footer: {
        padding: 16,
        backgroundColor: '#2b2d31',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    input: {
        flex: 1,
        backgroundColor: '#383a40',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 10,
        color: '#fff',
    },
    sendBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#5865f2',
        alignItems: 'center',
        justifyContent: 'center',
    },
    bubble: {
        maxWidth: '80%',
        padding: 12,
        borderRadius: 16,
        marginBottom: 8,
    },
    bubbleUser: {
        alignSelf: 'flex-end',
        backgroundColor: '#5865f2',
    },
    bubbleAgent: {
        alignSelf: 'flex-start',
        backgroundColor: '#404249',
    },
    bubbleText: {
        color: '#fff',
        fontSize: 16,
    },
    timestamp: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 10,
        marginTop: 4,
        alignSelf: 'flex-end'
    }
});
