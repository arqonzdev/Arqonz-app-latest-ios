import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  TouchableOpacity, 
  ScrollView,
  StatusBar,
  Dimensions
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../context/AuthContext";
import { StackScreenProps } from "@react-navigation/stack";
import { Feather, Ionicons, MaterialIcons, FontAwesome } from '@expo/vector-icons';
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/dashboard-header";
import BottomNavigation from "../components/BottomNavigation";
import { API_URL } from "../config";
import { checkVerificationStatus, checkPortfolioActiveStatus } from "../api/api";

type RootStackParamList = {
  Login: undefined;
  ProfessionalDashboard: { user: any };
  AccountVerification: { userId: string, customerType: string };
  ProfessionalSignUpScreen: undefined;
};

type Props = StackScreenProps<RootStackParamList, "ProfessionalDashboard">;

const ProfessionalDashboard: React.FC<Props> = ({ navigation }) => {
  const { user, setUser, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    portfolioType: '',
    profileCompletion: 0,
    requirementsCount: 0,
    endorsementsCount: 0,
    enquiriesCount: 0,
  });

  useEffect(() => {
    const checkPortfolioStatus = async () => {
      if (user) {
        try {
          const response = await checkPortfolioActiveStatus(user.customerID);
          if (response.success) {
            if (!response.portfolioActivated) {
              navigation.replace("ProfessionalSignUpScreen");  // Redirect if portfolio is not activated
            }
          } else {
            console.error("Error checking portfolio status:", response.message);
          }
        } catch (error) {
          console.error("Portfolio status check failed:", error);
        }
      }
    };
  
    checkPortfolioStatus();
  }, [user]);

  useEffect(() => {
    const fetchUser = async () => {
      if (!user) {
        try {
          const storedUser = await AsyncStorage.getItem("user");
          if (storedUser) {
            setUser(JSON.parse(storedUser));
          } else {
            navigation.replace("Login");
          }
        } catch (error) {
          console.error("Error fetching user:", error);
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, [user]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (user) {
        try {
          const response = await fetch(`${API_URL}/api/professional-dashboard/${user.customerID}`);
          const data = await response.json();
          if (data.success) {
            setDashboardData(data.data);
          }
        } catch (error) {
          console.error("Error fetching dashboard data:", error);
        }
      }
    };
    fetchDashboardData();
  }, [user]);

  useEffect(() => {
    const verifyAccount = async () => {
      if (user) {
        try {
          const response = await checkVerificationStatus(user.customerID);
          if (response.success) {
            // Check if both email and phone are verified
            if (response.data.emailVerified !== 'true' || response.data.phoneVerified !== 'True') {
              navigation.replace("AccountVerification", {
                userId: user.customerID,
                customerType: "Professional"
              });
            }
          } else {
            console.error("Error checking verification status:", response.message);
          }
        } catch (error) {
          console.error("Verification check failed:", error);
        }
      }
    };
  
    verifyAccount();
  }, [user]);

  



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
        {/* Header */}
        <DashboardHeader toggleSidebar={toggleSidebar} />
        
        {/* Welcome Section */}
        <ScrollView style={styles.scrollView}>
          <View style={styles.welcomeSection}>
            <Image source={require('../assets/logo.png')} style={styles.logoIcon} />
            <Text style={styles.welcomeText}>Welcome {dashboardData.portfolioType}!</Text>
          </View>
          
          {/* Stats Section */}
          <View style={styles.statsContainer}>
            <View style={styles.statsRow}>
              {/* Profile Completion */}
              <View style={styles.statCard}>
                <View style={styles.statContent}>
                  <Text style={styles.statNumber}>{dashboardData.profileCompletion}%</Text>
                  <Text style={styles.statLabel}>Profile</Text>
                  <Text style={styles.statDescription}>
                    {100 - dashboardData.profileCompletion}% of Profile needed to be completed
                  </Text>
                </View>
                <View style={styles.iconContainer}>
                  <Feather name="file-text" size={24} color="#000" style={styles.statIcon} />
                </View>
              </View>
              
              {/* Requirements */}
              <View style={styles.statCard}>
                <View style={styles.statContent}>
                  <Text style={styles.statNumber}>{dashboardData.requirementsCount}</Text>
                  <Text style={styles.statLabel}>Requirements</Text>
                  <Text style={styles.statDescription}>
                    You have Received total of {dashboardData.requirementsCount} Requirements
                  </Text>
                </View>
                <View style={styles.iconContainer}>
                  <Feather name="file-text" size={24} color="#000" style={styles.statIcon} />
                </View>
              </View>
            </View>
            
            <View style={styles.statsRow}>
              {/* Enquiries */}
              <View style={styles.statCard}>
                <View style={styles.statContent}>
                  <Text style={styles.statNumber}>{dashboardData.enquiriesCount}</Text>
                  <Text style={styles.statLabel}>Enquiries</Text>
                  <Text style={styles.statDescription}>
                    You have Received total of {dashboardData.enquiriesCount} Enquiries
                  </Text>
                </View>
                <View style={styles.iconContainer}>
                  <Feather name="file-text" size={24} color="#000" style={styles.statIcon} />
                </View>
              </View>
              
              {/* Endorsements */}
              <View style={styles.statCard}>
                <View style={styles.statContent}>
                  <Text style={styles.statNumber}>{dashboardData.endorsementsCount}</Text>
                  <Text style={styles.statLabel}>Endorsements</Text>
                  <Text style={styles.statDescription}>
                    You have Received total of {dashboardData.endorsementsCount} Endorsements
                  </Text>
                </View>
                <View style={styles.iconContainer}>
                  <Feather name="file-text" size={24} color="#000" style={styles.statIcon} />
                </View>
              </View>
            </View>
          </View>
          
          Projects Section
          <View style={styles.projectsSection}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Projects</Text>
                <Text style={styles.sectionSubtitle}>You can add and manage your</Text>
              </View>
              <TouchableOpacity style={styles.viewAllButton}>
                <Feather name="arrow-right" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
            
            {/* Project Card */}
            <View style={styles.projectCard}>
              <Image 
                source={require('../assets/logo.png')} 
                style={styles.projectImage} 
                defaultSource={require('../assets/logo.png')}
              />
              <View style={styles.projectDetails}>
                <Text style={styles.projectTitle}>Horizon Heights</Text>
                <View style={styles.locationContainer}>
                  <Ionicons name="location-outline" size={16} color="#555" />
                  <Text style={styles.locationText}>Delhi</Text>
                </View>
                <View style={styles.ratingContainer}>
                  <Text style={styles.ratingText}>18</Text>
                  <Ionicons name="star" size={16} color="#FFD700" />
                </View>
              </View>
              <TouchableOpacity style={styles.editButton}>
                <Text style={styles.editButtonText}>Edit Project</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {/* Requirements Section Header */}
          <View style={styles.requirementsHeader}>
            <Text style={styles.sectionTitle}>Your requirements</Text>
            <TouchableOpacity style={styles.viewAllButton}>
              <Feather name="arrow-right" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          
          {/* Add spacing at the bottom */}
          <View style={{ height: 80 }} />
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
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
  },
  welcomeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  logoIcon: {
    width: 40,
    height: 40,
    marginRight: 10,
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statsContainer: {
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  statCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    width: '48%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statContent: {
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  statDescription: {
    fontSize: 12,
    color: '#777',
    lineHeight: 16,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#D9F9F1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statIcon: {
    color: '#12A88F',
  },
  projectsSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#777',
  },
  viewAllButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#12A88F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  projectCard: {
    width: '100%',
  },
  projectImage: {
    width: '100%',
    height: 150,
    borderRadius: 8,
  },
  projectDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 12,
  },
  projectTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 14,
    color: '#555',
    marginLeft: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 4,
  },
  editButton: {
    backgroundColor: '#000',
    borderRadius: 6,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  requirementsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
});

export default ProfessionalDashboard;