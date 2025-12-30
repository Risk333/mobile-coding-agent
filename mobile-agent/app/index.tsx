import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus } from 'lucide-react-native';

const PROJECTS = [
    { id: '1', name: 'Backend API', status: 'active' },
    { id: '2', name: 'Frontend App', status: 'inactive' },
];

export default function HomeScreen() {
    const router = useRouter();

    return (
        <View style={styles.container}>
            <FlatList
                data={PROJECTS}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.item}
                        onPress={() => router.push(`/workspace/${item.id}`)}
                    >
                        <View style={[styles.dot, item.status === 'active' ? styles.active : styles.inactive]} />
                        <Text style={styles.itemName}>{item.name}</Text>
                    </TouchableOpacity>
                )}
                contentContainerStyle={styles.list}
            />

            <TouchableOpacity
                style={styles.fab}
                onPress={() => router.push('/add-connection')}
            >
                <Plus color="#fff" size={24} />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1e1e1e',
    },
    list: {
        padding: 16,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2b2d31',
        padding: 16,
        borderRadius: 8,
        marginBottom: 12,
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 12,
    },
    active: { backgroundColor: '#2ecc71' },
    inactive: { backgroundColor: '#e74c3c' },
    itemName: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#5865f2',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 5,
    },
});
