import { View, Text, TouchableOpacity, StyleSheet, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Info, Send } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlatList } from 'react-native';
import { useState, useRef, useEffect } from 'react';

import { useAgentStore } from '../store/agentStore';
import { useUIStore } from '../store/uiStore';
import MessageBubble from '../components/DeepScreens/MessageBubble';

export default function ChatScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const params = useLocalSearchParams<{ channelId?: string, projectName?: string }>();
    const [text, setText] = useState('');
    const listRef = useRef<FlatList>(null);

    // Store Hooks
    const activeProjectId = useUIStore(s => s.expandedProjectId);
    const storeChannel = useUIStore(s => s.getChannel(activeProjectId || ''));

    // Priority: Route Param -> Store State -> Default
    const activeChannel = params.channelId || storeChannel || 'general';

    const { messages, sendMessage, status } = useAgentStore();

    // Filter messages for current channel
    const channelMessages = messages.filter(m => {
        const msgChannel = m.channelId || 'general';
        return msgChannel === activeChannel;
    });

    // Auto-scroll on new message
    useEffect(() => {
        if (channelMessages.length > 0) {
            setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
        }
    }, [channelMessages.length]);

    const handleSend = () => {
        if (!text.trim()) return;
        sendMessage(text, activeChannel);
        setText('');
    };

    const renderItem = ({ item }: { item: any }) => (
        <MessageBubble
            text={item.text}
            sender={item.sender}
            timestamp={item.timestamp}
        />
    );

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft color="#fff" size={24} />
                </TouchableOpacity>
                <Text style={styles.title}>
                    {params.projectName ? `${params.projectName} # ${activeChannel}` : `# ${activeChannel}`}
                </Text>
                <View style={[styles.statusIndicator, { backgroundColor: status === 'connected' ? '#2ecc71' : '#e6a23c' }]} />
                <TouchableOpacity>
                    <Info color="#fff" size={24} />
                </TouchableOpacity>
            </View>

            <View style={styles.content}>
                <FlatList
                    ref={listRef}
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
    statusIndicator: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 12,
    },
    content: {
        flex: 1,
        paddingHorizontal: 16,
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
});
