import React, { useState } from 'react';
import { Text, TouchableOpacity, TextInput, Alert, StyleSheet, View } from "react-native";
import { Picker } from '@react-native-picker/picker';
import CalculatorTemplate from '../components/CalculatorTemplate';

const LengthConverterScreen = () => {
  const [lengthValue, setLengthValue] = useState('');
  const [fromUnit, setFromUnit] = useState('ft');
  const [toUnit, setToUnit] = useState('m');
  const [showResults, setShowResults] = useState(false);

  // Conversion factors to meters (base unit)
  const conversionToMeters = {
    mm: 0.001,
    cm: 0.01,
    in: 0.0254,
    ft: 0.3048,
    yd: 0.9144,
    m: 1,
    fur: 201.168,
    km: 1000,
    mi: 1609.34,
    nmi: 1852,
  };

  const calculateConversion = () => {
    const value = parseFloat(lengthValue);

    if (isNaN(value) || value <= 0) {
      Alert.alert('Error', 'Please enter a valid length value.');
      return;
    }

    // Convert to meters (base unit) first, then to target unit
    const lengthInMeters = value * conversionToMeters[fromUnit as keyof typeof conversionToMeters];
    const convertedLength = lengthInMeters / conversionToMeters[toUnit as keyof typeof conversionToMeters];

    setResult({
      originalValue: value,
      originalUnit: fromUnit,
      convertedValue: convertedLength,
      convertedUnit: toUnit
    });
    setShowResults(true);
  };

  const resetCalculator = () => {
    setLengthValue('');
    setFromUnit('ft');
    setToUnit('m');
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
      <Text style={styles.resultText}>STEP 1: Start by typing the numerical value you want to convert in the "Enter Value" field.</Text>
      <Text style={styles.resultText}>STEP 2: Choose the unit of measurement for this value (e.g., millimeters, feet, miles) from the dropdown menu next to the input field.</Text>
      <Text style={styles.resultText}>STEP 3: In the "Convert To" section, select the unit you want to convert the value into. For instance, if you want to convert from feet to meters, select "Meters" from the dropdown.</Text>
      <Text style={styles.resultText}>STEP 4: Click the "CALCULATE NOW" button to see the converted result displayed in the results section below.</Text>
    </>
  );

  const resultContent = showResults && (
    <Text style={styles.resultText}>
      {result.originalValue} {result.originalUnit} ={' '}
      <Text style={styles.resultValue}>{result.convertedValue.toFixed(4)} {result.convertedUnit}</Text>
    </Text>
  );

  return (
    <CalculatorTemplate
      title="Length Converter"
      showResults={showResults}
      resultContent={resultContent}
      howToUseContent={howToUseContent}
    >
      {/* Enter Value */}
      <Text style={styles.label}>Enter Value:</Text>
      <View style={styles.inputGroup}>
        <TextInput
          style={styles.input}
          placeholder="0"
          placeholderTextColor="#999"
          keyboardType="numeric"
          value={lengthValue}
          onChangeText={setLengthValue}
        />
        <Picker
          selectedValue={fromUnit}
          onValueChange={(itemValue) => setFromUnit(itemValue)}
          style={styles.picker}
        >
          <Picker.Item label="Millimeters" value="mm" />
          <Picker.Item label="Centimeters" value="cm" />
          <Picker.Item label="Inches" value="in" />
          <Picker.Item label="Feet" value="ft" />
          <Picker.Item label="Yards" value="yd" />
          <Picker.Item label="Meters" value="m" />
          <Picker.Item label="Furlongs" value="fur" />
          <Picker.Item label="Kilometers" value="km" />
          <Picker.Item label="Miles" value="mi" />
          <Picker.Item label="Nautical miles" value="nmi" />
        </Picker>
      </View>

      {/* Convert To */}
      <Text style={styles.label}>Convert To:</Text>
      <Picker
        selectedValue={toUnit}
        onValueChange={(itemValue) => setToUnit(itemValue)}
        style={styles.picker}
      >
        <Picker.Item label="Millimeters" value="mm" />
        <Picker.Item label="Centimeters" value="cm" />
        <Picker.Item label="Inches" value="in" />
        <Picker.Item label="Feet" value="ft" />
        <Picker.Item label="Yards" value="yd" />
        <Picker.Item label="Meters" value="m" />
        <Picker.Item label="Furlongs" value="fur" />
        <Picker.Item label="Kilometers" value="km" />
        <Picker.Item label="Miles" value="mi" />
        <Picker.Item label="Nautical miles" value="nmi" />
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
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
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
  picker: {
    flex: 1,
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

export default LengthConverterScreen;