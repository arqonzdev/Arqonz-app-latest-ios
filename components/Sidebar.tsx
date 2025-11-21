import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image,
  ScrollView
} from 'react-native';
import { 
  Feather, 
  Ionicons, 
  AntDesign
} from '@expo/vector-icons';
import { useAuth } from "../context/AuthContext";
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

type MenuItem = 
  | {
      icon: string;
      name: string;
      type: string;
      screen: string;
      special?: never;
    }
  | {
      icon: string;
      name: string;
      type: string;
      special: true;
      screen?: never;
    };

type MenuSection = {
  title: string;
  items: MenuItem[];
};

interface SidebarProps {
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const { logout, user } = useAuth();
  const navigation = useNavigation();

  const professionalMenuItems: MenuSection[] = [
    {
      title: 'MAIN',
      items: [
        { icon: 'home', name: 'Project', type: 'Ionicons', screen: 'Projects' },
        { icon: 'user', name: 'Requirements', type: 'AntDesign', screen: 'Requirements' },
        { icon: 'file-text', name: 'Enquiries', type: 'Feather', screen: 'Enquiries' },
        { icon: 'calendar', name: 'Endorsements', type: 'Feather', screen: 'Endorsements' },
        { icon: 'credit-card', name: 'Buy Credits', type: 'Feather', screen: 'PricingScreen' }
      ]
    },
    {
      title: 'SETTINGS',
      items: []
    }
  ];

  const supplierMenuItems: MenuSection[] = [
    {
      title: 'MAIN',
      items: [
        { icon: 'box', name: 'Products', type: 'Feather', screen: 'Products' },
        { icon: 'file-text', name: 'BOQs', type: 'Feather', screen: 'BOQList' },
        { icon: 'user', name: 'Requirements', type: 'AntDesign', screen: 'Requirements' },
        { icon: 'file-text', name: 'Enquiries', type: 'Feather', screen: 'Enquiries' },
        { icon: 'calendar', name: 'Endorsements', type: 'Feather', screen: 'Endorsements' },
        { icon: 'rocket', name: 'AQ-IQ', type: 'Ionicons', special: true },
        { icon: 'credit-card', name: 'Buy Credits', type: 'Feather', screen: 'PricingScreen' }
      ]
    },
    {
      title: 'SETTINGS',
      items: []
    }
  ];

  const menuItems = user?.customerType === 'Supplier' ? supplierMenuItems : professionalMenuItems;

  const handleNavigation = (item: MenuItem) => {
    if ('screen' in item) {
      navigation.navigate(item.screen as never);
      onClose();
    }
  };

  const renderIcon = (icon: string, type: string, special?: true) => {
    if (special) {
      return (
        <Image
          source={require('../assets/icon.png')}
          style={styles.specialIcon}
        />
      );
    }
    switch (type) {
      case 'Feather':
        return <Feather name={icon as any} size={22} color="#003D40" />;
      case 'Ionicons':
        return <Ionicons name={icon as any} size={22} color="#003D40" />;
      case 'AntDesign':
        return <AntDesign name={icon as any} size={22} color="#003D40" />;
      default:
        return <Feather name={icon as any} size={22} color="#003D40" />;
    }
  };

  return (
    <LinearGradient
      colors={['#F5E6D3', '#FFFFFF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <ScrollView>
        {/* Header Section */}
        <LinearGradient
          colors={['#003D40', '#0F766E']}
          style={styles.headerSection}
        >
          <View style={styles.headerContent}>
            <Image 
              source={require('../assets/logo.png')} 
              style={styles.profileImage}
            />
            <View style={styles.profileInfo}>
              <Text style={styles.profileType}>{user?.customerType?.toUpperCase() || ''}</Text>
              <Text style={styles.profileName}>
                {user?.name ? user.name.charAt(0).toUpperCase() + user.name.slice(1).toLowerCase() : ''}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <AntDesign name="left" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Menu Sections */}
        <View style={styles.menuContainer}>
          {menuItems.map((section, sectionIndex) => (
            <View key={sectionIndex} style={styles.menuSection}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              
              {section.items.map((item, itemIndex) => (
                <TouchableOpacity 
                  key={itemIndex} 
                  style={styles.menuItem}
                  onPress={() => handleNavigation(item)}
                >
                  <View style={styles.menuIcon}>
                    {renderIcon(
                      item.icon, 
                      item.type, 
                      'special' in item ? item.special : undefined
                    )}
                  </View>
                  <Text style={styles.menuText}>{item.name}</Text>
                  <Feather name="chevron-right" size={18} color="#8B645A" style={styles.arrowIcon} />
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </View>

        {/* Bottom Section */}
        <View style={styles.bottomSection}>
          <TouchableOpacity 
            style={styles.logoutButton} 
            onPress={async () => {
              await logout();
              navigation.replace('LoginWithPassword' as never);
            }}
          >
            <Feather name="log-out" size={20} color="#FFFFFF" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerSection: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImage: { 
    width: 60, 
    height: 60, 
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#FFFFFF'
  },
  profileInfo: { 
    marginLeft: 15, 
    flex: 1 
  },
  profileType: { 
    fontSize: 13, 
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'UrbanistReg',
    marginBottom: 2
  },
  profileName: { 
    fontSize: 18, 
    color: '#FFFFFF',
    fontFamily: 'UrbanistBold'
  },
  closeButton: { 
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20
  },
  menuContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  menuSection: { 
    marginBottom: 15 
  },
  sectionTitle: { 
    fontSize: 12, 
    color: '#8B645A',
    fontFamily: 'UrbanistBold',
    marginBottom: 10,
    letterSpacing: 1
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 15,
    marginBottom: 5,
    borderRadius: 12,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  menuIcon: { 
    width: 24, 
    marginRight: 15 
  },
  specialIcon: { 
    width: 24, 
    height: 24 
  },
  menuText: { 
    flex: 1,
    fontSize: 16,
    color: '#003D40',
    fontFamily: 'UrbanistReg'
  },
  arrowIcon: {
    opacity: 0.7
  },
  bottomSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#003D40',
    paddingVertical: 12,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginLeft: 10,
    fontFamily: 'UrbanistBold'
  },
});

export default Sidebar;