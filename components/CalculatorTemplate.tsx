import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  View, Text, StyleSheet, TouchableOpacity, ScrollView, 
  TextInput, StatusBar, Platform 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../App';
import Header from './Header';
import BottomNavigation from './BottomNavigation';
import { useFonts } from 'expo-font';

import { useLocationContext } from '../contexts/LocationContext';

interface CalculatorTemplateProps {
  title: string;
  children: React.ReactNode;
  showResults?: boolean;
  resultContent?: React.ReactNode;
  howToUseContent?: React.ReactNode;
}

type CalculatorNavigationProp = StackNavigationProp<RootStackParamList>;

const CalculatorTemplate: React.FC<CalculatorTemplateProps> = ({
  title,
  children,
  showResults = false,
  resultContent,
  howToUseContent
}) => {
  const navigation = useNavigation<CalculatorNavigationProp>();
  const { location } = useLocationContext();

  let [fontsLoaded] = useFonts({
    'UrbanistReg': require('../assets/fonts/Urbanist-Regular.ttf'),
    'UrbanistBold': require('../assets/fonts/Urbanist-Bold.ttf')
  });

  if (!fontsLoaded) {
    return <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}><ActivityIndicator size="large" /></View>;
  }

  return (
    <SafeAreaView style={[styles.container, styles.safeArea]}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
      
      <Header location={location} />
      
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollViewContent}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>{title}</Text>
          <Text style={styles.heroSubtitle}>Calculate with precision</Text>
        </View>

        {/* Calculator Content */}
        <View style={styles.calculatorContainer}>
          {children}
        </View>

        {/* Results Section */}
        {showResults && resultContent && (
          <View style={styles.resultsSection}>
            <Text style={styles.sectionTitle}>Results</Text>
            {resultContent}
          </View>
        )}

        {/* How To Use Section */}
        {howToUseContent && (
          <View style={styles.howToSection}>
            <Text style={styles.sectionTitle}>How To Use</Text>
            {howToUseContent}
          </View>
        )}

        <View style={styles.bottomSpacing} />
      </ScrollView>

      <BottomNavigation />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollViewContent: {
    flexGrow: 1,
    paddingBottom: 90, // Space for bottom navigation
  },
  heroSection: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
  },
  heroTitle: {
    fontSize: 20,
    color: '#333',
    textAlign: 'left',
    marginBottom: 5,
    fontFamily: 'UrbanistBold',
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'left',
    marginBottom: 15,
    fontFamily: 'UrbanistReg',
  },
  calculatorContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#EAE2DE',
    shadowColor: '#E4C7B8',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 14.7,
    elevation: 4,
  },
  resultsSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#EAE2DE',
    shadowColor: '#E4C7B8',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 14.7,
    elevation: 4,
  },
  howToSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#EAE2DE',
    shadowColor: '#E4C7B8',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 14.7,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    color: '#333',
    marginBottom: 15,
    fontFamily: 'UrbanistBold',
  },
  bottomSpacing: {
    height: 20,
  },
  // Common form styles
  formField: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: '#333',
    fontFamily: 'UrbanistBold',
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: '#EAE2DE',
    borderRadius: 10,
    paddingHorizontal: 15,
    backgroundColor: '#FFFFFF',
    marginRight: 10,
    fontSize: 16,
    color: '#333',
    fontFamily: 'UrbanistReg',
  },
  pickerContainer: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#EAE2DE',
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  picker: {
    height: 50,
    width: '100%',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    marginHorizontal: 5,
  },
  primaryButton: {
    backgroundColor: '#003D40',
  },
  secondaryButton: {
    backgroundColor: '#F5E6D3',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'UrbanistBold',
  },
  primaryButtonText: {
    color: '#FFFFFF',
  },
  secondaryButtonText: {
    color: '#333',
  },
  resultText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    fontFamily: 'UrbanistReg',
    lineHeight: 24,
  },
  resultValue: {
    fontWeight: 'bold',
    color: '#12A88F',
    fontFamily: 'UrbanistBold',
  },
});

export default CalculatorTemplate;