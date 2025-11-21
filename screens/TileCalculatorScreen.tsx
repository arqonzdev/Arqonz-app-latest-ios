import React, { useState } from 'react';
import { Text, TouchableOpacity, TextInput, Alert, StyleSheet } from "react-native";
import { Picker } from '@react-native-picker/picker';
import CalculatorTemplate from '../components/CalculatorTemplate';

const TileCalculatorScreen = () => {
  const [surfaceType, setSurfaceType] = useState('floor');
  const [surfaceArea, setSurfaceArea] = useState('');
  const [areaUnit, setAreaUnit] = useState('sqft');
  const [tileSize, setTileSize] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [calculatedArea, setCalculatedArea] = useState('0 Sq.Ft');

  const tileSizes = [
    { label: '1200x600 MM (7.75 sq.ft)', value: '7.75' },
    { label: '600x300 MM (1.94 sq.ft)', value: '1.94' },
    { label: '600x600 MM (3.87 sq.ft)', value: '3.87' },
    { label: '450x300 MM (1.45 sq.ft)', value: '1.45' },
    { label: '1600x800 MM (13.78 sq.ft)', value: '13.78' },
    { label: '300x300 MM (0.97 sq.ft)', value: '0.97' },
    { label: '1800x1200 MM (23.23 sq.ft)', value: '23.23' },
    { label: '2400x800 MM (20.67 sq.ft)', value: '20.67' },
    { label: '400x400 MM (1.72 sq.ft)', value: '1.72' },
    { label: '800x800 MM (6.89 sq.ft)', value: '6.89' },
    { label: '2400x1200 MM (31.15 sq.ft)', value: '31.15' },
    { label: '605x605 MM (3.94 sq.ft)', value: '3.94' },
    { label: '1214x193 MM (2.52 sq.ft)', value: '2.52' },
    { label: '1200x1200 MM (15.5 sq.ft)', value: '15.5' },
    { label: '1200x200 MM (2.58 sq.ft)', value: '2.58' },
    { label: '1000x200 MM (2.15 sq.ft)', value: '2.15' },
    { label: '1200x195 MM (2.52 sq.ft)', value: '2.52' },
    { label: '3100x1400 MM (46.69 sq.ft)', value: '46.69' },
    { label: '600x99 MM (0.64 sq.ft)', value: '0.64' },
    { label: '1214x141 MM (1.84 sq.ft)', value: '1.84' },
    { label: '800x130 MM (1.12 sq.ft)', value: '1.12' },
    { label: '1200x196 MM (2.53 sq.ft)', value: '2.53' },
    { label: '600x150 MM (0.97 sq.ft)', value: '0.97' },
    { label: '914x147 MM (1.45 sq.ft)', value: '1.45' },
    { label: '300x200 MM (0.65 sq.ft)', value: '0.65' },
    { label: '1219x225 MM (2.96 sq.ft)', value: '2.96' },
    { label: '1000x1000 MM (10.76 sq.ft)', value: '10.76' },
    { label: '600x145 MM (0.94 sq.ft)', value: '0.94' },
    { label: '395x395 MM (1.68 sq.ft)', value: '1.68' },
    { label: '300x100 MM (0.32 sq.ft)', value: '0.32' },
    { label: '600x1200 MM (7.75 sq.ft)', value: '7.75' },
  ];

  const calculateTiles = () => {
    const area = parseFloat(surfaceArea);
    const tileArea = parseFloat(tileSize);

    if (isNaN(area) || !tileArea) {
      Alert.alert('Error', 'Please enter a valid surface area and select a tile size.');
      return;
    }

    // Convert area to square feet if it's in square meters
    let areaInSqFt = area;
    if (areaUnit === 'sqm') {
      areaInSqFt = area * 10.7639; // 1 sqm = 10.7639 sqft
    }

    // Calculate the number of tiles required without wastage
    let totalTilesRequired = areaInSqFt / tileArea;

    // Add 10% wastage
    totalTilesRequired = Math.ceil(totalTilesRequired * 1.1);

    // Calculate the number of boxes required (assuming 4 tiles per box)
    const totalBoxesRequired = Math.ceil(totalTilesRequired / 4);

    setCalculatedArea(`Calculating for the total area of ${surfaceArea} ${areaUnit === 'sqft' ? 'Sq.Ft' : 'Sq.M'}`);
    setResult({
      tiles: totalTilesRequired,
      boxes: totalBoxesRequired
    });
    setShowResults(true);
  };

  const resetCalculator = () => {
    setSurfaceArea('');
    setTileSize('');
    setCalculatedArea('0 Sq.Ft');
    setShowResults(false);
  };

  const [result, setResult] = useState({
    tiles: 0,
    boxes: 0
  });

  const howToUseContent = (
    <>
      <Text style={styles.resultText}>STEP 1: Let us know whether you are looking for floor tiles or wall tiles.</Text>
      <Text style={styles.resultText}>STEP 2: Let us know the total area of the space. Please ensure to deduct the area of any doors or windows to arrive at the final area. Please enter the area in either Sq. Feet or Sq. Metre only.</Text>
      <Text style={styles.resultText}>STEP 3: Select the size of the tile you want from the dropdown option and click Calculate.</Text>
      <Text style={styles.resultText}>STEP 4: You will get the total number of tiles required or total number of boxes of tiles required.</Text>
      <Text style={styles.noteText}>Note : Total tiles required are adjusted by 10% considering for wastage and design matching. It is assumed 4 tiles per box as a standard to calculate boxes.</Text>
    </>
  );

  const resultContent = showResults && (
    <>
      <Text style={styles.resultText}>
        Tile pieces required: <Text style={styles.resultValue}>{result.tiles} pcs *</Text>
      </Text>
      <Text style={styles.resultText}>
        Total boxes required: <Text style={styles.resultValue}>{result.boxes} boxes #</Text>
      </Text>
      <Text style={styles.noteText}>*Adjusting for 10% wastage.</Text>
      <Text style={styles.noteText}>#Assuming 4 Pcs per box.</Text>
    </>
  );

  return (
    <CalculatorTemplate
      title="Tile Calculator"
      showResults={showResults}
      resultContent={resultContent}
      howToUseContent={howToUseContent}
    >
      {/* Surface Type */}
      <Text style={styles.label}>Calculate Tiles for:</Text>
      <Picker
        selectedValue={surfaceType}
        onValueChange={(itemValue) => setSurfaceType(itemValue)}
        style={styles.picker}
      >
        <Picker.Item label="Floor" value="floor" />
        <Picker.Item label="Wall" value="wall" />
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

      {/* Tile Size */}
      <Text style={styles.label}>Select Tile Size:</Text>
      <Picker
        selectedValue={tileSize}
        onValueChange={(itemValue) => setTileSize(itemValue)}
        style={styles.picker}
      >
        <Picker.Item label="Select Size" value="" />
        {tileSizes.map((size, index) => (
          <Picker.Item key={index} label={size.label} value={size.value} />
        ))}
      </Picker>

      {/* Buttons */}
      <TouchableOpacity 
        style={[styles.button, styles.primaryButton]}
        onPress={calculateTiles}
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

export default TileCalculatorScreen;