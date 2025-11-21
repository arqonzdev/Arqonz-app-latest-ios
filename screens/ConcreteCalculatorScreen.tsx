import React, { useState } from 'react';
import { Text, TouchableOpacity, TextInput, Alert, StyleSheet } from "react-native";
import { Picker } from '@react-native-picker/picker';
import CalculatorTemplate from '../components/CalculatorTemplate';

const ConcreteCalculatorScreen = () => {
  const [wallLength, setWallLength] = useState('');
  const [wallWidth, setWallWidth] = useState('');
  const [wallHeight, setWallHeight] = useState('');
  const [concreteMix, setConcreteMix] = useState('1');
  const [showResults, setShowResults] = useState(false);

  const calculateConcrete = () => {
    const length = parseFloat(wallLength);
    const width = parseFloat(wallWidth);
    const height = parseFloat(wallHeight);

    if (isNaN(length) || isNaN(width) || isNaN(height) || length <= 0 || width <= 0 || height <= 0) {
      Alert.alert('Error', 'Please enter valid dimensions for the wall.');
      return;
    }

    // Constants
    const concreteMixRatios = {
      "1": { cement: 1, sand: 1.5, stone: 3 }, // 1:1.5:3
      "2": { cement: 1, sand: 2, stone: 4 },   // 1:2:4
      "3": { cement: 1, sand: 3, stone: 6 },   // 1:3:6
      "4": { cement: 1, sand: 4, stone: 8 },   // 1:4:8
      "5": { cement: 1, sand: 5, stone: 10 },  // 1:5:10
    };

    const mixRatio = concreteMixRatios[concreteMix as keyof typeof concreteMixRatios];
    if (!mixRatio) {
      Alert.alert('Error', 'Invalid concrete mix selected.');
      return;
    }

    const cementDensity = 1440; // kg/m³
    const cubicMeterToCubicFeet = 35.3147;

    // Calculate volume of wall
    const wallVolume = length * width * height; // ft³
    const wallVolumeInCubicMeters = wallVolume / cubicMeterToCubicFeet; // Convert ft³ to m³

    // Calculate total mix volume
    const totalParts = mixRatio.cement + mixRatio.sand + mixRatio.stone;
    const cementVolume = (wallVolumeInCubicMeters * mixRatio.cement) / totalParts;
    const sandVolume = (wallVolumeInCubicMeters * mixRatio.sand) / totalParts;
    const stoneVolume = (wallVolumeInCubicMeters * mixRatio.stone) / totalParts;

    // Convert volumes
    const cementWeight = cementVolume * cementDensity; // kg
    const sandVolumeInCubicFeet = sandVolume * cubicMeterToCubicFeet; // ft³
    const stoneVolumeInCubicFeet = stoneVolume * cubicMeterToCubicFeet; // ft³

    setResult({
      cement: cementWeight,
      sand: sandVolumeInCubicFeet,
      stone: stoneVolumeInCubicFeet
    });
    setShowResults(true);
  };

  const resetCalculator = () => {
    setWallLength('');
    setWallWidth('');
    setWallHeight('');
    setConcreteMix('1');
    setShowResults(false);
  };

  const [result, setResult] = useState({
    cement: 0,
    sand: 0,
    stone: 0
  });

  const howToUseContent = (
    <>
      <Text style={styles.resultText}>STEP 1: Enter the length of the wall in feet in the "Wall Length" field.</Text>
      <Text style={styles.resultText}>STEP 2: Enter the width of the wall in feet in the "Wall Width" field.</Text>
      <Text style={styles.resultText}>STEP 3: Enter the height of the wall in feet in the "Wall Height" field.</Text>
      <Text style={styles.resultText}>STEP 4: Select the concrete mix ratio from the dropdown menu.</Text>
      <Text style={styles.resultText}>STEP 5: Click the "CALCULATE NOW" button to view the required materials.</Text>
      <Text style={styles.resultText}>Note: Results show the quantities of cement, sand, and stone needed for the specified wall dimensions.</Text>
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
      <Text style={styles.resultText}>
        Stone Required: <Text style={styles.resultValue}>{result.stone.toFixed(2)} ft³</Text>
      </Text>
    </>
  );

  return (
    <CalculatorTemplate
      title="Concrete Calculator"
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

      {/* Wall Width */}
      <Text style={styles.label}>Wall Width (ft):</Text>
      <TextInput
        style={styles.input}
        placeholder="0"
        placeholderTextColor="#999"
        keyboardType="numeric"
        value={wallWidth}
        onChangeText={setWallWidth}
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

      {/* Concrete Mix */}
      <Text style={styles.label}>Concrete Mix:</Text>
      <Picker
        selectedValue={concreteMix}
        onValueChange={(itemValue) => setConcreteMix(itemValue)}
        style={styles.picker}
      >
        <Picker.Item label="1:1.5:3" value="1" />
        <Picker.Item label="1:2:4" value="2" />
        <Picker.Item label="1:3:6" value="3" />
        <Picker.Item label="1:4:8" value="4" />
        <Picker.Item label="1:5:10" value="5" />
      </Picker>

      {/* Buttons */}
      <TouchableOpacity 
        style={[styles.button, styles.primaryButton]}
        onPress={calculateConcrete}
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
  picker: {
    height: 50,
    borderWidth: 1,
    borderColor: '#EAE2DE',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    marginBottom: 20,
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

export default ConcreteCalculatorScreen;