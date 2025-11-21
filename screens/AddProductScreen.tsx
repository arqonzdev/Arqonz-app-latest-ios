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
  Products: { user: any };
  AddProduct: { user: any };
};

type Props = StackScreenProps<RootStackParamList, 'AddProduct'>;

const AddProductScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Form state
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [selectedImages, setSelectedImages] = useState<Array<{uri: string, name: string, type: string}>>([]);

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
    // Validate required fields
    if (!productName || !productDescription || !productPrice) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    setIsLoading(true);
    try {
      // Create FormData object
      const formData = new FormData();
      
      // Append text fields
      formData.append('ProductName', productName);
      formData.append('ProductDescription', productDescription);
      formData.append('ProductPrice', productPrice);
      formData.append('Category', category);
      formData.append('Brand', brand);

      // Append images to form data
      selectedImages.forEach((image, index) => {
        formData.append(`ProductGallery[${index}]`, {
          uri: image.uri,
          name: image.name,
          type: image.type
        } as any);
      });
      
      // Make the API request
      const response = await fetch(`${API_URL}/api/professional/add-product/${user?.customerID}`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
          'Accept': 'application/json'
        },
      });

      const data = await response.json();
      
      if (data.success) {
        Alert.alert("Success", "Product added successfully", [
          { text: "OK", onPress: () => navigation.navigate('Products', { user }) }
        ]);
      } else {
        Alert.alert("Error", data.message || "Failed to add product");
      }
    } catch (error) {
      console.error("Error submitting product: ", error);
      Alert.alert("Error", "Failed to submit product");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <DashboardHeader toggleSidebar={toggleSidebar} />
      <ScrollView style={styles.scrollView} keyboardShouldPersistTaps="handled">
        <BackHeader title="Add Product"  onBack={() => navigation.goBack()} />
        
        <View style={styles.formContainer}>
          {/* Product Gallery */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Product Gallery</Text>
            <TouchableOpacity style={styles.galleryContainer} onPress={pickImages}>
              <View style={styles.chooseButton}>
                <Text style={styles.chooseButtonText}>Choose Files</Text>
              </View>
              <Text style={styles.fileText}>
                {selectedImages.length > 0 
                  ? `${selectedImages.length} file(s) selected` 
                  : "No File Chosen"}
              </Text>
            </TouchableOpacity>

            {selectedImages.length > 0 && (
              <View style={styles.imagePreviewContainer}>
                {selectedImages.map((image, index) => (
                  <View key={index} style={styles.imagePreviewWithRemove}>
                    <Image source={{ uri: image.uri }} style={styles.thumbnail} />
                    <Text style={styles.imageFilename}>{image.name}</Text>
                    <TouchableOpacity 
                      style={styles.removeButton} 
                      onPress={() => removeImage(index)}
                    >
                      <Ionicons name="close" size={16} color="red" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Product Name */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Product Name</Text>
            <TextInput
              style={styles.input}
              value={productName}
              onChangeText={setProductName}
              placeholder="Enter product name"
            />
          </View>

          {/* Product Description */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Product Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={productDescription}
              onChangeText={setProductDescription}
              placeholder="Enter product description"
              multiline
            />
          </View>

          {/* Product Price */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Product Price</Text>
            <TextInput
              style={styles.input}
              value={productPrice}
              onChangeText={setProductPrice}
              placeholder="Enter price"
              keyboardType="numeric"
            />
          </View>

          {/* Category */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Category</Text>
            <TextInput
              style={styles.input}
              value={category}
              onChangeText={setCategory}
              placeholder="Enter category"
            />
          </View>

          {/* Brand */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Brand</Text>
            <TextInput
              style={styles.input}
              value={brand}
              onChangeText={setBrand}
              placeholder="Enter brand"
            />
          </View>

          {/* Submit Button */}
          <TouchableOpacity 
            style={styles.submitButton} 
            onPress={handleSubmit}
            disabled={isLoading}
          >
            <Text style={styles.submitButtonText}>
              {isLoading ? "Submitting..." : "Submit Product"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      <BottomNavigation />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  // Styles are identical to AddProjectScreen, you can either copy them directly 
  // or reference the existing styles from AddProjectScreen
  // For brevity, I'll omit the full styles here, but they would be the same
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
  // ... rest of the styles from AddProjectScreen
});

export default AddProductScreen;