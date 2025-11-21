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
  Alert
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Picker } from "@react-native-picker/picker";
import { useAuth } from "../context/AuthContext";
import { StackScreenProps } from "@react-navigation/stack";
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Linking from 'expo-linking';
import DateTimePicker from '@react-native-community/datetimepicker';
import BackHeader from '../components/BackHeader';
import DashboardHeader from "../components/dashboard-Page-header";
import Sidebar from "../components/Sidebar";
import BottomNavigation from "../components/BottomNavigation";
import { API_URL } from "../config";

type RootStackParamList = {
  ProfessionalDashboard: { user: any };
  Requirements: { user: any };
  AddRequirements: { user: any };
};

type Props = StackScreenProps<RootStackParamList, "AddRequirements">;

const AddRequirementsScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Form state
  const [title, setTitle] = useState("");
  const [city, setCity] = useState("");
  const [description, setDescription] = useState("");
  const [targetPrice, setTargetPrice] = useState("");
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedFile, setSelectedFile] = useState<DocumentPicker.DocumentPickerResult | null>(null);
  const [loading, setLoading] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const downloadBOQTemplate = async () => {
    const url = "https://arqonz.com/static/files/Latest_BOQ_template_Arqonz.xlsx";
    try {
      Linking.openURL(url);
    } catch (error) {
      console.error("Error downloading BOQ template:", error);
      Alert.alert("Error", "Could not download the BOQ template. Please try again later.");
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
        copyToCacheDirectory: true,
      });
      
      if (result.canceled === false) {
        setSelectedFile(result);
      }
    } catch (error) {
      console.error("Error picking document:", error);
      Alert.alert("Error", "Could not select the file. Please try again.");
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || date;
    setShowDatePicker(Platform.OS === 'ios');
    setDate(currentDate);
  };

  const showDatepicker = () => {
    setShowDatePicker(true);
  };

  const validateForm = () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a title");
      return false;
    }
    if (!city.trim()) {
      Alert.alert("Error", "Please enter a city");
      return false;
    }
    if (!description.trim()) {
      Alert.alert("Error", "Please enter a description");
      return false;
    }
    if (!selectedFile) {
      Alert.alert("Error", "Please select an Excel file");
      return false;
    }
    return true;
  };

  const submitRequirement = async () => {
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      // Make sure the user is authenticated
      if (!user || !user.customerID) {
        throw new Error("User not authenticated");
      }
      
      // Create FormData for file upload
      const formData = new FormData();
      
      if (selectedFile && !selectedFile.canceled && selectedFile.assets && selectedFile.assets.length > 0) {
        const fileAsset = selectedFile.assets[0];
        
        // Add Excel file to FormData
        formData.append('excelFile', {
          uri: fileAsset.uri,
          name: fileAsset.name,
          type: fileAsset.mimeType
        } as any);
        
        // Add other form fields
        formData.append('Title', title);
        formData.append('City', city);
        formData.append('Description', description);
        formData.append('customerID', user.customerID);
        
        if (targetPrice) {
          formData.append('TargetPrice', targetPrice);
        }
        
        formData.append('ExpireDate', date.toISOString().split('T')[0]);
        
        // Make API request
        const response = await fetch(`${API_URL}/api/add-requirement`, {
          method: 'POST',
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          body: formData,
        });
        
        const responseData = await response.json();
        
        if (responseData.success) {
          Alert.alert(
            "Success", 
            "Requirement submitted successfully",
            [{ text: "OK", onPress: () => navigation.navigate("Requirements", { user }) }]
          );
        } else {
          Alert.alert("Error", responseData.message || "Failed to submit requirement");
        }
      } else {
        throw new Error("No file selected");
      }
    } catch (error) {
      console.error("Error submitting requirement:", error);
      Alert.alert("Error", "An error occurred while submitting your requirement. Please try again.");
    } finally {
      setLoading(false);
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
        
        <ScrollView style={styles.scrollView}>
          <View style={styles.contentContainer}>
            <Text style={styles.pageTitle}>Add Requirements</Text>
            <Text style={styles.pageSubtitle}>
              Download Template Excel file given below and add your Requirements in the respective colums
            </Text>
            
            {/* Download BOQ Template Button */}
            <TouchableOpacity 
              style={styles.downloadButton} 
              onPress={downloadBOQTemplate}
              disabled={loading}
            >
              <Text style={styles.downloadButtonText}>Download BOQ Template</Text>
            </TouchableOpacity>
            
            {/* Form */}
            <View style={styles.formContainer}>
              {/* Title and City Row */}
              <View style={styles.formRow}>
                <View style={styles.formField}>
                  <Text style={styles.label}>Title <Text style={styles.required}>*</Text></Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter Title"
                    value={title}
                    onChangeText={setTitle}
                  />
                </View>
                
                <View style={styles.formField}>
                  <Text style={styles.label}>City <Text style={styles.required}>*</Text></Text>
                  <TextInput
                    style={styles.input}
                    placeholder="City name"
                    value={city}
                    onChangeText={setCity}
                  />
                </View>
              </View>
              
              {/* Description */}
              <View style={styles.formFieldFull}>
                <Text style={styles.label}>Project Description <Text style={styles.required}>*</Text></Text>
                <TextInput
                  style={[styles.input, styles.textarea]}
                  placeholder="Enter project description"
                  value={description}
                  onChangeText={setDescription}
                  multiline={true}
                  numberOfLines={4}
                />
              </View>
              
              {/* Target Price and End Date Row */}
              <View style={styles.formRow}>
                <View style={styles.formField}>
                  <Text style={styles.label}>Target Price (₹)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Target Price"
                    value={targetPrice}
                    onChangeText={setTargetPrice}
                    keyboardType="numeric"
                  />
                </View>
                
                <View style={styles.formField}>
                  <Text style={styles.label}>End Date</Text>
                  <TouchableOpacity style={styles.datePickerButton} onPress={showDatepicker}>
                    <Text style={styles.dateText}>
                      {date.toISOString().split('T')[0]}
                    </Text>
                    <Ionicons name="calendar-outline" size={24} color="#666" />
                  </TouchableOpacity>
                  {showDatePicker && (
                    <DateTimePicker
                      value={date}
                      mode="date"
                      display="default"
                      onChange={onDateChange}
                      minimumDate={new Date()}
                    />
                  )}
                </View>
              </View>
              
              {/* Excel File */}
              <View style={styles.formFieldFull}>
                <Text style={styles.label}>Excel File <Text style={styles.required}>*</Text></Text>
                <Text style={styles.fileHelpText}>
                  Upload Excel File in XLS or XLSX format. Max size: 10MB.
                </Text>
                <View style={styles.filePickerContainer}>
                  <TouchableOpacity style={styles.chooseFileButton} onPress={pickDocument}>
                    <Text style={styles.chooseFileButtonText}>Choose Files</Text>
                  </TouchableOpacity>
                  <Text style={styles.fileSelectedText}>
                    {selectedFile && !selectedFile.canceled && selectedFile.assets 
                      ? selectedFile.assets[0].name 
                      : "No File Chosen"}
                  </Text>
                </View>
              </View>
              
              {/* Submit Button */}
              <TouchableOpacity 
                style={[styles.submitButton, loading && styles.submitButtonDisabled]} 
                onPress={submitRequirement}
                disabled={loading}
              >
                <Text style={styles.submitButtonText}>
                  {loading ? "Submitting..." : "Submit Requirements"}
                </Text>
              </TouchableOpacity>
            </View>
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
    marginBottom: 65,
  },
  contentContainer: {
    padding: 16,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  pageSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  downloadButton: {
    backgroundColor: '#20B2AA', // Teal color
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  downloadButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  formRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  formField: {
    flex: 1,
    marginHorizontal: 5,
  },
  formFieldFull: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  required: {
    color: 'red',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  textarea: {
    height: 120,
    textAlignVertical: 'top',
  },
  datePickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  fileHelpText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  filePickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  chooseFileButton: {
    backgroundColor: '#E0E0E0',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 4,
    marginRight: 10,
  },
  chooseFileButtonText: {
    fontSize: 16,
    color: '#333',
  },
  fileSelectedText: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  submitButton: {
    backgroundColor: '#20B2AA',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  submitButtonDisabled: {
    backgroundColor: '#A9A9A9',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AddRequirementsScreen;