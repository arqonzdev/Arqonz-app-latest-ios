import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  StatusBar,
  Linking
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";
import { StackScreenProps } from "@react-navigation/stack";
import { Ionicons } from '@expo/vector-icons';
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/dashboard-Page-header";
import BottomNavigation from "../components/BottomNavigation";
import { API_URL } from "../config";
import BackHeader from '../components/BackHeader';

type BOQ = {
  id: string;
  title: string;
  expireDate: string;
  city: string;
  productsCount: number;
};

type RootStackParamList = {
  ProfessionalDashboard: { user: any };
  BOQList: { user: any };
  BOQDetail: { boqId: string };
};

type Props = StackScreenProps<RootStackParamList, "BOQList">;

const BOQListScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [enabledBOQs, setEnabledBOQs] = useState<BOQ[]>([]);
  const [disabledBOQs, setDisabledBOQs] = useState<BOQ[]>([]);

  // Function to filter out expired BOQs
  const filterNonExpiredBOQs = (boqs: BOQ[]) => {
    const now = new Date();
    return boqs.filter(boq => {
      if (!boq.expireDate) return false; // If no expiry date, exclude
      const expireDate = new Date(boq.expireDate);
      return expireDate > now; // Only include if expiry date is in the future
    });
  };

  useEffect(() => {
    const fetchBOQs = async () => {
      if (user) {
        try {
          const response = await fetch(`${API_URL}/api/professional-boqs/${user.customerID}`);
          const data = await response.json();
          if (data.success) {
            // Filter out expired BOQs before setting state
            const nonExpiredEnabled = filterNonExpiredBOQs(data.data.enabledRequirements || []);
            const nonExpiredDisabled = filterNonExpiredBOQs(data.data.disabledRequirements || []);
            
            setEnabledBOQs(nonExpiredEnabled);
            setDisabledBOQs(nonExpiredDisabled);
          }
        } catch (error) {
          console.error("Error fetching BOQs:", error);
        }
      }
      setLoading(false);
    };
    fetchBOQs();
  }, [user]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleBOQPress = (boqId: string) => {
    navigation.navigate('BOQDetail', { boqId });
  };

  
  const calculateTimeLeft = (expireDate: string) => {
    if (!expireDate) return "No expiry date";
    
    const now = new Date();
    const expire = new Date(expireDate);
    const diff = expire.getTime() - now.getTime();
    
    if (diff <= 0) return "Expired";
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    let timeLeft = "";
    if (days > 0) timeLeft += `${days}Days `;
    timeLeft += `${hours}hrs ${minutes}mins ${seconds}secs`;
    
    return timeLeft;
  };

  if (loading || !user) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Sidebar */}
      {sidebarOpen && (
        <View style={styles.sidebarContainer}>
          <Sidebar onClose={toggleSidebar} />
        </View>
      )}
      
      {/* Main Content */}
      <View style={[styles.mainContent, sidebarOpen && styles.blurBackground]}>
        {/* Header */}
        <BackHeader title="BOQ Listing" onBack={() => navigation.goBack()} />
        <DashboardHeader toggleSidebar={toggleSidebar} />
        
        {/* Page title and subtitle */}
        <View style={styles.titleContainer}>
          <Text style={styles.pageTitle}>Active BOQs</Text>
          <Text style={styles.pageSubtitle}>See the latest active BOQs on Arqonz</Text>
        </View>
        
        {/* BOQs List */}
        <ScrollView style={styles.scrollView}>
          <View style={styles.tableContainer}>
            {/* Table Header */}
            <View style={styles.tableHeader}>
              <Text style={[styles.headerText, styles.titleColumn]}>Title</Text>
              <Text style={[styles.headerText, styles.expiryColumn]}>Time Remaining</Text>
              <Text style={[styles.headerText, styles.cityColumn]}>City</Text>
            </View>
            
            {/* Enabled BOQs - Only non-expired ones are displayed */}
            {enabledBOQs.length > 0 ? (
              enabledBOQs.map((boq, index) => (
                <TouchableOpacity 
                  key={`enabled-${index}`}
                  style={styles.tableRowEnabled}
                  onPress={() => handleBOQPress(boq.id)}
                >
                  <Text style={[styles.rowText, styles.titleColumn]}>{boq.title}</Text>
                  <Text style={[styles.rowText, styles.expiryColumn]}>
                    {calculateTimeLeft(boq.expireDate)}
                  </Text>
                  <Text style={[styles.rowText, styles.cityColumn]}>{boq.city}</Text>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyRow}>
                <Text style={styles.emptyRowText}>No enabled BOQs available</Text>
              </View>
            )}
            
            {/* Disabled BOQs - Only non-expired ones are displayed */}
            {disabledBOQs.length > 0 ? (
              disabledBOQs.map((boq, index) => (
                <View 
                  key={`disabled-${index}`}
                  style={styles.tableRowDisabled}
                >
                  <Text style={[styles.rowText, styles.titleColumn, styles.disabledText]}>{boq.title}</Text>
                  <Text style={[styles.rowText, styles.expiryColumn, styles.disabledText]}>
                    {calculateTimeLeft(boq.expireDate)}
                  </Text>
                  <Text style={[styles.rowText, styles.cityColumn, styles.disabledText]}>{boq.city}</Text>
                </View>
              ))
            ) : (
              <View style={styles.emptyRow}>
                <Text style={styles.emptyRowText}>No disabled BOQs available</Text>
              </View>
            )}
            
            {/* Empty state - When both lists are empty */}
            {enabledBOQs.length === 0 && disabledBOQs.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No active BOQs found</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
      
      {/* Bottom navigation */}
      <BottomNavigation />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingTop: StatusBar.currentHeight || 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sidebarContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: '80%',
    zIndex: 10,
    backgroundColor: '#FFFFFF',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  mainContent: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  blurBackground: {
    opacity: 0.8,
  },
  titleContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  pageSubtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
    marginBottom: 65,
  },
  tableContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 20,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#20B2AA',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  headerText: {
    color: 'white',
    fontWeight: 'bold',
  },
  titleColumn: {
    flex: 3,
    paddingLeft: 10,
  },
  expiryColumn: {
    flex: 2,
    textAlign: 'center',
  },
  cityColumn: {
    flex: 1,
    textAlign: 'center',
  },
  tableRowEnabled: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tableRowDisabled: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#f9f9f9',
  },
  rowText: {
    color: '#333',
  },
  disabledText: {
    color: '#999',
  },
  emptyRow: {
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  emptyRowText: {
    color: '#666',
    fontStyle: 'italic',
  },
  emptyState: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
});

export default BOQListScreen;