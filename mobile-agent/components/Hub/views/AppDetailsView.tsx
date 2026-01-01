import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Home } from 'lucide-react-native';

const AppDetailsView = () => (
    <View style={styles.centerView}>
        <Home size={64} color="#5865f2" />
        <Text style={styles.welcomeTitle}>Welcome to Mobile Agent</Text>
        <Text style={styles.welcomeSub}>Select a project to start coding.</Text>
    </View>
);

const styles = StyleSheet.create({
    centerView: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
    },
    welcomeTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    welcomeSub: {
        color: '#b5bac1',
        fontSize: 14,
    },
});

export default AppDetailsView;
