import './globals';
import 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
    return (
        <>
            <StatusBar style="light" />
            <Stack
                screenOptions={{
                    headerStyle: { backgroundColor: '#1e1e1e' },
                    headerTintColor: '#fff',
                    contentStyle: { backgroundColor: '#1e1e1e' },
                }}
            >
                <Stack.Screen name="index" options={{ title: 'Projects' }} />
                <Stack.Screen name="add-connection" options={{ title: 'New Connection' }} />
                <Stack.Screen name="workspace/[id]" options={{ headerShown: false }} />
            </Stack>
        </>
    );
}
