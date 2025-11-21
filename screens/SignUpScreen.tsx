import React, { useState, useCallback } from "react";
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
import { Picker } from '@react-native-picker/picker';
import { registerUser } from '../api/api';
import { StackScreenProps } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';

import { useFonts } from 'expo-font';

type RootStackParamList = {
  SignUp: undefined;
  Login: undefined;
  AccountVerification: { userId: string; customerType: string };
};

type Props = StackScreenProps<RootStackParamList, "SignUp">;

const SignUpScreen: React.FC<Props> = ({ navigation }) => {
  const [formData, setFormData] = useState({
    profession: 'Professional',
    email: '',
    phone: '',
    password: '',
    firstName: '',
    lastName: '',
    agentId: '',
    countryCode: '91', // Default to India
    couponCode: '',
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  let [fontsLoaded] = useFonts({
    'UrbanistReg': require('../assets/fonts/Urbanist-Regular.ttf'),
    'UrbanistBold': require('../assets/fonts/Urbanist-Bold.ttf')
  });

  if (!fontsLoaded) {
    return <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}><ActivityIndicator size="large" /></View>;
  }

  const validateForm = useCallback(() => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.phone) {
      newErrors.phone = 'Phone is required';
    } else if (!/^\d+$/.test(formData.phone) || formData.phone.length < 5) {
      newErrors.phone = 'Phone must be at least 5 digits (10 digits for India)';
    } else if (formData.countryCode === '91' && formData.phone.length !== 10) {
      // Special validation for India - exactly 10 digits
      newErrors.phone = 'Indian phone numbers must be exactly 10 digits';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6 || formData.password.length > 20) {
      newErrors.password = 'Password must be between 6 and 20 characters';
    }

    if (!formData.firstName) newErrors.firstName = 'First name is required';
    if (!formData.lastName) newErrors.lastName = 'Last name is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleSignUp = async () => {
    if (validateForm()) {
      setIsLoading(true);
      try {
        const response = await registerUser(formData);
        if (response.success) {
          navigation.navigate('AccountVerification', {
            userId: response.userId,
            customerType: response.customerType
          });
        } else {
          Alert.alert("Error", response.message);
        }
      } catch (error) {
        Alert.alert("Error", "Registration failed. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleChange = useCallback((field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user types
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  }, [errors]);

  const handlePhoneChange = useCallback((text: string) => {
    // Remove any non-digit characters
    const cleanText = text.replace(/\D/g, '');
    
    // Apply 10-digit restriction only for India
    if (formData.countryCode === '91' && cleanText.length > 10) {
      return;
    }
    
    handleChange('phone', cleanText);
  }, [formData.countryCode, handleChange]);

  const handleCountryCodeChange = useCallback((value: string) => {
    handleChange('countryCode', value);
    // Re-validate phone number when country code changes
    if (formData.phone) {
      validateForm();
    }
  }, [formData.phone, handleChange, validateForm]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
      style={styles.container}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <View style={styles.logoSection}>
          <Image 
            source={require('../assets/icon.png')} 
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <View style={styles.formContainer}>
          <View style={styles.welcomeSection}>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Enter your details below</Text>
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Profession</Text>
            <LinearGradient
              colors={['#FFFFFF', '#FFECE3']}
              locations={[0.3673, 1.2704]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.pickerGradient}
            >
              <Picker
                selectedValue={formData.profession}
                style={styles.picker}
                onValueChange={(value) => handleChange('profession', value)}
              >
                <Picker.Item label="Professional" value="Professional" />
                <Picker.Item label="Supplier" value="Supplier" />
                <Picker.Item label="Customer" value="Customer" />
              </Picker>
            </LinearGradient>
          </View>

          <View style={styles.inputSection}>
            <LinearGradient
              colors={['#FFFFFF', '#FFECE3']}
              locations={[0.3673, 1.2704]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.inputGradient}
            >
              <View style={styles.inputContainer}>
                <Feather name="mail" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="#999"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={formData.email}
                  onChangeText={(text) => handleChange('email', text)}
                />
              </View>
            </LinearGradient>
            {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Country Code</Text>
            <LinearGradient
              colors={['#FFFFFF', '#FFECE3']}
              locations={[0.3673, 1.2704]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.pickerGradient}
            >
              <Picker
                selectedValue={formData.countryCode}
                style={styles.picker}
                onValueChange={handleCountryCodeChange}
              >
                <Picker.Item label="+91 (India)" value="91" />
                <Picker.Item label="+1 (United States/Canada)" value="1" />
                <Picker.Item label="+44 (United Kingdom)" value="44" />
                <Picker.Item label="+971 (United Arab Emirates)" value="971" />
                <Picker.Item label="+966 (Saudi Arabia)" value="966" />
                <Picker.Item label="+965 (Kuwait)" value="965" />
                <Picker.Item label="+974 (Qatar)" value="974" />
                <Picker.Item label="+973 (Bahrain)" value="973" />
                <Picker.Item label="+968 (Oman)" value="968" />
                <Picker.Item label="+7 (Russia/Kazakhstan)" value="7" />
                <Picker.Item label="+20 (Egypt)" value="20" />
                <Picker.Item label="+27 (South Africa)" value="27" />
                <Picker.Item label="+30 (Greece)" value="30" />
                <Picker.Item label="+31 (Netherlands)" value="31" />
                <Picker.Item label="+32 (Belgium)" value="32" />
                <Picker.Item label="+33 (France)" value="33" />
                <Picker.Item label="+34 (Spain)" value="34" />
                <Picker.Item label="+36 (Hungary)" value="36" />
                <Picker.Item label="+39 (Italy)" value="39" />
                <Picker.Item label="+40 (Romania)" value="40" />
                <Picker.Item label="+41 (Switzerland)" value="41" />
                <Picker.Item label="+43 (Austria)" value="43" />
                <Picker.Item label="+45 (Denmark)" value="45" />
                <Picker.Item label="+46 (Sweden)" value="46" />
                <Picker.Item label="+47 (Norway)" value="47" />
                <Picker.Item label="+48 (Poland)" value="48" />
                <Picker.Item label="+49 (Germany)" value="49" />
                <Picker.Item label="+51 (Peru)" value="51" />
                <Picker.Item label="+52 (Mexico)" value="52" />
                <Picker.Item label="+53 (Cuba)" value="53" />
                <Picker.Item label="+54 (Argentina)" value="54" />
                <Picker.Item label="+55 (Brazil)" value="55" />
                <Picker.Item label="+56 (Chile)" value="56" />
                <Picker.Item label="+57 (Colombia)" value="57" />
                <Picker.Item label="+58 (Venezuela)" value="58" />
                <Picker.Item label="+60 (Malaysia)" value="60" />
                <Picker.Item label="+61 (Australia)" value="61" />
                <Picker.Item label="+62 (Indonesia)" value="62" />
                <Picker.Item label="+63 (Philippines)" value="63" />
                <Picker.Item label="+64 (New Zealand)" value="64" />
                <Picker.Item label="+65 (Singapore)" value="65" />
                <Picker.Item label="+66 (Thailand)" value="66" />
                <Picker.Item label="+81 (Japan)" value="81" />
                <Picker.Item label="+82 (South Korea)" value="82" />
                <Picker.Item label="+84 (Vietnam)" value="84" />
                <Picker.Item label="+86 (China)" value="86" />
                <Picker.Item label="+90 (Turkey)" value="90" />
                <Picker.Item label="+92 (Pakistan)" value="92" />
                <Picker.Item label="+93 (Afghanistan)" value="93" />
                <Picker.Item label="+94 (Sri Lanka)" value="94" />
                <Picker.Item label="+95 (Myanmar)" value="95" />
                <Picker.Item label="+98 (Iran)" value="98" />
              </Picker>
            </LinearGradient>
          </View>

          <View style={styles.inputSection}>
            <LinearGradient
              colors={['#FFFFFF', '#FFECE3']}
              locations={[0.3673, 1.2704]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.inputGradient}
            >
              <View style={styles.inputContainer}>
                <Feather name="phone" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your phone number"
                  placeholderTextColor="#999"
                  keyboardType="phone-pad"
                  value={formData.phone}
                  onChangeText={handlePhoneChange}
                />
              </View>
            </LinearGradient>
            {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
          </View>

          <View style={styles.inputSection}>
            <LinearGradient
              colors={['#FFFFFF', '#FFECE3']}
              locations={[0.3673, 1.2704]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.inputGradient}
            >
              <View style={styles.inputContainer}>
                <Feather name="lock" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#999"
                  secureTextEntry
                  value={formData.password}
                  onChangeText={(text) => handleChange('password', text)}
                />
              </View>
            </LinearGradient>
            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
          </View>

          <View style={styles.inputSection}>
            <LinearGradient
              colors={['#FFFFFF', '#FFECE3']}
              locations={[0.3673, 1.2704]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.inputGradient}
            >
              <View style={styles.inputContainer}>
                <Feather name="user" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your first name"
                  placeholderTextColor="#999"
                  value={formData.firstName}
                  onChangeText={(text) => handleChange('firstName', text)}
                />
              </View>
            </LinearGradient>
            {errors.firstName && <Text style={styles.errorText}>{errors.firstName}</Text>}
          </View>

          <View style={styles.inputSection}>
            <LinearGradient
              colors={['#FFFFFF', '#FFECE3']}
              locations={[0.3673, 1.2704]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.inputGradient}
            >
              <View style={styles.inputContainer}>
                <Feather name="user" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your last name"
                  placeholderTextColor="#999"
                  value={formData.lastName}
                  onChangeText={(text) => handleChange('lastName', text)}
                />
              </View>
            </LinearGradient>
            {errors.lastName && <Text style={styles.errorText}>{errors.lastName}</Text>}
          </View>

          <View style={styles.inputSection}>
            <LinearGradient
              colors={['#FFFFFF', '#FFECE3']}
              locations={[0.3673, 1.2704]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.inputGradient}
            >
              <View style={styles.inputContainer}>
                <Feather name="tag" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter coupon code (optional)"
                  placeholderTextColor="#999"
                  value={formData.couponCode}
                  onChangeText={(text) => handleChange('couponCode', text)}
                />
              </View>
            </LinearGradient>
          </View>

          <View style={styles.inputSection}>
            <LinearGradient
              colors={['#FFFFFF', '#FFECE3']}
              locations={[0.3673, 1.2704]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.inputGradient}
            >
              <View style={styles.inputContainer}>
                <Feather name="key" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter agent ID if any"
                  placeholderTextColor="#999"
                  value={formData.agentId}
                  onChangeText={(text) => handleChange('agentId', text)}
                />
              </View>
            </LinearGradient>
          </View>

          <TouchableOpacity 
            style={[styles.signUpButton, isLoading && styles.disabledButton]} 
            onPress={handleSignUp}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.signUpButtonText}>Sign Up</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.loginLink} 
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginText}>
              Already have an account? <Text style={styles.loginLinkText}>Login</Text>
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
    backgroundColor: '#FFF',
  },
  scrollContainer: {
    flexGrow: 1,
  },
  logoSection: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 0,
  },
  logo: {
    width: 300,
    height: 100,
  },
  formContainer: {
    backgroundColor: '#fff',
    margin: 0,
    paddingLeft: 20,
    paddingRight: 20,
    paddingTop: 20,
    paddingBottom: 20,
    borderRadius: 20,
    flex: 1,
  },
  welcomeSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    color: '#000',
    marginBottom: 8,
    fontFamily: 'UrbanistBold',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    fontFamily: 'UrbanistReg',
  },
  inputSection: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    color: '#000',
    marginBottom: 8,
    fontWeight: '500',
    fontFamily: 'UrbanistReg',
  },
  pickerGradient: {
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#8B645A',
    padding: 1,
    marginBottom: 10,
  },
  picker: {
    width: '100%',
    height: 56,
    backgroundColor: 'transparent',
    fontFamily: 'UrbanistReg',
  },
  inputGradient: {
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
    height: 50,
    backgroundColor: 'transparent',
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
  errorText: {
    color: 'red',
    fontSize: 12,
    alignSelf: 'flex-start',
    marginTop: 4,
    marginLeft: 5,
    fontFamily: 'UrbanistReg',
  },
  signUpButton: {
    backgroundColor: '#003D40',
    borderRadius: 8,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 24,
  },
  signUpButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'UrbanistReg',
  },
  disabledButton: {
    opacity: 0.6,
  },
  loginLink: {
    alignItems: 'center',
    marginBottom: 20,
  },
  loginText: {
    fontSize: 16,
    color: '#666',
    fontFamily: 'UrbanistReg',
  },
  loginLinkText: {
    color: '#0F766E',
    fontWeight: '600',
    fontFamily: 'UrbanistReg',
  },
});

export default SignUpScreen;