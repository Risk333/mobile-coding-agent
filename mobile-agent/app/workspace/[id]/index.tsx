import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation, useRouter, useLocalSearchParams } from 'expo-router';
import { GitGraph, Send, ChevronLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAgentStore } from '../../../store/agentStore';
import { Message } from '../../../types';

export default function ChatScreen() {
    const navigation = useNavigation();
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const [text, setText] = useState('');
    const insets = useSafeAreaInsets();

    // Use Store Actions only - No direct AgentClient usage
    const { messages, projects, status, connectToProject, disconnect, sendMessage } = useAgentStore();

    // Find project for Name display
    const project = projects.find(p => p.id === id);

    // Connect on Mount
    useEffect(() => {
        if (!id) return;

        // Ensure ID is string
        const projectId = Array.isArray(id) ? id[0] : id;
        connectToProject(projectId);

        return () => {
            console.log("Unmounting Chat, disconnecting...");
            disconnect();
        };
    }, [id]);

    // Configure Header
    useEffect(() => {
        navigation.setOptions({
            headerTitle: project ? project.name : 'Workspace',
            headerSubtitle: status,
            headerLeft: () => (
                <TouchableOpacity style={{ marginLeft: 16 }} onPress={() => router.dismissAll()}>
                    <ChevronLeft color="#fff" size={24} />
                </TouchableOpacity>
            ),
            headerRight: () => (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 15, marginRight: 16 }}>
                    {/* Status Dot */}
                    <View style={{
                        width: 10, height: 10, borderRadius: 5,
                        backgroundColor: status === 'connected' ? '#43b581' : '#faa61a'
                    }} />
                    <TouchableOpacity onPress={() => router.push(`/workspace/${id}/git-graph`)}>
                        <GitGraph color="#fff" size={24} />
                    </TouchableOpacity>
                </View>
            ),
        });
    }, [navigation, router, id, project, status]);

    const handleSend = () => {
        if (!text.trim()) return;
        sendMessage(text);
        setText('');
    };

    const renderItem = ({ item }: { item: Message }) => (
        <View style={[styles.bubble, item.sender === 'agent' ? styles.agent : styles.user]}>
            <Text style={styles.text}>{item.text}</Text>
        </View>
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={messages}
                keyExtractor={item => item.id}
                renderItem={renderItem}
                contentContainerStyle={[styles.list, { paddingBottom: 20 }]}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                    <TextInput
                        style={styles.input}
                        placeholder="Type instruction..."
                        placeholderTextColor="#72767d"
                        value={text}
                        onChangeText={setText}
                        onSubmitEditing={handleSend}
                    />
                    <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
                        <Send color="#fff" size={20} />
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
    list: {
        padding: 16,
        gap: 12,
    },
    bubble: {
        padding: 12,
        borderRadius: 12,
        maxWidth: '80%',
    },
    agent: {
        alignSelf: 'flex-start',
        backgroundColor: '#383a40',
        borderBottomLeftRadius: 0,
    },
    user: {
        alignSelf: 'flex-end',
        backgroundColor: '#5865f2',
        borderBottomRightRadius: 0,
    },
    text: {
        color: '#fff',
        fontSize: 15,
    },
    footer: {
        padding: 16,
        backgroundColor: '#2b2d31',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderTopWidth: 1,
        borderTopColor: '#1e1e1e',
    },
    input: {
        flex: 1,
        backgroundColor: '#383a40',
        color: '#fff',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 10,
        fontSize: 15,
    },
    sendBtn: {
        backgroundColor: '#5865f2',
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
