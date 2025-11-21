// components/Header.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../App';
import NotificationDropdown from './NotificationDropdown';

interface HeaderProps {
  location: string;
}

type HeaderNavigationProp = StackNavigationProp<RootStackParamList>;

const Header: React.FC<HeaderProps> = ({ location }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const navigation = useNavigation<HeaderNavigationProp>();

  const handleSearch = () => {
    if (searchQuery.trim().length > 0) {
      navigation.navigate('Search', { keyword: searchQuery });
      setSearchQuery('');
    }
  };

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
  };

  const handleSeeAllNotifications = () => {
    setShowNotifications(false);
    navigation.navigate('Notifications');
  };

  return (
    <View style={styles.headerContainer}>
      {/* Main Header */}
      <View style={styles.header}>
        <View style={styles.locationContainer}>
          <Ionicons name="location-outline" size={16} color="#666" />
          <Text style={styles.locationText} numberOfLines={1} ellipsizeMode="tail">
            {location}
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

      {/* Search Bar - Only shown when needed */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Feather name="search" size={20} color="#999" style={styles.searchIcon} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search"
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
        </View>
        <TouchableOpacity onPress={handleSearch}>
          <View style={styles.searchButton}>
            <Text style={styles.searchButtonText}>Search</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: '#FFFFFF',
    paddingBottom: 15,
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F3F3',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginHorizontal: 20,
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
    backgroundColor: '#E4C7B8',
  },
  searchButtonText: {
    color: '#333',
    fontFamily: 'UrbanistBold',
  },
});

export default Header;