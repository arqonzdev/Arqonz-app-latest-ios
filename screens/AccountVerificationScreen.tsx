// screens/AccountVerificationScreen.tsx

import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator
} from "react-native";
import { StackScreenProps } from '@react-navigation/stack';
import { checkVerificationStatus, submitOtp, resendOtp } from '../api/api';
import { useAuth } from '../context/AuthContext';

type RootStackParamList = {
  AccountVerification: { userId: string, customerType: string };
  ProfessionalDashboard: undefined;
  SupplierDashboard: undefined;
  Login: undefined;
};

type Props = StackScreenProps<RootStackParamList, "AccountVerification">;

const AccountVerificationScreen: React.FC<Props> = ({ route, navigation }) => {
  const { userId, customerType } = route.params;
  const { login } = useAuth();
  const [emailOtp, setEmailOtp] = useState('');
  const [phoneOtp, setPhoneOtp] = useState('');
  const [emailVerified, setEmailVerified] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailResent, setEmailResent] = useState(false);
  const [phoneResent, setPhoneResent] = useState(false);

  useEffect(() => {
    // Check verification status when component mounts
    checkStatus();
  }, []);

  const checkStatus = async () => {
    setIsLoading(true);
    try {
      const response = await checkVerificationStatus(userId);
      
      if (response.success) {
        setEmailVerified(response.data.emailVerified === 'true');
        setPhoneVerified(response.data.phoneVerified === 'True');
        
        // If both are verified, redirect to the proper dashboard
        if (response.data.emailVerified === 'true' && response.data.phoneVerified === 'True') {
          redirectToDashboard();
        }
      } else {
        Alert.alert("Error", response.message || "Failed to check verification status");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to connect to the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const redirectToDashboard = async () => {
    // Navigate based on the customer type
    const userCustomerType = customerType || "Architect";
    
    // Create user data for login
    const userData = {
      id: userId,
      customerType: userCustomerType,
      name: '', // We don't have name here, but it's required by the User type
      email: '', // We don't have email here, but it's required by the User type
      customerID: userId
    };
    
    // Automatically log in the user after verification
    try {
      await login(userData);
    } catch (error) {
      console.error("Error logging in after verification:", error);
    }
    
    if (userCustomerType === 'Professional') {
      navigation.replace('ProfessionalDashboard', undefined);
    } else if (userCustomerType === 'Supplier') {
      navigation.replace('SupplierDashboard', undefined);
    } else if (userCustomerType === 'Customer') {
      // For customers, redirect to Home screen instead of Dashboard
      navigation.replace('Home', undefined);
    }
  };

  const handleSubmit = async () => {
    // Validate OTPs
    if (!emailVerified && emailOtp.length !== 6) {
      Alert.alert("Invalid Email OTP", "Please enter a valid 6-digit email OTP");
      return;
    }
    
    if (!phoneVerified && phoneOtp.length !== 6) {
      Alert.alert("Invalid Phone OTP", "Please enter a valid 6-digit phone OTP");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await submitOtp(userId, emailOtp, phoneOtp);
      
      if (response.success) {
        if (response.data.emailVerified) {
          setEmailVerified(true);
        }
        
        if (response.data.phoneVerified) {
          setPhoneVerified(true);
        }
        
        // If both are verified, redirect to dashboard
        if (response.data.emailVerified && response.data.phoneVerified) {
          Alert.alert(
            "Verification Successful", 
            "Your account has been verified successfully!",
            [{ text: "OK", onPress: () => redirectToDashboard() }]
          );
        } else {
          // Show which verification failed
          if (!response.data.emailVerified && !emailVerified) {
            Alert.alert("Email Verification Failed", "The email OTP you entered is incorrect. Please try again.");
          }
          
          if (!response.data.phoneVerified && !phoneVerified) {
            Alert.alert("Phone Verification Failed", "The phone OTP you entered is incorrect. Please try again.");
          }
        }
      } else {
        Alert.alert("Verification Failed", response.message || "Please check your OTPs and try again");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to connect to the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async (type: 'email' | 'phone') => {
    try {
      const response = await resendOtp(userId, type);
      
      if (response.success) {
        if (type === 'email') {
          setEmailResent(true);
          setTimeout(() => setEmailResent(false), 5000); // Reset after 5 seconds
          Alert.alert("Success", "Email OTP has been resent to your email address");
        } else {
          setPhoneResent(true);
          setTimeout(() => setPhoneResent(false), 5000); // Reset after 5 seconds
          Alert.alert("Success", "Phone OTP has been resent to your phone");
        }
      } else {
        Alert.alert("Error", response.message || "Failed to resend OTP");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to connect to the server. Please try again.");
    }
  };

  // Handle OTP input, allowing only digits and maximum 6 characters
  const handleOtpInput = (text: string, setOtp: React.Dispatch<React.SetStateAction<string>>) => {
    const digits = text.replace(/\D/g, '');
    if (digits.length <= 6) {
      setOtp(digits);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#12A88F" />
        <Text style={styles.loadingText}>Checking verification status...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.formContainer}>
          <Image source={require('../assets/logo.png')} style={styles.logo} />
          <Text style={styles.title}>Account Verification</Text>
          <Text style={styles.subtitle}>
            Please enter the 6-digit OTP codes sent to your email and phone
          </Text>

          {/* Email OTP Section */}
          {!emailVerified ? (
            <View style={styles.otpSection}>
              <Text style={styles.sectionTitle}>Email Verification</Text>
              <Text style={styles.sectionDescription}>
                Enter the 6-digit OTP sent to your email address
              </Text>
              
              {emailResent && (
                <View style={styles.resendMessage}>
                  <Text style={styles.resendMessageText}>
                    A new OTP has been sent to your email
                  </Text>
                </View>
              )}
              
              <TextInput
                style={styles.input}
                placeholder="Enter Email OTP"
                keyboardType="number-pad"
                value={emailOtp}
                onChangeText={(text) => handleOtpInput(text, setEmailOtp)}
                maxLength={6}
              />
              
              <TouchableOpacity
                style={styles.resendButton}
                onPress={() => handleResendOtp('email')}
              >
                <Text style={styles.resendButtonText}>Resend Email OTP</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.verifiedSection}>
              <Text style={styles.verifiedText}>Email Verified Successfully!</Text>
            </View>
          )}

          {/* Phone OTP Section */}
          {!phoneVerified ? (
            <View style={styles.otpSection}>
              <Text style={styles.sectionTitle}>Phone Verification</Text>
              <Text style={styles.sectionDescription}>
                Enter the 6-digit OTP sent to your phone via WhatsApp
              </Text>
              
              {phoneResent && (
                <View style={styles.resendMessage}>
                  <Text style={styles.resendMessageText}>
                    A new OTP has been sent to your phone
                  </Text>
                </View>
              )}
              
              <TextInput
                style={styles.input}
                placeholder="Enter Phone OTP"
                keyboardType="number-pad"
                value={phoneOtp}
                onChangeText={(text) => handleOtpInput(text, setPhoneOtp)}
                maxLength={6}
              />
              
              <TouchableOpacity
                style={styles.resendButton}
                onPress={() => handleResendOtp('phone')}
              >
                <Text style={styles.resendButtonText}>Resend Phone OTP</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.verifiedSection}>
              <Text style={styles.verifiedText}>Phone Verified Successfully!</Text>
            </View>
          )}

          {/* Submit Button (only if at least one verification is needed) */}
          {(!emailVerified || !phoneVerified) && (
            <TouchableOpacity
              style={[
                styles.submitButton,
                // Disable button if both OTPs are required but not entered
                ((!emailVerified && emailOtp.length !== 6) || 
                 (!phoneVerified && phoneOtp.length !== 6)) && 
                styles.submitButtonDisabled
              ]}
              onPress={handleSubmit}
              disabled={
                isSubmitting || 
                (!emailVerified && emailOtp.length !== 6) || 
                (!phoneVerified && phoneOtp.length !== 6)
              }
            >
              {isSubmitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>
                  Verify {(!emailVerified && !phoneVerified) ? 'Account' : (
                    !emailVerified ? 'Email' : 'Phone'
                  )}
                </Text>
              )}
            </TouchableOpacity>
          )}

          {/* Login Link */}
          <TouchableOpacity
            style={styles.loginLink}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginText}>
              Already verified? <Text style={styles.loginLinkText}>Login</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EAF6F5',
  },
  scrollView: {
    flex: 1,
  },
  formContainer: {
    padding: 20,
    alignItems: 'center',
  },
  logo: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
    marginVertical: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#000',
  },
  subtitle: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
    marginBottom: 30,
  },
  otpSection: {
    width: '100%',
    marginBottom: 30,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  input: {
    width: '100%',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 2,
    textAlign: 'center',
  },
  resendButton: {
    alignSelf: 'flex-end',
  },
  resendButtonText: {
    color: '#12A88F',
    fontWeight: '500',
  },
  submitButton: {
    backgroundColor: '#12A88F',
    width: '100%',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  submitButtonDisabled: {
    backgroundColor: '#97D2C9',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginLink: {
    marginTop: 20,
  },
  loginText: {
    color: '#555',
    fontSize: 14,
  },
  loginLinkText: {
    color: '#12A88F',
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#EAF6F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#333',
    marginTop: 20,
  },
  verifiedSection: {
    width: '100%',
    marginBottom: 30,
    backgroundColor: '#E7F9F6',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#12A88F',
  },
  verifiedText: {
    color: '#12A88F',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resendMessage: {
    backgroundColor: '#EDF8FF',
    padding: 10,
    borderRadius: 5,
    marginBottom: 15,
    borderLeftWidth: 3,
    borderLeftColor: '#3498db',
  },
  resendMessageText: {
    color: '#3498db',
    fontSize: 14,
  },
});

export default AccountVerificationScreen;