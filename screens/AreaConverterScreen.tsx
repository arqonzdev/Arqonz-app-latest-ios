import React, { useState } from 'react';
import { Text, TouchableOpacity, TextInput, Alert, StyleSheet } from "react-native";
import { Picker } from '@react-native-picker/picker';
import CalculatorTemplate from '../components/CalculatorTemplate';

const AreaConverterScreen = () => {
  const [areaValue, setAreaValue] = useState('');
  const [fromUnit, setFromUnit] = useState('sqft');
  const [toUnit, setToUnit] = useState('sqft');
  const [showResults, setShowResults] = useState(false);

  // Conversion factors for areas to square meters (base unit)
  const conversionToSquareMeters = {
    sqcm: 0.0001,
    sqin: 0.00064516,
    sqft: 0.092903,
    sqyd: 0.836127,
    sqm: 1,
    acre: 4046.86,
    ha: 10000,
    sqkm: 1e6,
    sqmi: 2.59e6,
  };

  const calculateConversion = () => {
    const value = parseFloat(areaValue);

    if (isNaN(value) || value <= 0) {
      Alert.alert('Error', 'Please enter a valid area value.');
      return;
    }

    // Convert to square meters (base unit), then to the target unit
    const areaInSquareMeters = value * conversionToSquareMeters[fromUnit as keyof typeof conversionToSquareMeters];
    const convertedArea = areaInSquareMeters / conversionToSquareMeters[toUnit as keyof typeof conversionToSquareMeters];

    setResult({
      originalValue: value,
      originalUnit: fromUnit,
      convertedValue: convertedArea,
      convertedUnit: toUnit
    });
    setShowResults(true);
  };

  const resetCalculator = () => {
    setAreaValue('');
    setFromUnit('sqft');
    setToUnit('sqft');
    setShowResults(false);
  };

  const [result, setResult] = useState({
    originalValue: 0,
    originalUnit: '',
    convertedValue: 0,
    convertedUnit: ''
  });

  const howToUseContent = (
    <>
      <Text style={styles.resultText}>STEP 1: Begin by entering the value you wish to convert in the "Enter Value" field.</Text>
      <Text style={styles.resultText}>STEP 2: Choose the unit of measurement for your input value (e.g., square foot, square meter, acre) from the dropdown menu next to the input field.</Text>
      <Text style={styles.resultText}>STEP 3: In the "Convert To" section, select the unit you want to convert the value into. For example, if you're converting square feet to square meters, choose "Square meter" from the dropdown.</Text>
      <Text style={styles.resultText}>STEP 4: Click the "CALCULATE NOW" button to view the converted result in the results section below.</Text>
    </>
  );

  const resultContent = showResults && (
    <>
      <Text style={styles.resultText}>
        {result.originalValue} {result.originalUnit} ={' '}
        <Text style={styles.resultValue}>{result.convertedValue.toFixed(4)} {result.convertedUnit}</Text>
      </Text>
    </>
  );

  return (
    <CalculatorTemplate
      title="Area Converter"
      showResults={showResults}
      resultContent={resultContent}
      howToUseContent={howToUseContent}
    >
      {/* Enter Value */}
      <Text style={styles.label}>Enter Value:</Text>
      <TextInput
        style={styles.input}
        placeholder="0"
        placeholderTextColor="#999"
        keyboardType="numeric"
        value={areaValue}
        onChangeText={setAreaValue}
      />
      
      <Text style={styles.label}>From Unit:</Text>
      <Picker
        selectedValue={fromUnit}
        onValueChange={(itemValue) => setFromUnit(itemValue)}
        style={styles.picker}
      >
        <Picker.Item label="Square cm" value="sqcm" />
        <Picker.Item label="Square inch" value="sqin" />
        <Picker.Item label="Square foot" value="sqft" />
        <Picker.Item label="Square yard" value="sqyd" />
        <Picker.Item label="Square meter" value="sqm" />
        <Picker.Item label="Acre" value="acre" />
        <Picker.Item label="Hectare" value="ha" />
        <Picker.Item label="Square km" value="sqkm" />
        <Picker.Item label="Square mile" value="sqmi" />
      </Picker>

      <Text style={styles.label}>To Unit:</Text>
      <Picker
        selectedValue={toUnit}
        onValueChange={(itemValue) => setToUnit(itemValue)}
        style={styles.picker}
      >
        <Picker.Item label="Square cm" value="sqcm" />
        <Picker.Item label="Square inch" value="sqin" />
        <Picker.Item label="Square foot" value="sqft" />
        <Picker.Item label="Square yard" value="sqyd" />
        <Picker.Item label="Square meter" value="sqm" />
        <Picker.Item label="Acre" value="acre" />
        <Picker.Item label="Hectare" value="ha" />
        <Picker.Item label="Square km" value="sqkm" />
        <Picker.Item label="Square mile" value="sqmi" />
      </Picker>

      {/* Buttons */}
      <TouchableOpacity 
        style={[styles.button, styles.primaryButton]}
        onPress={calculateConversion}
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

export default AreaConverterScreen;