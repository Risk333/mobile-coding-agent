import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Hash } from 'lucide-react-native';
import { useUIStore } from '../../../store/uiStore';

const ChannelItem = ({ name, projectId }: { name: string, projectId: string }) => {
    const router = useRouter();
    const { getChannel, setChannel } = useUIStore();
    const activeChannel = getChannel(projectId);
    const isActive = activeChannel === name;

    const handlePress = () => {
        setChannel(projectId, name);
        router.push('/chat');
    };

    return (
        <TouchableOpacity
            style={[styles.channelRow, isActive && styles.activeChannel]}
            onPress={handlePress}
        >
            <Hash size={20} color={isActive ? '#fff' : '#b5bac1'} />
            <Text style={[styles.channelText, isActive && styles.activeChannelText]}>{name}</Text>
        </TouchableOpacity>
    );
};

const ChannelList = ({ data }: { data: string[] }) => {
    const { expandedProjectId } = useUIStore();
    // Default to a dummy if null, though logic shouldn't allow it here
    const projectId = expandedProjectId || 'unknown';

    return (
        <View style={styles.listView}>
            <Text style={styles.header}>CHANNELS</Text>
            {data.map((channel, idx) => (
                <ChannelItem key={idx} name={channel} projectId={projectId} />
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    listView: {
        gap: 4,
    },
    header: {
        color: '#b5bac1',
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    channelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 8,
        borderRadius: 4,
        gap: 8,
    },
    activeChannel: {
        backgroundColor: '#404249',
    },
    channelText: {
        color: '#b5bac1',
        fontSize: 16,
        fontWeight: '500',
    },
    activeChannelText: {
        color: '#fff',
    }
});

export default ChannelList;
