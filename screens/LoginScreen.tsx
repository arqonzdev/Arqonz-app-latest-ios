import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, Image, ScrollView, ActivityIndicator } from "react-native";
import { Feather } from '@expo/vector-icons';
import { StackScreenProps } from "@react-navigation/stack";
import { requestOTP, verifyOTP } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';

import { useFonts } from 'expo-font';


// ✅ Define the navigation type
type RootStackParamList = {
  Login: undefined;
  LoginWithPassword: undefined;
  SignUp: undefined;
  Dashboard: { user: any };
  ProfessionalDashboard: { user: any };
  SupplierDashboard: { user: any };
  Home: undefined;
};

type Props = StackScreenProps<RootStackParamList, "Login">;

const LoginScreen: React.FC<Props> = ({ navigation }) => {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [otp, setOtp] = useState(['', '', '', '', '', '']); // Array for 6 digits
    const [activeOtpIndex, setActiveOtpIndex] = useState(0);
    
    let [fontsLoaded] = useFonts({
        'UrbanistReg' : require('../assets/fonts/Urbanist-Regular.ttf'),
        'UrbanistBold' : require('../assets/fonts/Urbanist-Bold.ttf')

    });
    if(!fontsLoaded) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5E6D3' }}>
                <ActivityIndicator size="large" color="#003D40" />
            </View>
        );
    }

    const handleSendOTP = async () => {
        if (!email) {
            Alert.alert("Error", "Please enter your email address");
            return;
        }
        
        setLoading(true);
        const response = await requestOTP(email);
        setLoading(false);

        if (response.success) {
            Alert.alert("Success", "OTP sent to your email.");
            setIsOtpSent(true);
        } else {
            Alert.alert("Error", response.message);
        }
    };

    const handleOtpChange = (value: string, index: number) => {
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto focus next input
        if (value && index < 5) {
            setActiveOtpIndex(index + 1);
        }
    };

    const handleOtpKeyPress = (key: string, index: number) => {
        if (key === 'Backspace' && !otp[index] && index > 0) {
            setActiveOtpIndex(index - 1);
        }
    };

    const handleVerifyOTP = async () => {
        const otpString = otp.join('');
        if (otpString.length !== 6) {
            Alert.alert("Error", "Please enter complete OTP");
            return;
        }

        setLoading(true);
        const response = await verifyOTP(email, otpString);
        setLoading(false);

        if (response.success) {
            Alert.alert("Success", "Login Successful!");

            const user = response.user;
            await login(user);

            const customerType = user.customerType || "Architect";

            if (customerType === "Professional") {
                navigation.replace("ProfessionalDashboard", { user });
            } else if (customerType === "Supplier") {
                navigation.replace("SupplierDashboard", { user });
            } else {
                // For all other customer types (Architect, Builder, Contractor, etc.), redirect to Home screen
                navigation.replace("Home", undefined);
            }
        } else {
            Alert.alert("Error", response.message);
        }
    };

    const handleResendOTP = async () => {
        await handleSendOTP();
        setOtp(['', '', '', '', '', '']);
        setActiveOtpIndex(0);
    };



    if (isOtpSent) {
        return (
            <View style={styles.container1}>
                <ScrollView contentContainerStyle={styles.otpContainer} showsVerticalScrollIndicator={false}>
                    <Text style={styles.otpTitle}>Enter Verification Code</Text>
                    <Text style={styles.otpSubtitle}>
                        Enter the 6-digit verification code sent to your{'\n'}
                        email ending in ***{email.split('@')[1]}
                    </Text>

                    {/* OTP Input Boxes */}
                    <View style={styles.otpInputContainer}>
                        {otp.map((digit, index) => (
                            <TextInput
                                key={index}
                                style={[
                                    styles.otpInput,
                                    activeOtpIndex === index && styles.activeOtpInput
                                ]}
                                value={digit}
                                onChangeText={(value) => handleOtpChange(value, index)}
                                onKeyPress={({ nativeEvent }) => handleOtpKeyPress(nativeEvent.key, index)}
                                keyboardType="number-pad"
                                maxLength={1}
                                ref={(ref) => {
                                    if (ref && activeOtpIndex === index) {
                                        ref.focus();
                                    }
                                }}
                            />
                        ))}
                    </View>

                    <TouchableOpacity onPress={handleResendOTP} style={styles.resendContainer}>
                        <Text style={styles.resendText}>
                            Didn't receive it? <Text style={styles.resendLink}>Resend Code</Text>
                        </Text>
                    </TouchableOpacity>



                    <TouchableOpacity 
                        style={[styles.verifyButton, loading && styles.disabledButton]} 
                        onPress={handleVerifyOTP}
                        disabled={loading}
                    >
                        <Text style={styles.verifyButtonText}>
                            {loading ? 'Verifying...' : 'Verify & Login'}
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.logoSectioninn}>
                {/* Logo Section */}
                <View style={styles.logoSection}> 
                        {/* Placeholder for your logo */}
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
                            locations={[0.3673, 1.2704]} // matching 36.73% to 127.04%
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

                  {/* Send OTP Button */}
                  <TouchableOpacity 
                      style={[styles.sendOtpButton, loading && styles.disabledButton]} 
                      onPress={handleSendOTP}
                      disabled={loading}
                  >
                      <Text style={styles.sendOtpButtonText}>
                          {loading ? 'Sending OTP...' : 'Send OTP'}
                      </Text>
                  </TouchableOpacity>

                  {/* Sign Up Link */}
                  <TouchableOpacity onPress={() => navigation.navigate('SignUp')} style={styles.signUpContainer}>
                      <Text style={styles.signUpText}>
                          Don't have an account? <Text style={styles.signUpLink}>Sign Up</Text>
                      </Text>
                  </TouchableOpacity>

                  {/* Login with Password Link */}
                <TouchableOpacity 
                    onPress={() => navigation.replace('LoginWithPassword')} 
                    style={styles.passwordLinkContainer}
                >
                    <Text style={styles.passwordLinkText}>
                        Login with Password instead
                    </Text>
                </TouchableOpacity>

                  {/* Social Login Options */}
                  {/* <View style={styles.socialSection}>
                      <Text style={styles.orText}>Or Continue With</Text>
                      <View style={styles.socialButtons}>
                          <TouchableOpacity style={styles.socialButton}>
                              <Text style={styles.socialButtonText}>G Google</Text>
                          </TouchableOpacity>
                          <View style={styles.socialDivider} />
                          <TouchableOpacity style={styles.socialButton}>
                              <Text style={styles.socialButtonText}>f Facebook</Text>
                          </TouchableOpacity>
                      </View>
                  </View> */}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5E6D3',
    },
    container1: {
        flex: 1,
        backgroundColor: '#FFF',
    },
    scrollContainer: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 40,
    },
    logoSection: {
        alignItems: 'center',
        marginBottom: 0,
    },
    passwordLinkContainer: {
        alignItems: 'center',
        marginTop: 16,
    },
    passwordLinkText: {
        fontSize: 14,
        color: '#0F766E',
        fontFamily: 'UrbanistReg',
    },
    logo: {
        width: 300,
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logoPlaceholder: {
        width: 50,
        height: 50,
        backgroundColor: '#2DD4BF',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    logoSectioninn: {
      flex:1,
    },
    welcomeSectioncont: {
        backgroundColor: '#fff',
        margin: 0,
        paddingLeft: 20,
        paddingRight: 20,
        paddingTop: 20,
        paddingBottom: 20,
        borderRadius: 20,
        flex:1,
        justifyContent: 'center',
    },
    logoText: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
    },
    logoTextContainer: {
        alignItems: 'flex-start',
    },
    brandName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000',
        letterSpacing: 2,
    },
    brandTagline: {
        fontSize: 14,
        color: '#666',
        marginTop: 2,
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
        padding: 1, // thin padding to show gradient edge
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
    sendOtpButton: {
        backgroundColor: '#003D40',
        borderRadius: 8,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        fontFamily: 'UrbanistReg',
    },
    sendOtpButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    disabledButton: {
        opacity: 0.6,
    },
    signUpContainer: {
        alignItems: 'center',
        marginBottom: 40,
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
    socialSection: {
        alignItems: 'center',
    },
    orText: {
        fontSize: 16,
        color: '#666',
        marginBottom: 20,
    },
    socialButtons: {
        flexDirection: 'row',
        backgroundColor: '#0F766E',
        borderRadius: 8,
        overflow: 'hidden',
        width: '100%',
        height: 56,
    },
    socialButton: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    socialDivider: {
        width: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
    },
    socialButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    
    // OTP Screen Styles
    otpContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
        paddingTop: 60,
    },
    otpTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000',
        textAlign: 'center',
        marginBottom: 16,
        fontFamily: 'UrbanistReg',
    },
    otpSubtitle: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 40,
        lineHeight: 24,
        fontFamily: 'UrbanistReg',
    },
    otpInputContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30,
        paddingHorizontal: 20,
        fontFamily: 'UrbanistReg',
    },
    otpInput: {
        width: 50,
        height: 50,
        borderWidth: 2,
        borderColor: '#ddd',
        borderRadius: 8,
        textAlign: 'center',
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000',
        backgroundColor: '#fff',
        fontFamily: 'UrbanistReg',
    },
    activeOtpInput: {
        borderColor: '#0F766E',
    },
    resendContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    resendText: {
        fontSize: 16,
        color: '#666',
        fontFamily: 'UrbanistReg',
    },
    resendLink: {
        color: '#0F766E',
        fontWeight: '600',
        fontFamily: 'UrbanistReg',
    },

    verifyButton: {
        backgroundColor: '#003D40',
        borderRadius: 8,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
        fontFamily: 'UrbanistReg',
    },
    verifyButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
});

export default LoginScreen;