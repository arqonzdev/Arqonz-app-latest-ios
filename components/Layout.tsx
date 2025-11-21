import React, { useState, useEffect, ReactNode } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';

// Define the prop types
interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [location, setLocation] = useState<string>('Detecting...');

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocation("Permission Denied");
        return;
      }
      let locationData = await Location.getCurrentPositionAsync({});
      let address = await Location.reverseGeocodeAsync({
        latitude: locationData.coords.latitude,
        longitude: locationData.coords.longitude,
      });
      if (address.length > 0) {
        setLocation(`${address[0].city}, ${address[0].country}`);
      } else {
        setLocation("Location not found");
      }
    } catch (error) {
      setLocation("Error fetching location");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.header}>
          <View style={styles.locationContainer}>
            <Text style={styles.locationLabel}>Location</Text>
            <View style={styles.locationSelector}>
              <Ionicons name="location-outline" size={20} color="white" />
              <Text style={styles.locationText}>{location}</Text>
              <Feather name="chevron-down" size={20} color="white" />
            </View>
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <Feather name="bell" size={22} color="white" />
          </TouchableOpacity>
        </View>
        <View style={styles.searchContainer}>
          <Feather name="search" size={20} color="#777" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search ..."
            placeholderTextColor="#999"
          />
        </View>
      </View>

      <View style={styles.content}>{children}</View>

      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Image source={require('../assets/icons/AQ-IQ-Logo.png')} style={styles.navIcon} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Image source={require('../assets/icons/support_agent.png')} style={styles.navSupportIcon} />
          <Text style={styles.navText}>Support</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Image source={require('../assets/icons/mic_double.png')} style={styles.navIconMike} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  headerContainer: { backgroundColor: '#12A88F', padding: 15 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  locationContainer: { flexDirection: 'column' },
  locationLabel: { fontSize: 12, color: 'white' },
  locationSelector: { flexDirection: 'row', alignItems: 'center' },
  locationText: { color: 'white', marginLeft: 5 },
  notificationButton: { padding: 10 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
  },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1 },
  content: { flex: 1 },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#ddd',
  },
  navItem: { alignItems: 'center' },
  navIcon: { width: 40, height: 40 },
  navSupportIcon: { width: 30, height: 30 },
  navIconMike: { width: 40, height: 40 },
  navText: { fontSize: 12, marginTop: 5 },
});

export default Layout;
