import { Drawer } from 'expo-router/drawer';
import { CustomDrawerContent } from '../../../components/CustomDrawerContent';

export default function WorkspaceLayout() {
    return (
        <Drawer
            drawerContent={(props) => <CustomDrawerContent {...props} />}
            screenOptions={{
                headerStyle: { backgroundColor: '#1e1e1e' },
                headerTintColor: '#fff',
                drawerStyle: { backgroundColor: '#2b2d31', width: 280 },
                drawerType: 'front',
                headerShown: true, // Ensure headers are still shown
            }}
        >
            <Drawer.Screen
                name="index"
                options={{
                    title: 'Chat',
                    drawerLabel: 'Chat',
                }}
            />
            <Drawer.Screen
                name="git-graph"
                options={{
                    title: 'Git Graph',
                    drawerItemStyle: { display: 'none' }, // Hides from sidebar
                    headerShown: false, // Git Graph has its own header
                }}
            />
        </Drawer>
    );
}
