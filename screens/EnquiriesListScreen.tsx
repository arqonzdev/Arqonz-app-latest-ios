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

// Define the type for an enquiry
type Enquiry = {
  key: string;
  name: string;
  city: string;
  status: string;
};

type RootStackParamList = {
  ProfessionalDashboard: { user: any };
  Enquiries: { user: any };
  Projects: { user: any };
  EnquiryDetails: { enquiryId: string };
};

type Props = StackScreenProps<RootStackParamList, "Enquiries">;

const EnquiriesListScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]); 
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchEnquiries = async () => {
      if (user) {
        try {
          const response = await fetch(`${API_URL}/api/professional-enquiries/${user.customerID}/${page}`);
          const data = await response.json();
          if (data.success) {
            setEnquiries(data.data); 
          }
        } catch (error) {
          console.error("Error fetching enquiries:", error);
        }
      }
      setLoading(false);
    };
    fetchEnquiries();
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
        <BackHeader title="Enquiries" onBack={() => navigation.goBack()} />
        <DashboardHeader toggleSidebar={toggleSidebar} />
        
        {/* Enquiries title */}
        <View style={styles.titleContainer}>
          <View>
            <Text style={styles.pageTitle}>Enquiries</Text>
            <Text style={styles.pageSubtitle}>List of enquiries</Text>
          </View>
        </View>

        {/* Enquiries List */}
        <ScrollView style={styles.scrollView}>
          <View style={styles.tableContainer}>
            {/* Table Header */}
            <View style={styles.tableHeader}>
              <Text style={[styles.headerCell, styles.nameCell]}>Name</Text>
              <Text style={[styles.headerCell, styles.cityCell]}>City</Text>
              <Text style={[styles.headerCell, styles.statusCell]}>Status</Text>
              <Text style={[styles.headerCell, styles.actionCell]}>Action</Text>
            </View>
            
            {/* Table Content */}
            {enquiries.length > 0 ? (
              enquiries.map((enquiry, index) => (
                <View key={index} style={[styles.tableRow, index % 2 === 0 ? styles.evenRow : styles.oddRow]}>
                  <Text style={[styles.cell, styles.nameCell]}>{enquiry.name}</Text>
                  <Text style={[styles.cell, styles.cityCell]}>{enquiry.city}</Text>
                  <Text style={[styles.cell, styles.statusCell]}>
                  <View
                    style={[
                        styles.statusBadge,
                        enquiry.status === 'true' ? styles.statusUnlocked : styles.statusLocked,
                    ]}
                    >
                    <Text style={styles.statusText}>
                        {enquiry.status === 'true' ? 'Unlocked' : 'Locked'}
                    </Text>                
                    </View>
                </Text>
                <TouchableOpacity 
                    style={[styles.cell, styles.actionCell]} 
                    onPress={() => navigation.navigate("EnquiryDetails", { enquiryId: enquiry.key })}
                >
                    <Text style={styles.viewButtonText}>View</Text>
                </TouchableOpacity>
                </View>
              ))
            ) : (
              <View style={styles.noDataContainer}>
                <Text style={styles.noDataText}>No enquiries found</Text>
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
  cityCell: {
    flex: 2,
  },
  statusCell: {
    flex: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionCell: {
    flex: 1,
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
  statusUnlocked: {
    backgroundColor: '#C8E6C9', // Light green
  },
  statusLocked: {
    backgroundColor: '#FFECB3', // Light amber
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  viewButtonText: {
    color: '#20B2AA',
    fontSize: 16,
    fontWeight: 'bold',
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

export default EnquiriesListScreen;