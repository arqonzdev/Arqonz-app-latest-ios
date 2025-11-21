import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  StatusBar,
  Image,
  Alert
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Picker } from "@react-native-picker/picker";
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useAuth } from "../context/AuthContext";
import { StackScreenProps } from "@react-navigation/stack";
import { Ionicons } from '@expo/vector-icons';
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/dashboard-Page-header";
import BottomNavigation from "../components/BottomNavigation";
import { API_URL } from "../config";
import BackHeader from '../components/BackHeader';
import * as DocumentPicker from 'expo-document-picker';


// Define the type for a requirement
type Requirement = {
  key: string;
  title: string;
  location: string;
  creationDate: string;
};

type RootStackParamList = {
  ProfessionalDashboard: { user: any };
  Requirements: { user: any };
  Projects: { user: any };
  AddRequirements: { user: any };
  ViewRequirement: { requirementId: string };
};

type Props = StackScreenProps<RootStackParamList, "Requirements">;

const RequirementsListScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [requirements, setRequirements] = useState<Requirement[]>([]); 
  const [page, setPage] = useState(1);
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    const fetchRequirements = async () => {
      if (user) {
        try {
          const response = await fetch(`${API_URL}/api/professional-requirements/${user.customerID}/${page}`);
          const data = await response.json();
          if (data.success) {
            setRequirements(data.data); 
          }
        } catch (error) {
          console.error("Error fetching requirements:", error);
        }
      }
      setLoading(false);
    };
    fetchRequirements();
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

  const handleAddRequirement = () => {
    // Navigate to Add Requirement screen if needed
    navigation.navigate("AddRequirements", { user });
  };

  const downloadQuote = async (id: string) => {
    try {
      setDownloading(id);
      
      // Create FormData for the POST request
      const formData = new FormData();
      formData.append('id', id);
      formData.append('customerID', user.customerID);
      
      // Show loading indicator
      Alert.alert("Downloading", "Generating and downloading your quote. Please wait...");
      
      // Call the API endpoint to generate the PDF
      const response = await fetch(`${API_URL}/mobile-generate-quote`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      // Get the response as a blob
      const blob = await response.blob();
      
      // Convert blob to base64
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      
      reader.onloadend = async () => {
        try {
          const base64data = reader.result?.toString().split(',')[1];
          
          if (!base64data) {
            throw new Error('Failed to convert PDF to base64');
          }
          
          // Create a file in the document directory
          const fileUri = `${FileSystem.documentDirectory}InstantQuote_${id}.pdf`;
          await FileSystem.writeAsStringAsync(fileUri, base64data, {
            encoding: FileSystem.EncodingType.Base64,
          });
          
          // Check if sharing is available
          const canShare = await Sharing.isAvailableAsync();
          
          if (canShare) {
            // Share the file
            await Sharing.shareAsync(fileUri, {
              mimeType: 'application/pdf',
              dialogTitle: 'Download Instant Quote',
              UTI: 'com.adobe.pdf',
            });
          } else {
            Alert.alert("Success", "Quote has been downloaded to your device.");
          }
          
          setDownloading(null);
        } catch (error) {
          console.error("Error in file processing:", error);
          Alert.alert("Error", "Failed to process the downloaded file.");
          setDownloading(null);
        }
      };
    } catch (error) {
      console.error("Error downloading quote:", error);
      Alert.alert("Error", "Failed to download quote. Please try again later.");
      setDownloading(null);
    }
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
        <BackHeader title="Requirements" onBack={() => navigation.goBack()} />
        <DashboardHeader toggleSidebar={toggleSidebar} />
        
        {/* Requirements title and Add button */}
        <View style={styles.titleContainer}>
          <View>
            <Text style={styles.pageTitle}>Requirements</Text>
            <Text style={styles.pageSubtitle}>Add and manage your BOM</Text>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={handleAddRequirement}>
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
        
        {/* Requirements List */}
        <ScrollView style={styles.scrollView}>
          <View style={styles.tableContainer}>
            {/* Table Header */}
            <View style={styles.tableHeader}>
              <Text style={[styles.headerCell, styles.idCell]}>Id</Text>
              <Text style={[styles.headerCell, styles.titleCell]}>Title</Text>
              <Text style={[styles.headerCell, styles.dateCell]}>Publish Date</Text>
              <Text style={[styles.headerCell, styles.actionCell]}>Action</Text>
            </View>
            
            {/* Table Content */}
            {requirements.length > 0 ? (
              requirements.map((requirement, index) => (
                <View key={index} style={[styles.tableRow, index % 2 === 0 ? styles.evenRow : styles.oddRow]}>
                  <Text style={[styles.cell, styles.idCell]}>{requirement.key}</Text>
                  <Text style={[styles.cell, styles.titleCell]}>{requirement.title}</Text>
                  <Text style={[styles.cell, styles.dateCell]}>{requirement.creationDate}</Text>
                  <View style={[styles.cell, styles.actionCell]}>
                    <TouchableOpacity 
                      style={styles.quoteButton} 
                      onPress={() => downloadQuote(requirement.key)}
                      disabled={downloading === requirement.key}
                    >
                      <Text style={styles.quoteButtonText}>
                        {downloading === requirement.key ? "Downloading..." : "Instant Quote"}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={styles.quoteButton} 
                        onPress={() => navigation.navigate("ViewRequirement", { requirementId: requirement.key })}
                      >
                        <Text style={styles.quoteButtonText}>View</Text>
                      </TouchableOpacity>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.noDataContainer}>
                <Text style={styles.noDataText}>No requirements found</Text>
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
  addButton: {
    backgroundColor: '#20B2AA', // Teal color
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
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
  idCell: {
    flex: 2,
  },
  titleCell: {
    flex: 3,
  },
  dateCell: {
    flex: 2,
  },
  actionCell: {
    flex: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quoteButton: {
    backgroundColor: '#4682B4', // Steel Blue
    paddingVertical: 8,
    paddingHorizontal: 5,
    borderRadius: 6,
    minWidth: 10,
    alignItems: 'center',
    margin: 5,
  },
  quoteButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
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

export default RequirementsListScreen;