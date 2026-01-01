import '../globals';
import 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as NavigationBar from 'expo-navigation-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';

export default function RootLayout() {
    useEffect(() => {
        if (Platform.OS === 'android') {
            NavigationBar.setButtonStyleAsync('light'); // White icons for dark theme
        }
    }, []);

    return (
        <>
            <StatusBar style="light" />
            <Stack
                screenOptions={{
                    headerTintColor: '#fff',
                    contentStyle: { backgroundColor: '#1e1e1e' },
                    animation: 'slide_from_right',
                    presentation: 'card',
                }}
            >
                {/* Hub: No Header */}
                <Stack.Screen name="index" options={{ headerShown: false }} />

                {/* Deep Screens: No Header (Custom Top Bar) */}
                <Stack.Screen name="file-viewer" options={{ headerShown: false }} />
                <Stack.Screen name="chat" options={{ headerShown: false }} />
                <Stack.Screen name="diff-viewer" options={{ headerShown: false }} />

                {/* Connection Screen (Overlay) */}
                <Stack.Screen name="add-project" options={{ headerShown: false, presentation: 'card' }} />
            </Stack>
        </>
    );
}
