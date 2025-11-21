import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { StackScreenProps } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';

type RootStackParamList = {
    Dashboard: { user: any };
    Login: undefined;
  };
  
type DashboardProps = StackScreenProps<RootStackParamList, 'Dashboard'>;

const DashboardScreen: React.FC<DashboardProps> = ({ route, navigation }) => {
    const user = route.params?.user || {};
    const { logout } = useAuth();

    const handleLogout = async () => {
        Alert.alert(
            "Logout",
            "Are you sure you want to logout?",
            [
                {
                    text: "Cancel",
                    style: "cancel"
                },
                { 
                    text: "Logout", 
                    onPress: async () => {
                        await logout();
                        navigation.replace('LoginWithPassword', undefined);
                    }
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.welcomeText}>Welcome, {user.name}!</Text>
                <Text style={styles.emailText}>Email: {user.email}</Text>
                <Text style={styles.userTypeText}>User Type: {user.customerType || 'Customer'}</Text>
            </View>
            
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Text style={styles.logoutButtonText}>Logout</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#F5E6D3',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    welcomeText: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#003D40',
    },
    emailText: {
        fontSize: 16,
        marginBottom: 5,
        color: '#666',
    },
    userTypeText: {
        fontSize: 16,
        color: '#666',
    },
    logoutButton: {
        backgroundColor: '#003D40',
        paddingHorizontal: 30,
        paddingVertical: 15,
        borderRadius: 8,
        width: '100%',
        alignItems: 'center',
    },
    logoutButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default DashboardScreen;
