// hooks/useLocation.ts
import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { Alert } from 'react-native';

const useLocation = () => {
  const [location, setLocation] = useState<string>('Detecting...');

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("Permission Denied", "Allow location access to fetch your current location.");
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
      console.error("Error getting location: ", error);
      setLocation("Error fetching location");
    }
  };

  return location;
};

export default useLocation;