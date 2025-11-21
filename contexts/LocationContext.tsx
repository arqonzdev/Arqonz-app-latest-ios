import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import * as Location from 'expo-location';
import { Alert } from 'react-native';

interface LocationContextType {
  location: string;
  isLoading: boolean;
  error: string | null;
  refreshLocation: () => Promise<void>;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const useLocationContext = () => {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error('useLocationContext must be used within a LocationProvider');
  }
  return context;
};

interface LocationProviderProps {
  children: ReactNode;
}

export const LocationProvider: React.FC<LocationProviderProps> = ({ children }) => {
  const [location, setLocation] = useState<string>('Detecting...');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const getLocation = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("Permission Denied", "Allow location access to fetch your current location.");
        setLocation("Permission Denied");
        setIsLoading(false);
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
      setError("Error fetching location");
      setLocation("Error fetching location");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getLocation();
  }, []);

  const refreshLocation = async () => {
    await getLocation();
  };

  return (
    <LocationContext.Provider value={{ location, isLoading, error, refreshLocation }}>
      {children}
    </LocationContext.Provider>
  );
};