import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  TextInput,
  Platform,
  Alert,
  Image
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Picker } from "@react-native-picker/picker";
import { StackScreenProps } from "@react-navigation/stack";
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from "../context/AuthContext";
import BackHeader from '../components/BackHeader';
import DashboardHeader from "../components/dashboard-Page-header";
import BottomNavigation from "../components/BottomNavigation";
import { API_URL } from "../config";
import { Ionicons } from '@expo/vector-icons';

type RootStackParamList = {
  ProfessionalDashboard: { user: any };
  Projects: { user: any };
  AddProject: { user: any };
};

type Props = StackScreenProps<RootStackParamList, "AddProject">;

const AddProjectScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Form state
  const [projectName, setProjectName] = useState("");
  const [projectLocation, setProjectLocation] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [configuration, setConfiguration] = useState("");
  const [collaborations, setCollaborations] = useState("");
  const [selectedImages, setSelectedImages] = useState<Array<{
    uri: string;
    name: string;
    type: string;
  }>>([]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const pickImages = async () => {
    try {
      // Request permission
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Required', 'Sorry, we need camera roll permissions to make this work!');
          return;
        }
      }

      // Launch image library
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
      });

      if (!result.canceled) {
        // Process selected images
        const newImages = result.assets.map(asset => {
          // Get the filename from the URI
          const uriParts = asset.uri.split('/');
          const name = uriParts[uriParts.length - 1];
          
          // Determine the MIME type
          const type = 'image/' + (name.endsWith('.png') ? 'png' : 'jpeg');
          
          return {
            uri: asset.uri,
            name,
            type
          };
        });
        
        setSelectedImages([...selectedImages, ...newImages]);
      }
    } catch (error) {
      console.error("Error picking images: ", error);
      Alert.alert("Error", "Failed to pick images");
    }
  };

  // Function to remove an image
  const removeImage = (indexToRemove: number) => {
    setSelectedImages(prevImages => 
      prevImages.filter((_, index) => index !== indexToRemove)
    );
  };

  const handleSubmit = async () => {
    if (!projectName || !projectLocation || !projectDescription) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    setIsLoading(true);

    try {
      // Create FormData object
      const formData = new FormData();
      
      // Append text fields
      formData.append('ProjectName', projectName);
      formData.append('Location', projectLocation);
      formData.append('ProjectDescription', projectDescription);
      formData.append('PriceRange', priceRange);
      formData.append('Configuration', configuration);
      formData.append('Collaborations', collaborations);

      // Append images to form data - key fix for React Native
      selectedImages.forEach((image, index) => {
        // Important: React Native requires this exact format
        formData.append(`ProjectGallery[${index}]`, {
          uri: image.uri,
          name: image.name,
          type: image.type
        } as any);
      });

      console.log("FormData being sent:", JSON.stringify(formData));
      
      // Make the API request
      const response = await fetch(`${API_URL}/api/professional/add-project/${user?.customerID}`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
          'Accept': 'application/json'
        },
      });

      const data = await response.json();
      console.log("Response:", data);

      if (data.success) {
        Alert.alert("Success", "Project added successfully", [
          { text: "OK", onPress: () => navigation.navigate('Projects', { user }) }
        ]);
      } else {
        Alert.alert("Error", data.message || "Failed to add project");
      }
    } catch (error) {
      console.error("Error submitting project: ", error);
      Alert.alert("Error", "Failed to submit project");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Main Content */}
      <View style={styles.mainContent}>
        {/* Headers */}
        <BackHeader title="Projects" onBack={() => navigation.goBack()} />
        <DashboardHeader toggleSidebar={toggleSidebar} />
        
        {/* Page Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.pageTitle}>Add Project</Text>
        </View>
        
        {/* Form */}
        <ScrollView style={styles.scrollView}>
          <View style={styles.formContainer}>
            {/* Project Gallery */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Project Gallery</Text>
              <View style={styles.galleryContainer}>
                <TouchableOpacity style={styles.chooseButton} onPress={pickImages}>
                  <Text style={styles.chooseButtonText}>Choose Files</Text>
                </TouchableOpacity>
                <Text style={styles.fileText}>
                  {selectedImages.length > 0 
                    ? `${selectedImages.length} file(s) selected` 
                    : "No File Chosen"}
                </Text>
              </View>
              {selectedImages.length > 0 && (
                <View style={styles.imagePreviewContainer}>
                  {selectedImages.map((image, index) => (
                    <View key={index} style={styles.imagePreviewWithRemove}>
                      <Image 
                        source={{ uri: image.uri }} 
                        style={styles.thumbnail} 
                        resizeMode="cover"
                      />
                      <Text style={styles.imageFilename} numberOfLines={1}>
                        {image.name}
                      </Text>
                      <TouchableOpacity 
                        style={styles.removeButton}
                        onPress={() => removeImage(index)}
                      >
                        <Ionicons name="close-circle" size={22} color="#FF4949" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>
            
            {/* Project Title */}
            <View style={styles.formRow}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Project Title</Text>
                <TextInput
                  style={styles.input}
                  value={projectName}
                  onChangeText={setProjectName}
                  placeholder="Enter project title"
                />
              </View>
              
              {/* Project Location */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Project Location</Text>
                <TextInput
                  style={styles.input}
                  value={projectLocation}
                  onChangeText={setProjectLocation}
                  placeholder="Enter location"
                />
              </View>
            </View>
            
            {/* Project Description */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Project Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={projectDescription}
                onChangeText={setProjectDescription}
                placeholder="Enter project description"
                multiline
                numberOfLines={5}
              />
            </View>
            
            {/* Price Range */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Project Value</Text>
              <TouchableOpacity style={styles.dropdownInput}>
                <TextInput
                  style={styles.dropdownInputText}
                  value={priceRange}
                  onChangeText={setPriceRange}
                  placeholder="Select or enter value"
                />
                <Ionicons name="chevron-down" size={20} color="#666" />
              </TouchableOpacity>
            </View>
            
            {/* Configuration */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Project Specification</Text>
              <TextInput
                style={styles.input}
                value={configuration}
                onChangeText={setConfiguration}
                placeholder="Enter configuration of project"
              />
            </View>
            
            {/* Collaborations */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Collaborations & Credits</Text>
              <TextInput
                style={styles.input}
                value={collaborations}
                onChangeText={setCollaborations}
                placeholder="Enter email address"
              />
            </View>
            
            {/* Submit Button */}
            <TouchableOpacity 
              style={styles.submitButton} 
              onPress={handleSubmit}
              disabled={isLoading}
            >
              <Text style={styles.submitButtonText}>
                {isLoading ? "Submitting..." : "Submit Project"}
              </Text>
            </TouchableOpacity>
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
  mainContent: {
    flex: 1,
    backgroundColor: '#F5F5F5',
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
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
    marginBottom: 65,
  },
  formContainer: {
    paddingBottom: 30,
  },
  formGroup: {
    marginBottom: 20,
  },
  formRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DDD',
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  dropdownInput: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DDD',
    paddingHorizontal: 15,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownInputText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  galleryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DDD',
    overflow: 'hidden',
  },
  chooseButton: {
    backgroundColor: '#E0E0E0',
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  chooseButtonText: {
    color: '#333',
    fontWeight: '500',
  },
  fileText: {
    flex: 1,
    marginLeft: 10,
    color: '#666',
  },
  imagePreviewContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  imagePreview: {
    width: 80,
    marginRight: 10,
    marginBottom: 10,
  },
  imagePreviewWithRemove: {
    width: 80,
    marginRight: 10,
    marginBottom: 10,
    position: 'relative',
  },
  thumbnail: {
    width: 80,
    height: 80,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
  },
  imageFilename: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    textAlign: 'center',
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: 'white',
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
  },
  submitButton: {
    backgroundColor: '#20B2AA',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AddProjectScreen;