import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera'; // Modern API
import { ArrowLeft, Scan, Keyboard } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAgentStore } from '../store/agentStore';
import { Project } from '../types';

export default function AddConnectionScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const addProject = useAgentStore((state) => state.addProject);

    const [mode, setMode] = useState<'scan' | 'manual'>('scan');
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);

    // Manual Inputs
    const [sessionInput, setSessionInput] = useState('');
    const [keyInput, setKeyInput] = useState('');
    const [relayInput, setRelayInput] = useState('ws://192.168.1.X:8080');

    // Handle Barcode Scan
    const handleBarCodeScanned = ({ data }: { data: string }) => {
        if (scanned) return;
        setScanned(true);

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
            Alert.alert('Success', 'Project Connected!', [
                { text: 'Open Workspace', onPress: () => router.replace(`/workspace/${newProject.id}`) }
            ]);

        } catch (e) {
            Alert.alert('Error', 'Invalid QR Code. Please scan a valid Agent Pairing Code.');
            setScanned(false); // Allow rescan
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
        router.replace(`/workspace/${newProject.id}`);
    };

    if (!permission) {
        // Camera permissions are still loading.
        return <View />;
    }

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft color="#fff" size={24} />
                </TouchableOpacity>
                <Text style={styles.title}>Add Connection</Text>
            </View>

            {/* Toggle View */}
            <View style={styles.toggleContainer}>
                <TouchableOpacity
                    style={[styles.toggleBtn, mode === 'scan' && styles.toggleBtnActive]}
                    onPress={() => setMode('scan')}
                >
                    <Scan color={mode === 'scan' ? '#fff' : '#888'} size={20} />
                    <Text style={[styles.toggleText, mode === 'scan' && styles.textActive]}>Scan QR</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.toggleBtn, mode === 'manual' && styles.toggleBtnActive]}
                    onPress={() => setMode('manual')}
                >
                    <Keyboard color={mode === 'manual' ? '#fff' : '#888'} size={20} />
                    <Text style={[styles.toggleText, mode === 'manual' && styles.textActive]}>Manual</Text>
                </TouchableOpacity>
            </View>

            {/* Content */}
            <View style={styles.content}>
                {mode === 'scan' ? (
                    !permission.granted ? (
                        <View style={styles.permContainer}>
                            <Text style={styles.text}>We need access to your camera to scan the QR code.</Text>
                            <TouchableOpacity style={styles.btnPrimary} onPress={requestPermission}>
                                <Text style={styles.btnText}>Grant Permission</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.cameraWrapper}>
                            <CameraView
                                style={StyleSheet.absoluteFillObject}
                                onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                                barcodeScannerSettings={{
                                    barcodeTypes: ["qr"],
                                }}
                            />
                            <View style={styles.overlay}>
                                <View style={styles.scannerFrame} />
                                <Text style={styles.overlayText}>Align QR code within the frame</Text>
                            </View>
                        </View>
                    )
                ) : (
                    <View style={styles.manualForm}>
                        <Text style={styles.label}>Relay URL</Text>
                        <TextInput
                            style={styles.input}
                            value={relayInput}
                            onChangeText={setRelayInput}
                            placeholder="ws://..."
                            placeholderTextColor="#666"
                        />

                        <Text style={styles.label}>Session ID</Text>
                        <TextInput
                            style={styles.input}
                            value={sessionInput}
                            onChangeText={setSessionInput}
                            placeholder="UUID"
                            placeholderTextColor="#666"
                        />

                        <Text style={styles.label}>Secret Key (Base64)</Text>
                        <TextInput
                            style={styles.input}
                            value={keyInput}
                            onChangeText={setKeyInput}
                            placeholder="Key"
                            placeholderTextColor="#666"
                        />

                        <TouchableOpacity style={styles.btnPrimary} onPress={handleManualSubmit}>
                            <Text style={styles.btnText}>Connect</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    backButton: {
        marginRight: 15,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    toggleContainer: {
        flexDirection: 'row',
        margin: 20,
        backgroundColor: '#1e1e1e',
        borderRadius: 8,
        padding: 4,
    },
    toggleBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 6,
        gap: 8,
    },
    toggleBtnActive: {
        backgroundColor: '#333',
    },
    toggleText: {
        color: '#888',
        fontWeight: '500',
    },
    textActive: {
        color: '#fff',
    },
    content: {
        flex: 1,
    },
    permContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    cameraWrapper: {
        flex: 1,
        overflow: 'hidden',
        margin: 20,
        marginTop: 0,
        borderRadius: 12,
        backgroundColor: '#000',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scannerFrame: {
        width: 250,
        height: 250,
        borderWidth: 2,
        borderColor: '#007AFF',
        borderRadius: 20,
    },
    overlayText: {
        color: '#fff',
        marginTop: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 8,
        borderRadius: 4,
    },
    text: {
        color: '#aaa',
        textAlign: 'center',
        marginBottom: 20,
    },
    btnPrimary: {
        backgroundColor: '#007AFF',
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 8,
        width: '100%',
        alignItems: 'center',
        marginTop: 20,
    },
    btnText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    manualForm: {
        padding: 20,
    },
    label: {
        color: '#888',
        marginBottom: 8,
        marginTop: 12,
    },
    input: {
        backgroundColor: '#1e1e1e',
        padding: 14,
        borderRadius: 8,
        color: '#fff',
        borderWidth: 1,
        borderColor: '#333',
    },
});
