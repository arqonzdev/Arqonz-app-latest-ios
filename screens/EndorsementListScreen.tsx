import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  StatusBar,
  Alert
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";
import { StackScreenProps } from "@react-navigation/stack";
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/dashboard-Page-header";
import BottomNavigation from "../components/BottomNavigation";
import { API_URL } from "../config";
import BackHeader from '../components/BackHeader';

// Define the type for an endorsement
type Endorsement = {
  key: string;
  name: string;
  email: string;
  status: string;
  Q3: string;
};

type RootStackParamList = {
  ProfessionalDashboard: { user: any };
  Endorsements: { user: any };
  Projects: { user: any };
  RequestEndorsement: { user: any };
};

type Props = StackScreenProps<RootStackParamList, "Endorsements">;

const EndorsementListScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [endorsements, setEndorsements] = useState<Endorsement[]>([]); 
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchEndorsements = async () => {
      if (user) {
        try {
          const response = await fetch(`${API_URL}/api/professional-endorsements/${user.customerID}/${page}`);
          const data = await response.json();
          if (data.success) {
            setEndorsements(data.data); 
          }
        } catch (error) {
          console.error("Error fetching endorsements:", error);
        }
      }
      setLoading(false);
    };
    fetchEndorsements();
  }, [user, page]);

  if (loading || !user) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleRequestEndorsement = () => {
    // Navigate to Request Endorsement screen
    navigation.navigate("RequestEndorsement", { user });
  };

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
        {/* Headers */}
        <BackHeader title="Endorsements" onBack={() => navigation.goBack()} />
        <DashboardHeader toggleSidebar={toggleSidebar} />
        
        {/* Endorsements title and Request button */}
        <View style={styles.titleContainer}>
          <View>
            <Text style={styles.pageTitle}>Endorsements</Text>
            <Text style={styles.pageSubtitle}>Professional endorsements</Text>
          </View>
          <TouchableOpacity style={styles.requestButton} onPress={handleRequestEndorsement}>
            <Text style={styles.requestButtonText}>Request</Text>
          </TouchableOpacity>
        </View>
        
        {/* Endorsements List */}
        <ScrollView style={styles.scrollView}>
          <View style={styles.tableContainer}>
            {/* Table Header */}
            <View style={styles.tableHeader}>
              <Text style={[styles.headerCell, styles.nameCell]}>Name</Text>
              <Text style={[styles.headerCell, styles.emailCell]}>Email</Text>
              <Text style={[styles.headerCell, styles.statusCell]}>Rating</Text>
            </View>
            
            {/* Table Content */}
            {endorsements.length > 0 ? (
              endorsements.map((endorsement, index) => (
                <View key={index} style={[styles.tableRow, index % 2 === 0 ? styles.evenRow : styles.oddRow]}>
                  <Text style={[styles.cell, styles.nameCell]}>{endorsement.name}</Text>
                  <Text style={[styles.cell, styles.emailCell]}>{endorsement.email}</Text>
                  <Text style={[styles.cell, styles.statusCell]}>
                    <View style={[styles.statusBadge, 
                      endorsement.status === 'Completed' ? styles.statusCompleted : 
                      endorsement.status === 'Pending' ? styles.statusPending :
                      styles.statusRequested
                    ]}>
                      <Text style={styles.statusText}>{endorsement.Q3}</Text>
                    </View>
                  </Text>
                </View>
              ))
            ) : (
              <View style={styles.noDataContainer}>
                <Text style={styles.noDataText}>No endorsements found</Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  },
  requestButton: {
    backgroundColor: '#20B2AA', // Teal color
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  requestButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
    marginBottom: 65,
  },
  tableContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingVertical: 12,
  },
  headerCell: {
    fontWeight: 'bold',
    color: '#333',
    fontSize: 16,
    paddingHorizontal: 8,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    alignItems: 'center',
  },
  evenRow: {
    backgroundColor: '#FFFFFF',
  },
  oddRow: {
    backgroundColor: '#FAFAFA',
  },
  cell: {
    fontSize: 15,
    color: '#333',
    paddingHorizontal: 8,
  },
  nameCell: {
    flex: 3,
  },
  emailCell: {
    flex: 4,
  },
  statusCell: {
    flex: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    minWidth: 80,
    alignItems: 'center',
  },
  statusCompleted: {
    backgroundColor: '#C8E6C9', // Light green
  },
  statusPending: {
    backgroundColor: '#FFECB3', // Light amber
  },
  statusRequested: {
    backgroundColor: '#E1F5FE', // Light blue
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  noDataContainer: {
    padding: 20,
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 16,
    color: '#666',
  },
});

export default EndorsementListScreen;