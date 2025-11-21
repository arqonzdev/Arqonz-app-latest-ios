import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  ScrollView, 
  TouchableOpacity, 
  Alert,
  Image,
  ActivityIndicator,
  Platform
} from "react-native";
import { Picker } from '@react-native-picker/picker';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { StackScreenProps } from "@react-navigation/stack";
import MultiSelect from 'react-native-multiple-select';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../context/AuthContext";

// Define navigation types
type RootStackParamList = {
  Login: undefined;
  SignUp: undefined;
  ProfessionalSignUpScreen: { user: any };
  ProfessionalDashboard: { user: any };
};

type Props = StackScreenProps<RootStackParamList, "ProfessionalSignUpScreen">;

interface CityData {
  id: string;
  city: string;
}

interface StateData {
  [state: string]: CityData[];
}

const ProfessionalSignUpScreen: React.FC<Props> = ({ navigation }) => {
  const { user, setUser, logout } = useAuth();
  // Form state
  const [formData, setFormData] = useState({
    companyName: '',
    profession: '',
    description: '',
    specialization: '',
    gstNumber: '',
    profileImage: null as any,
    yearEstablished: '',
    priceForHour: '',
    skills: [] as string[],
    countryCode: '+91',
    phoneNumber: '',
    streetAddress: '',
    city: '',
    citiesServed: [] as string[],
    state: '',
    country: 'India',
    pinCode: '',
  });

  // State for handling image upload
  const [imageUri, setImageUri] = useState<string | null>(null);
  
  // States for API data
  const [statesData, setStatesData] = useState<StateData>({});
  const [statesList, setStatesList] = useState<string[]>([]);
  const [citiesList, setCitiesList] = useState<CityData[]>([]);
  const [allCities, setAllCities] = useState<CityData[]>([]);
  const [loading, setLoading] = useState(true);

  // Skills options
  const skillsOptions = [
    { id: 'Architecture', name: 'Architecture' },
    { id: '3D Design', name: '3D Design' },
    { id: 'Interior Design', name: 'Interior Design' },
    { id: 'Autodesk AutoCAD', name: 'Autodesk AutoCAD' },
    { id: 'Building Regulations', name: 'Building Regulations' },
    { id: 'Constructions', name: 'Constructions' },
    { id: 'Structural Specialist', name: 'Structural Specialist' },
    { id: 'Innovative Designers', name: 'Innovative Designers' },
    { id: 'Site Supervision', name: 'Site Supervision' },
    { id: 'Project Management', name: 'Project Management' },
    { id: 'Cost Estimation', name: 'Cost Estimation' },
    { id: 'Construction Safety', name: 'Construction Safety' },
    { id: 'Quality Control', name: 'Quality Control' },
    { id: 'Materials Management', name: 'Materials Management' },
    { id: 'Urban Planning', name: 'Urban Planning' },
    { id: 'Sustainable Design', name: 'Sustainable Design' },
    { id: 'Landscape Architecture', name: 'Landscape Architecture' },
    { id: 'Space Planning', name: 'Space Planning' },
    { id: 'Conceptual Design', name: 'Conceptual Design' },
    { id: '3D Rendering', name: '3D Rendering' },
    { id: 'BIM (Building Information Modeling)', name: 'BIM (Building Information Modeling)' },
    { id: 'Revit Architecture', name: 'Revit Architecture' },
    { id: 'SketchUp', name: 'SketchUp' },
    { id: 'Lumion', name: 'Lumion' },
    { id: 'Structural Engineering', name: 'Structural Engineering' },
    { id: 'Civil Engineering', name: 'Civil Engineering' },
    { id: 'MEP Engineering (Mechanical, Electrical, Plumbing)', name: 'MEP Engineering (Mechanical, Electrical, Plumbing)' },
    { id: 'Geotechnical Engineering', name: 'Geotechnical Engineering' },
    { id: 'Environmental Engineering', name: 'Environmental Engineering' },
    { id: 'Furniture Design', name: 'Furniture Design' },
    { id: 'Lighting Design', name: 'Lighting Design' },
    { id: 'Space Optimization', name: 'Space Optimization' },
    { id: 'Color Theory', name: 'Color Theory' },
    { id: 'Decor Styling', name: 'Decor Styling' },
    { id: 'Building Codes', name: 'Building Codes' },
    { id: 'Environmental Regulations', name: 'Environmental Regulations' },
    { id: 'Fire Safety Standards', name: 'Fire Safety Standards' },
    { id: 'Accessibility Standards', name: 'Accessibility Standards' },
    { id: 'Primavera P6', name: 'Primavera P6' },
    { id: 'MS Project', name: 'MS Project' },
    { id: 'SAP2000', name: 'SAP2000' },
    { id: 'STAAD.Pro', name: 'STAAD.Pro' },
    { id: 'Carpentry', name: 'Carpentry' },
    { id: 'Masonry', name: 'Masonry' },
    { id: 'Plumbing', name: 'Plumbing' },
    { id: 'Electrical Wiring', name: 'Electrical Wiring' },
    { id: 'HVAC Installation', name: 'HVAC Installation' },
    { id: 'LEED Certification', name: 'LEED Certification' },
    { id: 'Passive Design Principles', name: 'Passive Design Principles' },
    { id: 'Renewable Energy Systems', name: 'Renewable Energy Systems' },
    { id: 'Energy Efficiency Audits', name: 'Energy Efficiency Audits' },
    { id: 'Modular Construction', name: 'Modular Construction' },
    { id: 'Prefabrication Techniques', name: 'Prefabrication Techniques' },
    { id: 'Smart Building Systems', name: 'Smart Building Systems' },
    { id: 'IoT Integration', name: 'IoT Integration' },
    { id: 'Contract Drafting', name: 'Contract Drafting' },
    { id: 'Tendering', name: 'Tendering' },
    { id: 'Vendor Management', name: 'Vendor Management' },
    { id: 'Legal Compliance', name: 'Legal Compliance' },
    { id: 'Communication Skills', name: 'Communication Skills' },
    { id: 'Team Leadership', name: 'Team Leadership' },
    { id: 'Problem-Solving', name: 'Problem-Solving' },
    { id: 'Negotiation', name: 'Negotiation' },
  ];

  // Profession options
  const professionOptions = [
    { label: 'Select Profession', value: '' },
    { label: 'Architect', value: 'Architect' },
    { label: 'Builder', value: 'Builder' },
    { label: 'Contractor', value: 'Contractor' },
    { label: 'Interior Designer', value: 'Interior Designer' },
    { label: 'Engineer', value: 'Engineer' },
  ];

  // Generate year options
  const generateYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear; i >= currentYear - 100; i--) {
      years.push({ label: i.toString(), value: i.toString() });
    }
    return [{ label: 'Select Year', value: '' }, ...years];
  };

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

  // Fetch states and cities data
  useEffect(() => {
    const fetchStatesAndCities = async () => {
      try {
        setLoading(true);
        const response = await fetch('https://gist.githubusercontent.com/desaurabh/25a46d20c266b86a054b/raw/e613fe161964d7a668e44bc786b3fad776c33061/Indian-States-&-Cities.json');
        const data = await response.json();
        
        setStatesData(data);
        setStatesList(Object.keys(data));
        
        // Create a flat list of all cities for the multi-select
        const allCitiesArray: CityData[] = [];
        Object.keys(data).forEach(state => {
          data[state].forEach((city: CityData) => {
            allCitiesArray.push(city);
          });
        });
        setAllCities(allCitiesArray);
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching states and cities:', error);
        Alert.alert('Error', 'Failed to load states and cities data');
        setLoading(false);
      }
    };

    fetchStatesAndCities();
  }, []);

  // Update cities list when state changes
  useEffect(() => {
    if (formData.state && statesData[formData.state]) {
      setCitiesList(statesData[formData.state]);
    } else {
      setCitiesList([]);
    }
  }, [formData.state, statesData]);

  // Handle image picking
  const pickImage = async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Sorry', 'We need camera roll permissions to make this work!');
        return;
      }

      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled) {
        setImageUri(result.assets[0].uri);
        // Create file object for uploading
        const filename = result.assets[0].uri.split('/').pop() || 'profile.jpg';
        setFormData({
          ...formData,
          profileImage: {
            uri: result.assets[0].uri,
            name: filename,
            type: 'image/jpeg',
          },
        });
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  // Update form data
  const handleInputChange = (field: string, value: any) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  // Form validation
  const validateForm = () => {
    const requiredFields = [
      'companyName', 'profession', 'description', 'specialization', 
      'gstNumber', 'yearEstablished', 'priceForHour', 'phoneNumber', 
      'streetAddress', 'city', 'state', 'pinCode'
    ];
    
    const emptyFields = requiredFields.filter(field => !formData[field as keyof typeof formData]);
    
    if (emptyFields.length > 0) {
      Alert.alert('Validation Error', `Please fill in all required fields: ${emptyFields.join(', ')}`);
      return false;
    }
    
    if (formData.skills.length === 0) {
      Alert.alert('Validation Error', 'Please select at least one skill');
      return false;
    }
    
    // Phone number validation
    if (!/^\d{10}$/.test(formData.phoneNumber)) {
      Alert.alert('Validation Error', 'Phone number must be 10 digits');
      return false;
    }
    
    // GST number validation (basic format)
    if (!/^[0-9A-Z]{15}$/.test(formData.gstNumber)) {
      Alert.alert('Validation Error', 'GST number must be 15 characters (numbers and uppercase letters)');
      return false;
    }
    
    return true;
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    try {
      setLoading(true);
      
      // Create form data for file upload
      const formDataToSubmit = new FormData();
      
      // Add all form fields
      Object.keys(formData).forEach(key => {
        if (key === 'profileImage' && formData.profileImage) {
          formDataToSubmit.append('ProfileImage', formData.profileImage);
        } else if (key === 'skills' || key === 'citiesServed') {
          // Handle arrays
          formData[key as keyof typeof formData].forEach((item: string) => {
            formDataToSubmit.append(`${key}[]`, item);
          });
        } else {
          formDataToSubmit.append(key, formData[key as keyof typeof formData] as string);
        }
      });
      
      // Here you would add your API submission logic
      const response = await fetch(`https://arqonz.com/api/professional-signup/${user?user.customerID:null}`, {
        method: 'POST',
        body: formDataToSubmit,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'multipart/form-data',
        },
      });
      
      const result = await response.json();
    
      if (result.success) {
        Alert.alert(
          'Registration Successful',
          'Your professional profile has been created successfully',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('ProfessionalDashboard', { user } )
            }
          ]
        );
      } else {
        Alert.alert('Error', result.message || 'Failed to submit form');
      }
      
      // Simulate API call
      setTimeout(() => {
        setLoading(false);
        Alert.alert(
          'Registration Successful',
          'Your professional profile has been created successfully',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('ProfessionalDashboard', { user })
            }
          ]
        );
      }, 2000);
      
    } catch (error) {
      console.error('Error submitting form:', error);
      Alert.alert('Error', 'Failed to submit form');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#12A88F" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Image source={require('../assets/logo.png')} style={styles.logo} />
          <Text style={styles.title}>Professional Sign Up</Text>
          <Text style={styles.subtitle}>Create your professional profile</Text>
        </View>

        <View style={styles.formContainer}>
          {/* Company Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Company Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter company name"
              value={formData.companyName}
              onChangeText={(text) => handleInputChange('companyName', text)}
              maxLength={190}
            />
          </View>

          {/* Profession */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>My Profession *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.profession}
                onValueChange={(value) => handleInputChange('profession', value)}
                style={styles.picker}
              >
                {professionOptions.map((option) => (
                  <Picker.Item key={option.value} label={option.label} value={option.value} />
                ))}
              </Picker>
            </View>
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Company Description *</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Enter company description"
              value={formData.description}
              onChangeText={(text) => handleInputChange('description', text)}
              multiline
              numberOfLines={5}
              maxLength={1000}
            />
          </View>

          {/* Specialization */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Specialization *</Text>
            <TextInput
              style={styles.input}
              placeholder="E.g. High Raise Blueprinting, Commercial Mall, ExpressWay"
              value={formData.specialization}
              onChangeText={(text) => handleInputChange('specialization', text)}
              maxLength={190}
            />
          </View>

          {/* GST Number */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>GST Number *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter GST Number"
              value={formData.gstNumber}
              onChangeText={(text) => handleInputChange('gstNumber', text.toUpperCase())}
              maxLength={15}
              autoCapitalize="characters"
            />
          </View>

          {/* Profile Image */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Display Picture</Text>
            <Text style={styles.hint}>Max size: 300KB. Allowed types: png, jpg, jpeg, gif.</Text>
            <View style={styles.imageUploadContainer}>
              <TouchableOpacity style={styles.imagePickerButton} onPress={pickImage}>
                <Feather name="upload" size={24} color="#12A88F" />
                <Text style={styles.imagePickerText}>Choose File</Text>
              </TouchableOpacity>
              {imageUri && (
                <View style={styles.previewContainer}>
                  <Image source={{ uri: imageUri }} style={styles.imagePreview} />
                  <TouchableOpacity 
                    style={styles.removeImageButton} 
                    onPress={() => {
                      setImageUri(null);
                      handleInputChange('profileImage', null);
                    }}
                  >
                    <Feather name="x" size={24} color="white" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>

          {/* Year Established */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Year Established *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.yearEstablished}
                onValueChange={(value) => handleInputChange('yearEstablished', value)}
                style={styles.picker}
              >
                {generateYearOptions().map((option) => (
                  <Picker.Item key={option.value} label={option.label} value={option.value} />
                ))}
              </Picker>
            </View>
          </View>

          {/* Price For Hour */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Price For Hour (₹) *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter hourly rate"
              value={formData.priceForHour}
              onChangeText={(text) => handleInputChange('priceForHour', text.replace(/[^0-9]/g, ''))}
              keyboardType="numeric"
              maxLength={6}
            />
          </View>

          {/* Skills */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Select Your Skills *</Text>
            <View style={styles.multiSelectWrapper}>
              <MultiSelect
                items={skillsOptions}
                uniqueKey="id"
                onSelectedItemsChange={(selectedItems) => handleInputChange('skills', selectedItems)}
                selectedItems={formData.skills}
                selectText="Select Skills"
                searchInputPlaceholderText="Search Skills..."
                tagRemoveIconColor="#12A88F"
                tagBorderColor="#12A88F"
                tagTextColor="#12A88F"
                selectedItemTextColor="#12A88F"
                selectedItemIconColor="#12A88F"
                itemTextColor="#000"
                displayKey="name"
                searchInputStyle={{ color: '#000' }}
                submitButtonColor="#12A88F"
                submitButtonText="Submit"
                styleMainWrapper={styles.multiSelectContainer}
                styleListContainer={styles.multiSelectListContainer}
              />
            </View>
          </View>

          {/* Phone */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number *</Text>
            <View style={styles.phoneContainer}>
              <TextInput
                style={styles.countryCode}
                value={formData.countryCode}
                onChangeText={(text) => handleInputChange('countryCode', text)}
                editable={false}
              />
              <TextInput
                style={styles.phoneInput}
                placeholder="Enter phone number"
                value={formData.phoneNumber}
                onChangeText={(text) => handleInputChange('phoneNumber', text.replace(/[^0-9]/g, ''))}
                keyboardType="phone-pad"
                maxLength={10}
              />
            </View>
          </View>

          {/* Street Address */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Street Address *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter street address"
              value={formData.streetAddress}
              onChangeText={(text) => handleInputChange('streetAddress', text)}
              maxLength={50}
            />
          </View>

          {/* State */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>State *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.state}
                onValueChange={(value) => handleInputChange('state', value)}
                style={styles.picker}
              >
                <Picker.Item label="Select State" value="" />
                {statesList.map((state) => (
                  <Picker.Item key={state} label={state} value={state} />
                ))}
              </Picker>
            </View>
          </View>

          {/* City */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>City *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.city}
                onValueChange={(value) => handleInputChange('city', value)}
                style={styles.picker}
                enabled={citiesList.length > 0}
              >
                <Picker.Item label="Select City" value="" />
                {citiesList.map((cityData) => (
                  <Picker.Item key={cityData.id} label={cityData.city} value={cityData.city} />
                ))}
              </Picker>
            </View>
          </View>

          {/* Cities Served */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Cities Served</Text>
            <View style={styles.multiSelectWrapper}>
              <MultiSelect
                items={allCities.map(city => ({ id: city.city, name: city.city }))}
                uniqueKey="id"
                onSelectedItemsChange={(selectedItems) => handleInputChange('citiesServed', selectedItems)}
                selectedItems={formData.citiesServed}
                selectText="Select Cities Served"
                searchInputPlaceholderText="Search Cities..."
                tagRemoveIconColor="#12A88F"
                tagBorderColor="#12A88F"
                tagTextColor="#12A88F"
                selectedItemTextColor="#12A88F"
                selectedItemIconColor="#12A88F"
                itemTextColor="#000"
                displayKey="name"
                searchInputStyle={{ color: '#000' }}
                submitButtonColor="#12A88F"
                submitButtonText="Submit"
                styleMainWrapper={styles.multiSelectContainer}
                styleListContainer={styles.multiSelectListContainer}
              />
            </View>
          </View>

          {/* Country */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Country *</Text>
            <TextInput
              style={styles.input}
              value={formData.country}
              editable={false}
            />
          </View>

          {/* Pin Code */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Pin Code *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter pin code"
              value={formData.pinCode}
              onChangeText={(text) => handleInputChange('pinCode', text.replace(/[^0-9]/g, ''))}
              keyboardType="numeric"
              maxLength={6}
            />
          </View>

          {/* Submit Button */}
          <TouchableOpacity 
            style={styles.submitButton} 
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={styles.submitButtonText}>Submit</Text>
            )}
          </TouchableOpacity>

        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EAF6F5',
  },
  scrollContainer: {
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EAF6F5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
  },
  header: {
    alignItems: 'center',
    padding: 20,
  },
  logo: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#555',
    marginBottom: 10,
  },
  formContainer: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  textArea: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    height: 150,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    width: '100%',
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countryCode: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    width: 60,
    marginRight: 8,
    textAlign: 'center',
  },
  phoneInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  multiSelectWrapper: {
    minHeight: 60, // Ensure minimum height for the multi-select
  },
  multiSelectContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 5,
  },
  multiSelectListContainer: {
    maxHeight: 200,
  },
  imageUploadContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imagePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#12A88F',
    padding: 12,
    marginRight: 10,
  },
  imagePickerText: {
    color: '#12A88F',
    fontSize: 16,
    marginLeft: 8,
  },
  previewContainer: {
    position: 'relative',
  },
  imagePreview: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  removeImageButton: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: 'red',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButton: {
    backgroundColor: '#12A88F',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginLink: {
    marginTop: 20,
    alignItems: 'center',
  },
  loginLinkText: {
    fontSize: 16,
    color: '#555',
  },
  loginLinkHighlight: {
    color: '#12A88F',
    fontWeight: 'bold',
  }
});

export default ProfessionalSignUpScreen;