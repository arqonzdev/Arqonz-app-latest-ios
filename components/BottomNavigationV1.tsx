import React, { useState } from 'react';
import { View, TouchableOpacity, Image, StyleSheet, Animated } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../App';

type NavigationProp = StackNavigationProp<RootStackParamList>;

const BottomNavigation: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [activeTab, setActiveTab] = useState('home');
  
  // Animation values for scaling
  const homeScale = new Animated.Value(1);
  const supportScale = new Animated.Value(1);
  const centerScale = new Animated.Value(1);
  const profileScale = new Animated.Value(1);

  // Animate tab press
  const animatePress = (tabName: string) => {
    setActiveTab(tabName);
    
    // Reset all scales
    Animated.parallel([
      Animated.spring(homeScale, { toValue: tabName === 'home' ? 1.2 : 1, useNativeDriver: true }),
      Animated.spring(supportScale, { toValue: tabName === 'support' ? 1.2 : 1, useNativeDriver: true }),
      Animated.spring(centerScale, { toValue: tabName === 'center' ? 1.2 : 1, useNativeDriver: true }),
      Animated.spring(profileScale, { toValue: tabName === 'profile' ? 1.2 : 1, useNativeDriver: true })
    ]).start();
  };

  // Handle navigation logic
  const handleNavigation = (tabName: string) => {
    animatePress(tabName);
    
    switch(tabName) {
      case 'home':
        navigation.navigate('Home');
        break;
      case 'support':
        // Navigate to support screen or implement support action
        break;
      case 'center':
        // Navigate to center screen or implement center action
        break;
      case 'profile':
        navigation.navigate('Login');
        break;
    }
  };

  return (
    <View style={styles.bottomNav}>
      <TouchableOpacity 
        style={styles.navItem} 
        onPress={() => handleNavigation('home')}
      >
        <Animated.View style={[
          styles.iconContainer, 
          { 
            transform: [{ scale: homeScale }],
            backgroundColor: activeTab === 'home' ? '#E0F7F4' : 'transparent'
          }
        ]}>
          <Image 
            source={require('../assets/icons/home_icon.png')} 
            style={[
              styles.navIcon, 
              { tintColor: activeTab === 'home' ? '#12A88F' : '#999' }
            ]} 
          />
        </Animated.View>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.navItem} 
        onPress={() => handleNavigation('support')}
      >
        <Animated.View style={[
          styles.iconContainer, 
          { 
            transform: [{ scale: supportScale }],
            backgroundColor: activeTab === 'support' ? '#E0F7F4' : 'transparent'
          }
        ]}>
          <Image 
            source={require('../assets/icons/support_agent.png')} 
            style={[
              styles.navIcon, 
              { tintColor: activeTab === 'support' ? '#12A88F' : '#999' }
            ]} 
          />
        </Animated.View>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.navItem} 
        onPress={() => handleNavigation('center')}
      >
        <Animated.View style={[
          styles.iconContainer, 
          { 
            transform: [{ scale: centerScale }],
            backgroundColor: activeTab === 'center' ? '#E0F7F4' : 'transparent'
          }
        ]}>
          <Image 
            source={require('../assets/icons/mic_double.png')} 
            style={[
              styles.navIcon, 
              { tintColor: activeTab === 'center' ? '#12A88F' : '#999' }
            ]} 
          />
        </Animated.View>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.navItem} 
        onPress={() => handleNavigation('profile')}
      >
        <Animated.View style={[
          styles.iconContainer, 
          { 
            transform: [{ scale: profileScale }],
            backgroundColor: activeTab === 'profile' ? '#E0F7F4' : 'transparent'
          }
        ]}>
          <Image 
            source={require('../assets/icons/user_icon.png')} 
            style={[
              styles.navIcon, 
              { tintColor: activeTab === 'profile' ? '#12A88F' : '#999' }
            ]} 
          />
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: 'white',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingHorizontal: 10,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
});

export default BottomNavigation;