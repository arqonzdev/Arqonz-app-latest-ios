import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, Image, ScrollView, ActivityIndicator } from "react-native";
import { Feather } from '@expo/vector-icons';
import { StackScreenProps } from "@react-navigation/stack";
import { loginWithPassword } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';

import { useFonts } from 'expo-font';

type RootStackParamList = {
  Login: undefined;
  LoginWithPassword: undefined;
  SignUp: undefined;
  Dashboard: { user: any };
  ProfessionalDashboard: { user: any };
  SupplierDashboard: { user: any };
  Home: undefined;
};

type Props = StackScreenProps<RootStackParamList, "LoginWithPassword">;

const LoginWithPasswordScreen: React.FC<Props> = ({ navigation }) => {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    
    let [fontsLoaded] = useFonts({
        'UrbanistReg': require('../assets/fonts/Urbanist-Regular.ttf'),
        'UrbanistBold': require('../assets/fonts/Urbanist-Bold.ttf')
    });

    if (!fontsLoaded) {
        return <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}><ActivityIndicator size="large" /></View>;
    }

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert("Error", "Please enter both email and password");
            return;
        }
        
        setLoading(true);
        const response = await loginWithPassword(email, password);
        setLoading(false);

        if (response.success) {
            Alert.alert("Success", "Login Successful!");
            const user = response.user;
            await login(user);

            const customerType = user.customerType || "Customer";
            if (customerType === "Professional") {
                navigation.replace("ProfessionalDashboard", { user });
            } else if (customerType === "Supplier") {
                navigation.replace("SupplierDashboard", { user });
            } else if (customerType === "Customer" || !customerType) {
                // For customers or when customerType is empty/null, redirect to Home screen
                navigation.replace("Home", undefined);
            } else {
                navigation.replace("Dashboard", { user });
            }
        } else {
            Alert.alert("Error", response.message);
        }
    };

    const navigateToOtpLogin = () => {
        navigation.replace("Login");
    };

    return (
        <View style={styles.container}>
            <View style={styles.logoSectioninn}>
                {/* Logo Section */}
                <View style={styles.logoSection}> 
                    <Image 
                        source={require('../assets/ArqonzBlack-Logo.png')} 
                        style={styles.logo}
                        resizeMode="contain"
                    />      
                </View>

                {/* Welcome Section */}
                <View style={styles.welcomeSectioncont}>
                    <View style={styles.welcomeSection}>
                        <Text style={styles.welcomeTitle}>Welcome to Arqonz</Text>
                        <Text style={styles.welcomeSubtitle}>Enter your Details below</Text>
                    </View>

                    {/* Email Input */}
                    <View style={styles.inputSection}>
                        <Text style={styles.inputLabel}>Email</Text>
                        <LinearGradient
                            colors={['#FFFFFF', '#FFECE3']}
                            locations={[0.3673, 1.2704]}
                            start={{ x: 0.5, y: 0 }}
                            end={{ x: 0.5, y: 1 }}
                            style={styles.emailGradient}
                        >
                            <View style={styles.inputContainer}>
                                <Feather name="mail" size={20} color="#666" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your email"
                                    placeholderTextColor="#999"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    value={email}
                                    onChangeText={setEmail}
                                />
                            </View>
                        </LinearGradient>
                    </View>

                    {/* Password Input */}
                    <View style={styles.inputSection}>
                        <Text style={styles.inputLabel}>Password</Text>
                        <LinearGradient
                            colors={['#FFFFFF', '#FFECE3']}
                            locations={[0.3673, 1.2704]}
                            start={{ x: 0.5, y: 0 }}
                            end={{ x: 0.5, y: 1 }}
                            style={styles.emailGradient}
                        >
                            <View style={styles.inputContainer}>
                                <Feather name="lock" size={20} color="#666" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your password"
                                    placeholderTextColor="#999"
                                    secureTextEntry={!showPassword}
                                    value={password}
                                    onChangeText={setPassword}
                                />
                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                    <Feather 
                                        name={showPassword ? "eye-off" : "eye"} 
                                        size={20} 
                                        color="#666" 
                                        style={styles.inputIcon} 
                                    />
                                </TouchableOpacity>
                            </View>
                        </LinearGradient>
                    </View>

                    {/* Forgot Password Link */}
                    <TouchableOpacity style={styles.forgotPasswordContainer}>
                        <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                    </TouchableOpacity>

                    {/* Login Button */}
                    <TouchableOpacity 
                        style={[styles.loginButton, loading && styles.disabledButton]} 
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        <Text style={styles.loginButtonText}>
                            {loading ? 'Logging in...' : 'Login'}
                        </Text>
                    </TouchableOpacity>

                    {/* Sign Up Link */}
                    <TouchableOpacity onPress={() => navigation.navigate('SignUp')} style={styles.signUpContainer}>
                        <Text style={styles.signUpText}>
                            Don't have an account? <Text style={styles.signUpLink}>Sign Up</Text>
                        </Text>
                    </TouchableOpacity>

                    {/* Login with OTP Link */}
                    <TouchableOpacity onPress={navigateToOtpLogin} style={styles.otpLinkContainer}>
                        <Text style={styles.otpLinkText}>
                            Login with OTP instead
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

// Reuse the same styles from LoginScreen and add new ones
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5E6D3',
    },
    logoSection: {
        alignItems: 'center',
        marginBottom: 0,
    },
    logo: {
        width: 300,
    },
    logoSectioninn: {
        flex: 1,
    },
    welcomeSectioncont: {
        backgroundColor: '#fff',
        margin: 0,
        paddingLeft: 20,
        paddingRight: 20,
        paddingTop: 20,
        paddingBottom: 20,
        borderRadius: 20,
        flex: 1,
        justifyContent: 'center',
    },
    welcomeSection: {
        alignItems: 'center',
        marginBottom: 40,
    },
    welcomeTitle: {
        fontSize: 32,
        color: '#000',
        marginBottom: 8,
        fontFamily: 'UrbanistBold',
    },
    welcomeSubtitle: {
        fontSize: 16,
        color: '#666',
        fontFamily: 'UrbanistReg',
    },
    inputSection: {
        marginBottom: 24,
    },
    inputLabel: {
        fontSize: 16,
        color: '#000',
        marginBottom: 8,
        fontWeight: '500',
        fontFamily: 'UrbanistReg',
    },
    emailGradient: {
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#8B645A',
        padding: 1,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 5,
        paddingHorizontal: 16,
        height: 56,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#000',
        fontFamily: 'UrbanistReg',
    },
    loginButton: {
        backgroundColor: '#003D40',
        borderRadius: 8,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    disabledButton: {
        opacity: 0.6,
    },
    signUpContainer: {
        alignItems: 'center',
        marginBottom: 16,
    },
    signUpText: {
        fontSize: 16,
        color: '#666',
        fontFamily: 'UrbanistReg',
    },
    signUpLink: {
        color: '#0F766E',
        fontWeight: '600',
    },
    forgotPasswordContainer: {
        alignItems: 'flex-end',
        marginBottom: 16,
    },
    forgotPasswordText: {
        fontSize: 14,
        color: '#0F766E',
        fontFamily: 'UrbanistReg',
    },
    otpLinkContainer: {
        alignItems: 'center',
        marginTop: 8,
    },
    otpLinkText: {
        fontSize: 14,
        color: '#0F766E',
        fontFamily: 'UrbanistReg',
    },
});

export default LoginWithPasswordScreen;