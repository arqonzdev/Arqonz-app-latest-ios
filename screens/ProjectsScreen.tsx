import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  StatusBar,
  Image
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

// Define the type for a project
type Project = {
  id: string;
  name: string;
  location: string;
  rating: number;
  image?: string; // This will now hold the image URL from the API
};

type RootStackParamList = {
  ProfessionalDashboard: { user: any };
  Projects: { user: any };
  AddProject?: { user: any }; // Add this route for navigation
};

type Props = StackScreenProps<RootStackParamList, "Projects">;

const ProjectsScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]); 
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchProjects = async () => {
      if (user) {
        try {
          const response = await fetch(`${API_URL}/api/professional-projects/${user.customerID}/${page}`);
          const data = await response.json();
          if (data.success) {
            setProjects(data.data); 
          }
        } catch (error) {
          console.error("Error fetching projects:", error);
        }
      }
      setLoading(false);
    };
    fetchProjects();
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

  const handleAddProject = () => {
    // Navigate to AddProject screen
    navigation.navigate('AddProject', { user });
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
        <BackHeader title="Projects" onBack={() => navigation.goBack()} />
        <DashboardHeader toggleSidebar={toggleSidebar} />
        
        {/* Project title and Add Project button */}
        <View style={styles.titleContainer}>
          <Text style={styles.pageTitle}>Project</Text>
          <TouchableOpacity style={styles.addButton} onPress={handleAddProject}>
            <Text style={styles.addButtonText}>Add Project</Text>
          </TouchableOpacity>
        </View>
        
        {/* Projects List */}
        <ScrollView style={styles.scrollView}>
          <View style={styles.projectsContainer}>
            {projects.map((project, index) => (
              <View key={index} style={styles.projectCard}>
                {/* Project Image - Use a default placeholder if no image is available */}
                <Image 
                  source={{ 
                    uri: `${API_URL}${project.image}` || 'https://placehold.co/400x300?text=No+Image' 
                  }} 
                  style={styles.projectImage} 
                  resizeMode="cover"
                />
                
                {/* Project Details */}
                <View style={styles.projectDetails}>
                  <Text style={styles.projectTitle}>{project.name}</Text>
                  
                  <View style={styles.locationContainer}>
                    <Ionicons name="location-outline" size={18} color="#333" />
                    <Text style={styles.locationText}>{project.location}</Text>
                  </View>
                  
                  {/* Rating Stars */}
                  <View style={styles.ratingContainer}>
                    <Text style={styles.ratingValue}>{project.rating || 18}</Text>
                    <View style={styles.starContainer}>
                      {[1, 2, 3, 4, 5].map((_, i) => (
                        <Ionicons 
                          key={i} 
                          name="star" 
                          size={16} 
                          color="#FFD700" 
                          style={styles.starIcon}
                        />
                      ))}
                    </View>
                  </View>
                  
                  {/* Edit Project Button */}
                  {/* <TouchableOpacity 
                    style={styles.editButton}
                    onPress={() => {
                      console.log(`Edit project ${project.id}`);
                      // Add navigation to edit screen if needed
                    }}
                  >
                    <Text style={styles.editButtonText}>Edit Project</Text>
                  </TouchableOpacity> */}
                </View>
              </View>
            ))}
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
  addButton: {
    backgroundColor: '#20B2AA', // Teal color as shown in the screenshot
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
  projectsContainer: {
    marginBottom: 20,
  },
  projectCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    flexDirection: 'row',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    
  },
  projectImage: {
    width: 120,
    height: 120,
    borderRadius: 12,
    
  },
  projectDetails: {
    flex: 1,
    padding: 12,
  },
  projectTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  locationText: {
    fontSize: 14,
    color: '#555',
    marginLeft: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 4,
  },
  starContainer: {
    flexDirection: 'row',
  },
  starIcon: {
    marginHorizontal: 1,
  },
  editButton: {
    backgroundColor: '#20B2AA', // Teal color to match the Add Project button
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default ProjectsScreen;