import React, { useState } from 'react';
import { View, TouchableOpacity, Image, StyleSheet, Animated, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../App';
import { useAuth } from '../context/AuthContext';

type NavigationProp = StackNavigationProp<RootStackParamList>;

const BottomNavigation: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute();
  const { user } = useAuth();

  // Animated values for each tab
  const [homePosition] = useState(new Animated.Value(0));
  const [supportPosition] = useState(new Animated.Value(0));
  const [micPosition] = useState(new Animated.Value(0));
  const [profilePosition] = useState(new Animated.Value(0));

  // Animate tab selection
  const animateTab = (tabPosition: Animated.Value) => {
    Animated.sequence([
      Animated.timing(tabPosition, {
        toValue: -15, // Lift up
        duration: 150,
        useNativeDriver: true
      }),
      Animated.spring(tabPosition, {
        toValue: 0,
        friction: 3,
        tension: 40,
        useNativeDriver: true
      })
    ]).start();
  };

  // Determine active route
  const getActiveRoute = () => {
    switch(route.name) {
      case 'Home': return 'home';
      case 'Login': return 'profile';
      default: return '';
    }
  };

  const [activeTab, setActiveTab] = useState(getActiveRoute());

  const handleNavigation = (tabName: string) => {
    setActiveTab(tabName);
    
    switch(tabName) {
      case 'home':
        animateTab(homePosition);
        navigation.navigate('Home');
        break;
      case 'support':
        animateTab(supportPosition);
        // Navigate to support screen
        navigation.navigate('AQIQ', { user });
        break;
      case 'mic':
        animateTab(micPosition);
        // Navigate to mic/center action
          navigation.navigate('ProductsListingScreen');
        break;
      case 'profile':
        animateTab(profilePosition);
        if (user) {
          const customerType = user.customerType || "Architect";
          if (customerType === "Professional") {
            navigation.navigate("ProfessionalDashboard", { user });
          } else if (customerType === "Supplier") {
            navigation.navigate("SupplierDashboard", { user });
          } else {
            // For all other customer types (Architect, Builder, Contractor, etc.), navigate to Dashboard
            navigation.navigate("Dashboard", { user });
          }
        } else {
          navigation.navigate('Login');
        }
        break;
    }
  };

  // Render single tab with lift animation
  const renderTab = (
    tabName: string, 
    icon: any, 
    position: Animated.Value
  ) => {
    const isActive = activeTab === tabName;
    
    return (
      <TouchableOpacity 
        style={styles.navItem} 
        onPress={() => handleNavigation(tabName)}
      >
        <Animated.View 
          style={[
            styles.tabContainer,
            {
              transform: [{ translateY: position }],
              backgroundColor: isActive ? 'rgba(18, 168, 143, 0.1)' : 'transparent',
            }
          ]}
        >
          <Image 
            source={icon} 
            style={[
              styles.navIcon,
              { 
                tintColor: isActive ? '#12A88F' : '#999',
                opacity: isActive ? 1 : 0.6
              }
            ]} 
          />
        </Animated.View>
      </TouchableOpacity>
    );
  };

  const customerType = user?.customerType || "Architect";
  
  // Add logout button for customers
  const renderLogoutButton = () => {
    const { logout } = useAuth();
    
    const handleLogout = async () => {
      Alert.alert(
        "Confirm Logout",
        "Are you sure you want to logout?",
        [
          {
            text: "Cancel",
            style: "cancel"
          },
          {
            text: "Logout",
            style: "destructive",
            onPress: async () => {
              await logout();
              navigation.replace('LoginWithPassword');
            }
          }
        ]
      );
    };
    
    return (
      <TouchableOpacity 
        style={styles.navItem} 
        onPress={handleLogout}
      >
        <View style={styles.tabContainer}>
          <Image 
            source={require('../assets/icons/user_icon.png')} 
            style={[
              styles.navIcon,
              { 
                tintColor: '#999',
                opacity: 0.6
              }
            ]} 
          />
        </View>
      </TouchableOpacity>
    );
  };
  
  return (
    <View style={styles.bottomNav}>
      {renderTab('home', require('../assets/icons/home_icon.png'), homePosition)}
      {renderTab('support', require('../assets/icons/AQ-IQ-Logo.png'), supportPosition)}
      {renderTab('mic', require('../assets/icons/Products_icon.png'), micPosition)}
      {/* Show profile tab for Professionals/Suppliers, logout for all other users */}
      {(customerType === "Professional" || customerType === "Supplier") ? 
        renderTab('profile', require('../assets/icons/user_icon.png'), profilePosition) :
        renderLogoutButton()
      }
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
  tabContainer: {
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