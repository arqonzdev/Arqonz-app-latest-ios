import React, { useState } from 'react';
import { Text, TouchableOpacity, TextInput, Alert, StyleSheet } from "react-native";
import { Picker } from '@react-native-picker/picker';
import CalculatorTemplate from '../components/CalculatorTemplate';

const PaintCalculatorScreen = () => {
  const [surfaceType, setSurfaceType] = useState('Interior');
  const [surfaceArea, setSurfaceArea] = useState('');
  const [areaUnit, setAreaUnit] = useState('sqft');
  const [paintBrand, setPaintBrand] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [calculatedArea, setCalculatedArea] = useState('0 Sq.Ft');

  const paintBrands = [
    { label: 'Asian Paints', value: '130' },
    { label: 'Nerolac Paints', value: '87' },
    { label: 'Dulux Paints', value: '170' },
    { label: 'Berger Paints', value: '300' },
  ];

  const calculatePaint = () => {
    const area = parseFloat(surfaceArea);
    const coveragePerLiter = parseFloat(paintBrand);

    if (isNaN(area) || !coveragePerLiter) {
      Alert.alert('Error', 'Please enter a valid surface area and select a paint brand.');
      return;
    }

    // Convert area to square feet if it's in square meters
    let areaInSqFt = area;
    if (areaUnit === 'sqm') {
      areaInSqFt = area * 10.7639; // 1 sqm = 10.7639 sqft
    }

    // Calculate the liters required without wastage
    let totalLitersRequired = areaInSqFt / coveragePerLiter;

    // Add 10% wastage
    totalLitersRequired = Math.ceil(totalLitersRequired * 1.1);

    setCalculatedArea(`Calculating for the total area of ${surfaceArea} ${areaUnit === 'sqft' ? 'Sq.Ft' : 'Sq.M'}`);
    setResult({
      liters: totalLitersRequired,
      coverage: coveragePerLiter
    });
    setShowResults(true);
  };

  const resetCalculator = () => {
    setSurfaceArea('');
    setPaintBrand('');
    setCalculatedArea('0 Sq.Ft');
    setShowResults(false);
  };

  const [result, setResult] = useState({
    liters: 0,
    coverage: 0
  });

  const howToUseContent = (
    <>
      <Text style={styles.resultText}>STEP 1: Let us know whether you are looking paints for Interior Walls or Exterior Walls.</Text>
      <Text style={styles.resultText}>STEP 2: Let us know the total area of the space. Please ensure to deduct the area of any doors or windows to arrive at the final area. Please enter the area in either Sq. Feet or Sq. Metre only.</Text>
      <Text style={styles.resultText}>STEP 3: Select the brand of the paint you want from the dropdown option and click Calculate.</Text>
      <Text style={styles.resultText}>STEP 4: You will get the total liters of paint required.</Text>
      <Text style={styles.noteText}>Note: Total liters of paint required are adjusted by 10% considering for wastage and for single coat only.</Text>
    </>
  );

  const resultContent = showResults && (
    <>
      <Text style={styles.resultText}>
        Paint required: <Text style={styles.resultValue}>{result.liters} L *</Text>
      </Text>
      <Text style={styles.noteText}>*Assuming spread rate of {result.coverage}.00 sq.ft per litre and adjusting 10% for wastage</Text>
    </>
  );

  return (
    <CalculatorTemplate
      title="Paint Calculator"
      showResults={showResults}
      resultContent={resultContent}
      howToUseContent={howToUseContent}
    >
      {/* Surface Type */}
      <Text style={styles.label}>Calculate Paint for:</Text>
      <Picker
        selectedValue={surfaceType}
        onValueChange={(itemValue) => setSurfaceType(itemValue)}
        style={styles.picker}
      >
        <Picker.Item label="Interior" value="Interior" />
        <Picker.Item label="Exterior" value="Exterior" />
      </Picker>

      {/* Surface Area */}
      <Text style={styles.label}>Enter Total Surface Area:</Text>
      <TextInput
        style={styles.input}
        placeholder="0"
        placeholderTextColor="#999"
        keyboardType="numeric"
        value={surfaceArea}
        onChangeText={setSurfaceArea}
      />

      <Text style={styles.label}>Area Unit:</Text>
      <Picker
        selectedValue={areaUnit}
        onValueChange={(itemValue) => setAreaUnit(itemValue)}
        style={styles.picker}
      >
        <Picker.Item label="Sq.Ft" value="sqft" />
        <Picker.Item label="Sq.m" value="sqm" />
      </Picker>

      <Text style={styles.areaOutput}>{calculatedArea}</Text>

      {/* Paint Brand */}
      <Text style={styles.label}>Preferred Brand:</Text>
      <Picker
        selectedValue={paintBrand}
        onValueChange={(itemValue) => setPaintBrand(itemValue)}
        style={styles.picker}
      >
        <Picker.Item label="Select Brand" value="" />
        {paintBrands.map((brand, index) => (
          <Picker.Item key={index} label={brand.label} value={brand.value} />
        ))}
      </Picker>

      {/* Buttons */}
      <TouchableOpacity 
        style={[styles.button, styles.primaryButton]}
        onPress={calculatePaint}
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
  areaOutput: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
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
  noteText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 5,
    fontFamily: 'UrbanistReg',
  },
});

export default PaintCalculatorScreen;