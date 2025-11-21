import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../App';
import NotificationDropdown from './NotificationDropdown';

interface HeaderProps {
  toggleSidebar: () => void;
}

type HeaderNavigationProp = StackNavigationProp<RootStackParamList>;

const DashboardHeader: React.FC<HeaderProps> = ({ toggleSidebar }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const navigation = useNavigation<HeaderNavigationProp>();
  const insets = useSafeAreaInsets();

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
  };

  const handleSeeAllNotifications = () => {
    setShowNotifications(false);
    navigation.navigate('Notifications');
  };

  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <View style={styles.headerContent}>
        <TouchableOpacity onPress={toggleSidebar} style={styles.menuButton}>
          <Feather name="menu" size={24} color="#333" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Dashboard</Text>
        
        <View style={styles.rightIcons}>
          <View>
            <TouchableOpacity 
              style={styles.iconButton} 
              onPress={toggleNotifications}
            >
              <Ionicons name="notifications" size={24} color="#333" />
            </TouchableOpacity>
            
            <NotificationDropdown 
              visible={showNotifications}
              onClose={() => setShowNotifications(false)}
              onSeeAll={handleSeeAllNotifications}
            />
          </View>
          
          <TouchableOpacity style={styles.profileButton}>
            <Image 
              source={require('../assets/logo.png')} 
              style={styles.profilePic}
              defaultSource={require('../assets/logo.png')}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#FFFFFF',
    paddingBottom: 10,
    borderBottomColor: '#EEEEEE',
    borderBottomWidth: 1,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  menuButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    padding: 5,
    marginRight: 10,
  },
  profileButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
  },
  profilePic: {
    width: '100%',
    height: '100%',
  }
});

export default DashboardHeader;