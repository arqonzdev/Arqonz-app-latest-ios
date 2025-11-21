import React, { useState } from 'react';
import { Text, TouchableOpacity, TextInput, Alert, StyleSheet } from "react-native";
import CalculatorTemplate from '../components/CalculatorTemplate';

const WallPlasterCalculatorScreen = () => {
  const [wallLength, setWallLength] = useState('');
  const [wallHeight, setWallHeight] = useState('');
  const [showResults, setShowResults] = useState(false);

  const calculatePlaster = () => {
    const length = parseFloat(wallLength);
    const height = parseFloat(wallHeight);

    if (isNaN(length) || isNaN(height) || length <= 0 || height <= 0) {
      Alert.alert('Error', 'Please enter valid dimensions for the wall.');
      return;
    }

    // Constants
    const plasterThickness = 0.012; // in meters (interior side assumed)
    const mortarMixRatio = { cement: 1, sand: 4 }; // 1:4 ratio
    const plasterWastage = 1.15; // 15% extra
    const cementDensity = 1440; // kg/m³
    const cubicMeterToCubicFeet = 35.3147; // Conversion factor

    // Calculations
    const wallArea = length * 0.3048 * height * 0.3048; // Convert feet to meters and calculate area
    const plasterVolume = wallArea * plasterThickness * plasterWastage; // Volume of plaster needed in m³

    const cementVolume = (plasterVolume / (mortarMixRatio.cement + mortarMixRatio.sand)) * mortarMixRatio.cement; // Cement in m³
    const sandVolumeInCubicFeet = (plasterVolume / (mortarMixRatio.cement + mortarMixRatio.sand)) * mortarMixRatio.sand * cubicMeterToCubicFeet; // Sand in ft³

    const cementWeight = cementVolume * cementDensity; // Cement in kg

    setResult({
      cement: cementWeight,
      sand: sandVolumeInCubicFeet
    });
    setShowResults(true);
  };

  const resetCalculator = () => {
    setWallLength('');
    setWallHeight('');
    setShowResults(false);
  };

  const [result, setResult] = useState({
    cement: 0,
    sand: 0
  });

  const howToUseContent = (
    <>
      <Text style={styles.resultText}>Enter the height of the wall in feet in the input field labeled "Wall Height".</Text>
      <Text style={styles.resultText}>Enter the length of the wall in feet in the input field labeled "Wall Length".</Text>
      <Text style={styles.resultText}>Click the "Calculate" button to determine the required materials.</Text>
      <Text style={styles.resultText}>The result will display:</Text>
      <Text style={styles.resultText}>• The amount of cement needed (in Kg).</Text>
      <Text style={styles.resultText}>• The amount of sand needed (in cubic feet).</Text>
    </>
  );

  const resultContent = showResults && (
    <>
      <Text style={styles.resultText}>
        Cement Required: <Text style={styles.resultValue}>{result.cement.toFixed(2)} kg</Text>
      </Text>
      <Text style={styles.resultText}>
        Sand Required: <Text style={styles.resultValue}>{result.sand.toFixed(2)} ft³</Text>
      </Text>
    </>
  );

  return (
    <CalculatorTemplate
      title="Wall Plaster Calculator"
      showResults={showResults}
      resultContent={resultContent}
      howToUseContent={howToUseContent}
    >
      {/* Wall Length */}
      <Text style={styles.label}>Wall Length (ft):</Text>
      <TextInput
        style={styles.input}
        placeholder="0"
        placeholderTextColor="#999"
        keyboardType="numeric"
        value={wallLength}
        onChangeText={setWallLength}
      />

      {/* Wall Height */}
      <Text style={styles.label}>Wall Height (ft):</Text>
      <TextInput
        style={styles.input}
        placeholder="0"
        placeholderTextColor="#999"
        keyboardType="numeric"
        value={wallHeight}
        onChangeText={setWallHeight}
      />

      {/* Buttons */}
      <TouchableOpacity 
        style={[styles.button, styles.primaryButton]}
        onPress={calculatePlaster}
      >
        <Text style={[styles.buttonText, styles.primaryButtonText]}>CALCULATE NOW</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        style={[styles.button, styles.secondaryButton]}
        onPress={resetCalculator}
      >
        <Text style={[styles.buttonText, styles.secondaryButtonText]}>RESET</Text>
      </TouchableOpacity>
    </CalculatorTemplate>
  );
};

const styles = StyleSheet.create({
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: '#333',
    fontFamily: 'UrbanistBold',
  },
  input: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: '#EAE2DE',
    borderRadius: 10,
    paddingHorizontal: 15,
    backgroundColor: '#FFFFFF',
    marginBottom: 20,
    fontSize: 16,
    color: '#333',
    fontFamily: 'UrbanistReg',
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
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

export default WallPlasterCalculatorScreen;