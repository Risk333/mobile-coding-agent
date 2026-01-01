import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';

interface QRScannerProps {
    onScanned: (data: string) => void;
    onCancel?: () => void;
    style?: ViewStyle;
}

export function QRScanner({ onScanned, onCancel, style }: QRScannerProps) {
    const [permission, requestPermission] = useCameraPermissions();

    if (!permission) return <View />;

    if (!permission.granted) {
        return (
            <View style={[styles.permContainer, style]}>
                <Text style={styles.text}>Camera access is needed to scan QR codes.</Text>
                <TouchableOpacity style={styles.btnPrimary} onPress={requestPermission}>
                    <Text style={styles.btnText}>Grant Permission</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={[styles.cameraWrapper, style]}>
            <CameraView
                style={StyleSheet.absoluteFillObject}
                onBarcodeScanned={({ data }) => onScanned(data)}
                barcodeScannerSettings={{
                    barcodeTypes: ["qr"],
                }}
            />
            {/* Scrim Overlay */}
            <View style={styles.overlay}>
                <View style={styles.scannerFrame} />
                <Text style={styles.overlayText}>Align QR code within frame</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    permContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        backgroundColor: '#1e1f22',
        borderRadius: 16,
        minHeight: 300,
    },
    text: {
        color: '#b5bac1',
        textAlign: 'center',
        marginBottom: 16,
        fontSize: 14,
    },
    btnPrimary: {
        backgroundColor: '#5865f2',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 4,
    },
    btnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    cameraWrapper: {
        overflow: 'hidden',
        borderRadius: 16,
        backgroundColor: '#000',
        alignSelf: 'stretch',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    scannerFrame: {
        width: 220,
        height: 220,
        borderWidth: 2,
        borderColor: '#5865f2',
        borderRadius: 12,
        backgroundColor: 'transparent',
    },
    overlayText: {
        color: 'rgba(255,255,255,0.8)',
        marginTop: 16,
        fontSize: 12,
        fontWeight: '500',
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        overflow: 'hidden'
    }
});
