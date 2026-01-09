import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, TextInput, Alert, ScrollView, KeyboardAvoidingView, Platform, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Scan, Keyboard, Server, Key, Hash } from 'lucide-react-native';
import { QRScanner } from '../components/Connection/QRScanner';
import { useAgentStore } from '../store/agentStore';
import { useUIStore } from '../store/uiStore';
import { Project } from '../types';

export default function AddConnectionScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const addProject = useAgentStore((state) => state.addProject);

    const [mode, setMode] = useState<'scan' | 'manual'>('scan');

    // Manual Inputs
    const [sessionInput, setSessionInput] = useState('');
    const [keyInput, setKeyInput] = useState('');
    const [relayInput, setRelayInput] = useState('wss://relay.astralrtc.com');

    // Handle Barcode Scan
    const handleBarCodeScanned = (data: string) => {
        try {
            const payload = JSON.parse(data);
            // Validation matches session.py: { session_id, secret_key, relay_url }
            if (!payload.session_id || !payload.secret_key || !payload.relay_url) {
                throw new Error('Invalid QR Format. Missing fields.');
            }

            const newProject: Project = {
                id: payload.session_id,
                name: `Agent (${payload.session_id.slice(0, 4)})`,
                status: 'active',
                relayUrl: payload.relay_url,
                secretKey: payload.secret_key,
                lastActive: 'Just now'
            };

            addProject(newProject);
            useUIStore.getState().toggleProject(newProject.id);

            Alert.alert('Success', 'Project Added!', [
                { text: 'Open Workspace', onPress: () => router.replace('/') }
            ]);

        } catch (e) {
            Alert.alert('Error', 'Invalid QR Code. Please scan a valid Agent Pairing Code.');
        }
    };

    const handleManualSubmit = () => {
        if (!sessionInput || !keyInput || !relayInput) {
            Alert.alert('Error', 'All fields required');
            return;
        }

        const newProject: Project = {
            id: sessionInput,
            name: `Agent (${sessionInput.slice(0, 4)})`,
            status: 'active',
            relayUrl: relayInput,
            secretKey: keyInput,
            lastActive: 'Just now'
        };

        addProject(newProject);
        useUIStore.getState().toggleProject(newProject.id);
        router.replace('/');
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft color="#dbdee1" size={24} />
                </TouchableOpacity>
                <Text style={styles.title}>Add Connection</Text>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1 }}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Segmented Control */}
                    <View style={styles.toggleContainer}>
                        <TouchableOpacity
                            style={[styles.toggleBtn, mode === 'scan' && styles.toggleBtnActive]}
                            onPress={() => setMode('scan')}
                        >
                            <Scan color={mode === 'scan' ? '#fff' : '#b5bac1'} size={18} />
                            <Text style={[styles.toggleText, mode === 'scan' && styles.textActive]}>Scan QR</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.toggleBtn, mode === 'manual' && styles.toggleBtnActive]}
                            onPress={() => setMode('manual')}
                        >
                            <Keyboard color={mode === 'manual' ? '#fff' : '#b5bac1'} size={18} />
                            <Text style={[styles.toggleText, mode === 'manual' && styles.textActive]}>Manual Entry</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Content */}
                    <View style={styles.content}>
                        {mode === 'scan' ? (
                            <View style={styles.scanContainer}>
                                <Text style={styles.instructionText}>
                                    Scan the QR code displayed in your terminal when running the agent with --qr
                                </Text>
                                <QRScanner
                                    style={styles.scanner}
                                    onScanned={handleBarCodeScanned}
                                />
                            </View>
                        ) : (
                            <View style={styles.manualForm}>
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>RELAY URL</Text>
                                    <View style={styles.inputWrapper}>
                                        <Server size={20} color="#b5bac1" />
                                        <TextInput
                                            style={styles.input}
                                            value={relayInput}
                                            onChangeText={setRelayInput}
                                            placeholder="wss://relay.astralrtc.com"
                                            placeholderTextColor="#72767d"
                                            autoCapitalize="none"
                                            autoCorrect={false}
                                        />
                                    </View>
                                </View>

                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>SESSION ID</Text>
                                    <View style={styles.inputWrapper}>
                                        <Hash size={20} color="#b5bac1" />
                                        <TextInput
                                            style={styles.input}
                                            value={sessionInput}
                                            onChangeText={setSessionInput}
                                            placeholder="UUID"
                                            placeholderTextColor="#72767d"
                                            autoCapitalize="none"
                                            autoCorrect={false}
                                        />
                                    </View>
                                </View>

                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>SECRET KEY</Text>
                                    <View style={styles.inputWrapper}>
                                        <Key size={20} color="#b5bac1" />
                                        <TextInput
                                            style={styles.input}
                                            value={keyInput}
                                            onChangeText={setKeyInput}
                                            placeholder="Paste base64 key"
                                            placeholderTextColor="#72767d"
                                            autoCapitalize="none"
                                            autoCorrect={false}
                                            secureTextEntry
                                        />
                                    </View>
                                </View>

                                <TouchableOpacity style={styles.btnPrimary} onPress={handleManualSubmit}>
                                    <Text style={styles.btnText}>Connect Project</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#313338', // Standard app background
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#26272d',
        backgroundColor: '#313338',
    },
    backButton: {
        padding: 8,
        marginRight: 8,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
    },
    scrollContent: {
        padding: 16,
    },
    toggleContainer: {
        flexDirection: 'row',
        backgroundColor: '#1e1f22',
        borderRadius: 8,
        padding: 4,
        marginBottom: 24,
    },
    toggleBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        borderRadius: 4,
        gap: 8,
    },
    toggleBtnActive: {
        backgroundColor: '#404249',
    },
    toggleText: {
        color: '#b5bac1',
        fontWeight: '600',
        fontSize: 14,
    },
    textActive: {
        color: '#fff',
    },
    content: {
        flex: 1,
    },
    scanContainer: {
        alignItems: 'center',
        gap: 24,
    },
    instructionText: {
        color: '#b5bac1',
        textAlign: 'center',
        fontSize: 14,
        paddingHorizontal: 16,
        lineHeight: 20,
    },
    scanner: {
        width: Dimensions.get('window').width - 32, // explicit width
        height: Dimensions.get('window').width - 32, // square aspect
    },
    manualForm: {
        gap: 20,
    },
    inputGroup: {
        gap: 8,
    },
    label: {
        color: '#b5bac1',
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 0.5,
        marginLeft: 4,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1e1f22',
        borderRadius: 8,
        paddingHorizontal: 12,
        height: 48,
        borderWidth: 1,
        borderColor: '#26272d',
    },
    input: {
        flex: 1,
        color: '#fff',
        marginLeft: 12,
        fontSize: 16,
        height: '100%',
    },
    btnPrimary: {
        backgroundColor: '#5865f2',
        paddingVertical: 14,
        borderRadius: 4,
        alignItems: 'center',
        marginTop: 12,
        elevation: 2,
    },
    btnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
});
