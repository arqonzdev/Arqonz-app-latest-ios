import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, TextInput, StatusBar, Platform, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../App';
import BottomNavigation from '../components/BottomNavigation';
import { useLocationContext } from '../contexts/LocationContext';
import * as LinearGradient from 'expo-linear-gradient';

import { useFonts } from 'expo-font';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

const HomeScreen = () => {
  const carouselItems = [1, 2, 3, 4];
  const { location } = useLocationContext();
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const [searchQuery, setSearchQuery] = useState('');

  let [fontsLoaded] = useFonts({
    'UrbanistReg': require('../assets/fonts/Urbanist-Regular.ttf'),
    'UrbanistBold': require('../assets/fonts/Urbanist-Bold.ttf')
  });

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigation.navigate('Search', { keyword: searchQuery });
    }
  };

  if (!fontsLoaded) {
    return <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}><ActivityIndicator size="large" /></View>;
  }

  return (
    <SafeAreaView style={[styles.container, styles.safeArea]}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
      
      {/* Custom Header */}
      <View style={styles.header}>
        <View style={styles.locationContainer}>
          <Ionicons name="location-outline" size={16} color="#666" />
          <Text style={styles.locationText} numberOfLines={1} ellipsizeMode="tail">
            {typeof location === 'string' ? location : 'Loading location...'}
          </Text>
          <Ionicons name="chevron-down" size={16} color="#666" />
        </View>
        <View style={styles.headerRight}>
          {/* <TouchableOpacity style={styles.menuButton}>
            <Feather name="menu" size={24} color="#333" />
          </TouchableOpacity> */}
          <View style={styles.profileContainer}>
            <Image 
              source={require('../assets/HomeBanner.jpeg')} 
              style={styles.profileImage}
            />
          </View>
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContent}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>A new way of connection is here</Text>
          <Text style={styles.heroSubtitle}>Explore with AI</Text>
          
          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <View style={styles.searchInputContainer}>
              <Feather name="search" size={20} color="#999" style={styles.searchIcon} />
              <TextInput 
                style={styles.searchInput}
                placeholder="Search for professionals, services..."
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={handleSearch}
              />
            </View>
            <TouchableOpacity onPress={handleSearch}>
              <LinearGradient.LinearGradient
                colors={['#FFECE3', '#E4C7B8']}
                style={styles.searchButton}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
              >
                <Text style={styles.searchButtonText}>Search</Text>
              </LinearGradient.LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Category Icons */}
          <View style={styles.categoryRow}>
            <TouchableOpacity style={styles.categoryItem} onPress={() => navigation.navigate('Architects')}>
              <View style={styles.categoryIcon}>
                <Image source={require('../assets/icons/architectLog.png')} style={styles.categoryImage} />
              </View>
              <Text style={styles.categoryText}>Architect</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.categoryItem} onPress={() => navigation.navigate('Builders')}>
              <View style={styles.categoryIcon}>
                <Image source={require('../assets/icons/BuildersLog.png')} style={styles.categoryImage} />
              </View>
              <Text style={styles.categoryText}>Builders</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.categoryItem} onPress={() => navigation.navigate('Contractors')}>
              <View style={styles.categoryIcon}>
                <Image source={require('../assets/icons/contractorsLog.png')} style={styles.categoryImage} />
              </View>
              <Text style={styles.categoryText}>Contractors</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.categoryItem} onPress={() => navigation.navigate('Designers')}>
              <View style={styles.categoryIcon}>
                <Image source={require('../assets/icons/DesignersLog.png')} style={styles.categoryImage} />
              </View>
              <Text style={styles.categoryText}>Designers</Text>
            </TouchableOpacity>
          </View>

          {/* Spacing between rows */}
          <View style={styles.rowSpacing} />

          {/* Second Category Row */}
          <View style={styles.categoryRowSecond}>
            <TouchableOpacity style={styles.categoryItem} onPress={() => navigation.navigate('Engineers')}>
              <View style={styles.categoryIcon}>
                <Image source={require('../assets/icons/EngineersLog.png')} style={styles.categoryImage} />
              </View>
              <Text style={styles.categoryText}>Engineers</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.categoryItem} onPress={() => navigation.navigate('Manufacturers')}>
              <View style={styles.categoryIcon}>
                <Image source={require('../assets/icons/ManufacturerLog.png')} style={styles.categoryImage} />
              </View>
              <Text style={styles.categoryText}>Manufacturers</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Professionals Card */}
        

        {/* Softwares Section */}
        

        {/* Calculators Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Explore with Tools</Text>
            
          </View>
          
          <View style={styles.calculatorGrid}>
            <TouchableOpacity 
              style={styles.calculatorCard} 
              onPress={() => navigation.navigate('TileCalculator')}
            >
              <View style={styles.calculatorIcon}>
                <Image source={require('../assets/icons/TileCal.png')} style={styles.calculatorImage} />
              </View>
              <Text style={styles.calculatorTitle}>Tile Calculator</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.calculatorCard} 
              onPress={() => navigation.navigate('WallpaperCalculator')}
            >
              <View style={styles.calculatorIcon}>
                <Image source={require('../assets/icons/WallCal.png')} style={styles.calculatorImage} />
              </View>
              <Text style={styles.calculatorTitle}>Wall Paper Calculator</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.calculatorCard} 
              onPress={() => navigation.navigate('PaintCalculator')}
            >
              <View style={styles.calculatorIcon}>
                <Image source={require('../assets/icons/PaintCal.png')} style={styles.calculatorImage} />
              </View>
              <Text style={styles.calculatorTitle}>Paint Calculator</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.calculatorCard} 
              onPress={() => navigation.navigate('PaintCalculator')}
            >
              <View style={styles.calculatorIcon}>
                <Image source={require('../assets/icons/BrickCal.png')} style={styles.calculatorImage} />
              </View>
              <Text style={styles.calculatorTitle}>Brick Calculator</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.calculatorCard} 
              onPress={() => navigation.navigate('WallPlasterCalculator')}
            >
              <View style={styles.calculatorIcon}>
                <Image source={require('../assets/icons/WallPlasterCal.png')} style={styles.calculatorImage} />
              </View>
              <Text style={styles.calculatorTitle}>Wall plaster Calculator</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.calculatorCard} 
              onPress={() => navigation.navigate('ConcreteCalculator')}
            >
              <View style={styles.calculatorIcon}>
                <Image source={require('../assets/icons/ConcreteCal.png')} style={styles.calculatorImage} />
              </View>
              <Text style={styles.calculatorTitle}>Concrete Calculator</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.calculatorCard} 
              onPress={() => navigation.navigate('LengthConverter')}
            >
              <View style={styles.calculatorIcon}>
                <Image source={require('../assets/icons/LengthCal.png')} style={styles.calculatorImage} />
              </View>
              <Text style={styles.calculatorTitle}>Length Converter</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.calculatorCard} 
              onPress={() => navigation.navigate('AreaConverter')}
            >
              <View style={styles.calculatorIcon}>
                <Image source={require('../assets/icons/AreaCal.png')} style={styles.calculatorImage} />
              </View>
              <Text style={styles.calculatorTitle}>Area Converter</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      <BottomNavigation />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollViewContent: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '60%',
  },
  locationText: {
    fontSize: 14,
    color: '#666',
    marginHorizontal: 5,
    maxWidth: '80%',
    fontFamily: 'UrbanistReg',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuButton: {
    marginRight: 15,
  },
  profileContainer: {
    width: 35,
    height: 35,
    borderRadius: 20,
    overflow: 'hidden',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  scrollView: {
    flex: 1,
  },
  heroSection: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#FFFFFF',
  },
  heroTitle: {
    fontSize: 15,
    color: '#333',
    textAlign: 'center',
    marginBottom: 5,
    fontFamily: 'UrbanistReg',
  },
  heroSubtitle: {
    fontSize: 20,
    color: '#333',
    textAlign: 'center',
    marginBottom: 25,
    fontFamily: 'UrbanistBold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F3F3',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginBottom: 25,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    fontFamily: 'UrbanistReg',
  },
  searchButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 5,
    marginLeft: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonText: {
    color: '#333',
    fontFamily: 'UrbanistBold',
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  categoryRowSecond: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 20,
  },
  rowSpacing: {
    height: 20,
  },
  categoryItem: {
    alignItems: 'center',
    width: '23%',

    borderRadius: 15,        // Added border radius
    borderWidth: 1,          // Added border width
    borderColor: '#EAE2DE',  // Added border color
    padding: 8,              // Added some padding
    backgroundColor: '#FFF', // Added white background
    shadowColor: '#E4C7B8',  // Changed shadow color
    shadowOffset: { width: 2, height: 0 },  // Updated shadow offset
    shadowOpacity: 0.7,      // Updated shadow opacity (0.7 for 70%)
    shadowRadius: 14.7,      // Updated shadow radius
    elevation: 4,            // Added elevation for Android
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 15,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    
    
    
  },
  categoryImage: {
    width: 55,
    height: 55,
    resizeMode: 'contain',
  },
  categoryText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontFamily: 'UrbanistBold',
  },
  professionalsCardContainer: {
    marginHorizontal: 20,
    marginVertical: 20,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  professionalsCardGradient: {
    padding: 20,
  },
  profsmallimg: {
    width: 25,
    height: 25,
    borderRadius: 12.5,
    marginRight: -5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  professionalsContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  professionalsIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#8b645aab',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  professionalsText: {
    flex: 1,
  },
  professionalsTitle: {
    fontSize: 18,
    color: '#333',
    fontFamily: 'UrbanistBold',
  },
  professionalsSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
    fontFamily: 'UrbanistReg',
  },
  avatarGroup: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  avatar: {
    // width: 25,
    // height: 25,
    // borderRadius: 12.5,
    // marginRight: -5,
    // borderWidth: 2,
    // borderColor: '#FFFFFF',
  },
  connectButton: {
    backgroundColor: '#10B981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  connectButtonText: {
    color: '#FFFFFF',
    marginRight: 5,
    fontSize: 12,
    fontFamily: 'UrbanistBold',
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    color: '#333',
    fontFamily: 'UrbanistBold',
  },
  seeAllText: {
    fontSize: 14,
    color: '#6366F1',
    fontFamily: 'UrbanistReg',
  },
  softwareGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  softwareItem: {
    alignItems: 'center',
    width: '22%',
  },
  softwareIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  softwareImage: {
    width: 30,
    height: 30,
    resizeMode: 'contain',
  },
  softwareText: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
    fontFamily: 'UrbanistBold',
  },
  calculatorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  calculatorCard: {
    width: '23%',
    alignItems: 'center',
    marginBottom: 20,
  },
  calculatorIcon: {
    width: 55,
    height: 55,
    borderRadius: 15,
    backgroundColor: '#FFF7ED',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  calculatorImage: {
    width: 45,
    height: 45,
    resizeMode: 'contain',
  },
  calculatorTitle: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
    lineHeight: 14,
    fontFamily: 'UrbanistBold',
  },
  bottomSpacing: {
    height: 20,
  },
});

export default HomeScreen;