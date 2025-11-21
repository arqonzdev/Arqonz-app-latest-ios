import React, { useState } from 'react';
import { Text, TouchableOpacity, TextInput, Alert, StyleSheet } from "react-native";
import { Picker } from '@react-native-picker/picker';
import CalculatorTemplate from '../components/CalculatorTemplate';

const WallpaperCalculatorScreen = () => {
  const [surfaceArea, setSurfaceArea] = useState('');
  const [areaUnit, setAreaUnit] = useState('sqft');
  const [wallpaperSize, setWallpaperSize] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [calculatedArea, setCalculatedArea] = useState('0 Sq.Ft');

  const wallpaperSizes = [
    { label: 'EXCEL MODERN BYTES - 50 SQ.FT', value: '50' },
    { label: 'EXCEL AVENUE/AVENTUS/AURORIA/DUNE/DARAE/CELEBRATION - 59 SQ.FT', value: '59' },
    { label: 'EXCEL DYNA/OPULENCE/AURA/DIVA/FIORI/GLITZ AND GLAM/SUPERHIT - 57 SQ.FT', value: '57' },
    { label: 'STENNA CASBENE/FORENA/SW02/SW-01 - 59.2 SQ.FT', value: '59.2' },
    { label: 'STENNA SE-02/SE-04/SE-06/SE-07/SB-01 - 56.7 SQ.FT', value: '56.7' },
    { label: 'STENNA SE-03/SE-04/SE-05/SE-06/SE-07/SE-09/SW-02 - 63 SQ.FT', value: '63' },
    { label: 'STENNA SE-01/SE-10 - 50.3 SQ.FT', value: '50.3' },
    { label: 'STENNA SW03/SW04/SW05/SW06/SW07/MATIE - 60.9 SQ.FT', value: '60.9' },
    { label: 'UDC ELLIPSE/NOOR - 56.9 SQ.FT', value: '56.9' },
    { label: 'UDC ELLIPSE - 75.3 SQ.FT', value: '75.3' },
    { label: 'UDC ARK/BETA/SPIRIT - 57 SQ.FT', value: '57' },
    { label: 'UDC ARK/SPIRIT - 67.8 SQ.FT', value: '67.8' },
    { label: 'STENNA SLK11/SLK12/EDITION - 106CM5.2MTR', value: '106' },
  ];

  const calculateWallpaper = () => {
    const area = parseFloat(surfaceArea);
    const wallpaperArea = parseFloat(wallpaperSize);

    if (isNaN(area) || !wallpaperArea) {
      Alert.alert('Error', 'Please enter a valid surface area and select a wallpaper size.');
      return;
    }

    // Convert area to square feet if it's in square meters
    let areaInSqFt = area;
    if (areaUnit === 'sqm') {
      areaInSqFt = area * 10.7639; // 1 sqm = 10.7639 sqft
    }

    // Calculate the number of rolls required without wastage
    let totalRollsRequired = areaInSqFt / wallpaperArea;

    // Add 10% wastage
    totalRollsRequired = Math.ceil(totalRollsRequired * 1.1);

    setCalculatedArea(`Calculating for the total area of ${surfaceArea} ${areaUnit === 'sqft' ? 'Sq.Ft' : 'Sq.M'}`);
    setResult({
      rolls: totalRollsRequired
    });
    setShowResults(true);
  };

  const resetCalculator = () => {
    setSurfaceArea('');
    setWallpaperSize('');
    setCalculatedArea('0 Sq.Ft');
    setShowResults(false);
  };

  const [result, setResult] = useState({
    rolls: 0
  });

  const howToUseContent = (
    <>
      <Text style={styles.resultText}>STEP 1: Let us know the total area of the space. Please ensure to deduct the area of any doors or windows to arrive at the final area. Please enter the area in either Sq. Feet or Sq. Metre only.</Text>
      <Text style={styles.resultText}>STEP 2: Select the size of the wallpaper you want from the dropdown option and click Calculate.</Text>
      <Text style={styles.resultText}>STEP 3: You will get the total number of rolls required.</Text>
      <Text style={styles.noteText}>Note: Total rolls required are adjusted by 10% considering for wastage and design matching.</Text>
    </>
  );

  const resultContent = showResults && (
    <>
      <Text style={styles.resultText}>
        Total Rolls of wallpaper: <Text style={styles.resultValue}>{result.rolls} pcs *</Text>
      </Text>
      <Text style={styles.noteText}>*Adjusting for 10% wastage.</Text>
    </>
  );

  return (
    <CalculatorTemplate
      title="Wallpaper Calculator"
      showResults={showResults}
      resultContent={resultContent}
      howToUseContent={howToUseContent}
    >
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

      {/* Wallpaper Size */}
      <Text style={styles.label}>Select Wallpaper Size:</Text>
      <Picker
        selectedValue={wallpaperSize}
        onValueChange={(itemValue) => setWallpaperSize(itemValue)}
        style={styles.picker}
      >
        <Picker.Item label="Select Size" value="" />
        {wallpaperSizes.map((size, index) => (
          <Picker.Item key={index} label={size.label} value={size.value} />
        ))}
      </Picker>

      {/* Buttons */}
      <TouchableOpacity 
        style={[styles.button, styles.primaryButton]}
        onPress={calculateWallpaper}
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

export default WallpaperCalculatorScreen;