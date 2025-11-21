import React, { useState } from 'react';
import { Text, TouchableOpacity, TextInput, Alert, StyleSheet } from "react-native";
import { Picker } from '@react-native-picker/picker';
import CalculatorTemplate from '../components/CalculatorTemplate';

const BrickCalculatorScreen = () => {
  const [wallLength, setWallLength] = useState('');
  const [wallHeight, setWallHeight] = useState('');
  const [brickType, setBrickType] = useState('half');
  const [showResults, setShowResults] = useState(false);

  const calculateBricks = () => {
    const length = parseFloat(wallLength);
    const height = parseFloat(wallHeight);

    if (isNaN(length) || isNaN(height) || length <= 0 || height <= 0) {
      Alert.alert('Error', 'Please enter valid wall dimensions.');
      return;
    }

    // Brick dimensions in feet (approx.)
    const brickDimensions = {
      half: { length: 0.75, height: 0.25 }, // Half brick (4.5 inch)
      full: { length: 0.75, height: 0.5 }  // Full brick (9 inch)
    };

    // Fetch selected brick dimensions
    const selectedBrick = brickDimensions[brickType as keyof typeof brickDimensions];

    // Calculate area of the wall and single brick
    const wallArea = length * height; // in square feet
    const brickArea = selectedBrick.length * selectedBrick.height; // in square feet

    // Calculate number of bricks (add 10% for mortar and breakage)
    const numberOfBricks = Math.ceil(wallArea / brickArea * 1.1);

    setResult(numberOfBricks);
    setShowResults(true);
  };

  const resetCalculator = () => {
    setWallLength('');
    setWallHeight('');
    setBrickType('half');
    setShowResults(false);
  };

  const [result, setResult] = useState(0);

  const howToUseContent = (
    <>
      <Text style={styles.resultText}>Enter the height of the wall in feet in the input field labeled "Wall Height".</Text>
      <Text style={styles.resultText}>Enter the length of the wall in feet in the input field labeled "Wall Length".</Text>
      <Text style={styles.resultText}>Select the brick size from the dropdown menu:</Text>
      <Text style={styles.resultText}>• Half Brick (4.5 inch) for thinner walls.</Text>
      <Text style={styles.resultText}>• Full Brick (9 inch) for thicker walls.</Text>
      <Text style={styles.resultText}>Click the "Calculate" button to determine the number of bricks required.</Text>
      <Text style={styles.resultText}>The result will display the total number of bricks needed based on your inputs.</Text>
    </>
  );

  const resultContent = showResults && (
    <Text style={styles.resultText}>
      Number of bricks required: <Text style={styles.resultValue}>{result}</Text>
    </Text>
  );

  return (
    <CalculatorTemplate
      title="Bricks Calculator"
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

      {/* Brick Size */}
      <Text style={styles.label}>Brick Size:</Text>
      <Picker
        selectedValue={brickType}
        onValueChange={(itemValue) => setBrickType(itemValue)}
        style={styles.picker}
      >
        <Picker.Item label="Half Brick (4.5 inch)" value="half" />
        <Picker.Item label="Full brick (9 inch)" value="full" />
      </Picker>

      {/* Buttons */}
      <TouchableOpacity 
        style={[styles.button, styles.primaryButton]}
        onPress={calculateBricks}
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
    width: '100%',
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

export default BrickCalculatorScreen;