import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Bell, User } from 'lucide-react-native';
import LeftRail from '../components/Hub/LeftRail';
import MainSurface from '../components/Hub/MainSurface';

export default function Hub() {
    const insets = useSafeAreaInsets();

    return (
        <View style={styles.container}>
            {/* Split View */}
            <View style={styles.splitView}>
                <LeftRail />
                <MainSurface />
            </View>

            {/* Bottom Nav Overlay (Full Width) */}
            <View style={[styles.bottomNav, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                <TouchableOpacity style={styles.navItem}>
                    <Home size={24} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem}>
                    <Bell size={24} color="#b5bac1" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem}>
                    <User size={24} color="#b5bac1" />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1e1e1e',
    },
    splitView: {
        flex: 1,
        flexDirection: 'row',
    },
    bottomNav: {
        flexDirection: 'row',
        backgroundColor: '#1e1e1e', // Match theme
        borderTopWidth: 1,
        borderTopColor: '#000',
        justifyContent: 'space-around',
        paddingTop: 16,
        // Optional: Make it absolute overlay if desired, but flex column is safer for layout
        // position: 'absolute', bottom: 0, width: '100%' 
        // Using flex column logic (container is flex column by default) lets SplitView take remaining space.
    },
    navItem: {
        alignItems: 'center',
        justifyContent: 'center',
    }
});
