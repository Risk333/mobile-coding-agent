import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface MessageBubbleProps {
    text: string;
    sender: 'user' | 'agent';
    timestamp: string;
}

const MessageBubble = ({ text, sender, timestamp }: MessageBubbleProps) => {
    const isUser = sender === 'user';
    return (
        <View style={[
            styles.bubble,
            isUser ? styles.bubbleUser : styles.bubbleAgent
        ]}>
            <Text style={styles.bubbleText}>{text}</Text>
            <Text style={styles.timestamp}>{new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    bubble: {
        maxWidth: '85%',
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 18,
        marginBottom: 8,
        elevation: 1, // Subtle shadow for Android
    },
    bubbleUser: {
        alignSelf: 'flex-end',
        backgroundColor: '#5865f2', // Brand Blurple
        borderBottomRightRadius: 4, // Visual cue for sender
    },
    bubbleAgent: {
        alignSelf: 'flex-start',
        backgroundColor: '#404249', // Dark Gray
        borderBottomLeftRadius: 4,
    },
    bubbleText: {
        color: '#fff',
        fontSize: 15, // Slightly smaller/sharper
        lineHeight: 20,
    },
    timestamp: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 9,
        marginTop: 4,
        alignSelf: 'flex-end',
    }
});

export default MessageBubble;
