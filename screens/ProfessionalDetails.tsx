import React, { useState, useEffect } from 'react';
import { 
    View, Text, StyleSheet, TouchableOpacity, ScrollView, 
    ActivityIndicator, StatusBar, Image, TextInput, FlatList 
} from "react-native";
import axios from 'axios';
import { useRoute, RouteProp, useNavigation, NavigationProp } from '@react-navigation/native';
import { Feather, Ionicons, FontAwesome, MaterialIcons } from '@expo/vector-icons';
import Header from '../components/Header';
import BottomNavigation from '../components/BottomNavigation';
import { useLocationContext } from '../contexts/LocationContext';
import { RootStackParamList } from '../App'; // Make sure this path is correct

// Define types
type ProfessionalDetailsRouteParams = {
    id: string;
    portfolioType: string;
    key: string;
};

type Professional = {
    id: string;
    companyName: string;
    description: string;
    yearEstablished: string;
    projectsCount: number;
    rating: number;
    priceForHour: string;
    experience: number;
    city: string;
    citiesServed: string;
    skills: string;
    portfolioType: string;
    creationDate: string;
    profileImage: string | null;
};

type Project = {
    id: string;
    name: string;
    location: string;
    featuredImage: string | null;
};

type RouteProps = RouteProp<Record<string, ProfessionalDetailsRouteParams>, string>;

const ProfessionalDetails = () => {
    const [professional, setProfessional] = useState<Professional | null>(null);
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [projectsLoading, setProjectsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [enquiryData, setEnquiryData] = useState({
        fullName: '',
        email: '',
        phone: '',
        city: '',
        message: '',
    });
    const [errors, setErrors] = useState({
        email: '',
        phone: '',
    });
    
    const route = useRoute<RouteProps>();
    const { id, portfolioType, key } = route.params;
    const { location } = useLocationContext();
    const navigation = useNavigation<NavigationProp<RootStackParamList>>();

    useEffect(() => {
        fetchProfessionalDetails();
        fetchProjects();
    }, [id]);

    const fetchProfessionalDetails = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`https://arqonz.com/api/profile/${portfolioType}s/${key}`);
            setProfessional(response.data.data);
        } catch (error) {
            console.error('Error fetching professional details:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchProjects = async () => {
        setProjectsLoading(true);
        try {
            const response = await axios.get(`https://arqonz.com/api/profile/${portfolioType}s/${key}/projects`);
            setProjects(response.data.data);
        } catch (error) {
            console.error('Error fetching projects:', error);
        } finally {
            setProjectsLoading(false);
        }
    };

    const handleInputChange = (field: string, value: string) => {
        setEnquiryData({
            ...enquiryData,
            [field]: value
        });

        // Validate inputs
        if (field === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            setErrors({
                ...errors,
                email: emailRegex.test(value) ? '' : 'Invalid email format',
            });
        }

        if (field === 'phone') {
            setErrors({
                ...errors,
                phone: value.length === 10 ? '' : 'Phone number must be 10 digits',
            });
        }
    };

    const handleSubmitEnquiry = async () => {
        if (errors.email || errors.phone || !enquiryData.phone || !enquiryData.email) {
            alert('Please fix the errors before submitting.');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await axios.post(`https://arqonz.com/api/${portfolioType}s/submit-enquiry`, {
                fullname: enquiryData.fullName,
                email: enquiryData.email,
                phone: enquiryData.phone,
                city: enquiryData.city,
                message: enquiryData.message,
                profileId: key,
            });
    
            if (response.data.success) {
                setEnquiryData({
                    fullName: '',
                    email: '',
                    phone: '',
                    city: '',
                    message: '',
                });
                alert('Enquiry submitted successfully!');
            } else {
                alert('Failed to submit enquiry. Please try again.');
            }
        } catch (error) {
            console.error('Error submitting enquiry:', error);
            alert('Failed to submit enquiry. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Function to render stars based on rating
    const renderStars = (rating: number) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating - fullStars >= 0.5;
        
        for (let i = 1; i <= 5; i++) {
            if (i <= fullStars) {
                stars.push(<FontAwesome key={i} name="star" size={16} color="#f8c246" />);
            } else if (i === fullStars + 1 && hasHalfStar) {
                stars.push(<FontAwesome key={i} name="star-half-o" size={16} color="#f8c246" />);
            } else {
                stars.push(<FontAwesome key={i} name="star-o" size={16} color="#9d9d9d" />);
            }
        }
        return stars;
    };

    // Function to render tags (skills or cities)
    const renderTags = (items: string) => {
        if (!items) return null;
        
        const itemsArray = items.split(',').map(item => item.trim());
        return itemsArray.map((item, index) => (
            <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{item}</Text>
            </View>
        ));
    };

    // Function to render a project card
    const renderProjectCard = ({ item }: { item: Project }) => (
        <TouchableOpacity 
            style={styles.projectCard}
            onPress={() => navigation.navigate('ProjectDetails', { id: item.id, portfoliotype: portfolioType })}
        >
            {item.featuredImage ? (
                <Image 
                    source={{ uri: `https://arqonz.com${item.featuredImage}` }} 
                    style={styles.projectImage} 
                    resizeMode="cover" 
                />
            ) : (
                <View style={styles.noImageContainer}>
                    <Feather name="image" size={40} color="#9d9d9d" />
                    <Text style={styles.noImageText}>No Image</Text>
                </View>
            )}
            <View style={styles.projectInfo}>
                <Text style={styles.projectName}>{item.name}</Text>
                <View style={styles.locationContainer}>
                    <Ionicons name="location-outline" size={16} color="#666" />
                    <Text style={styles.locationText}>{item.location}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#12A88F" />
            </View>
        );
    }

    if (!professional) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Failed to load professional details.</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor="#12A88F" barStyle="light-content" />
            
            {/* Header with location and notification */}
            <Header location={location} />
            
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Cover Image */}
                <View style={styles.coverImageContainer}>
                    {professional.profileImage ? (
                        <Image 
                            source={{ uri: `https://arqonz.com${professional.profileImage}` }} 
                            style={styles.coverImage} 
                            resizeMode="cover" 
                        />
                    ) : (
                        <Image 
                            source={require('../assets/default-profile.jpg')} 
                            style={styles.coverImage} 
                            resizeMode="cover" 
                        />
                    )}
                    
                    {/* Overlay info */}
                    <View style={styles.overlayInfo}>
                        <Text style={styles.companyName}>{professional.companyName}</Text>
                        <Text style={styles.location}>{professional.city}</Text>
                        <View style={styles.ratingContainer}>
                            {renderStars(professional.rating)}
                        </View>
                    </View>
                </View>
                
                {/* Main content */}
                <View style={styles.mainContent}>
                    {/* Service details boxes */}
                    <View style={styles.serviceBoxesContainer}>
                        <View style={styles.serviceBox}>
                            <Text style={styles.serviceBoxTitle}>Projects Completed</Text>
                            <Text style={styles.serviceBoxValue}>{professional.projectsCount}</Text>
                        </View>
                        
                        <View style={styles.serviceBox}>
                            <Text style={styles.serviceBoxTitle}>Work Experience</Text>
                            <Text style={styles.serviceBoxValue}>{professional.experience} Years</Text>
                        </View>
                    </View>
                    
                    {/* About section */}
                    <View style={styles.sectionContainer}>
                        <Text style={styles.sectionTitle}>About</Text>
                        
                        <View style={styles.joinedContainer}>
                            <Ionicons name="calendar-outline" size={20} color="#12A88F" />
                            <Text style={styles.joinedText}>Joined on {professional.creationDate}</Text>
                        </View>
                        
                        <View style={styles.verifiedContainer}>
                            <Ionicons name="checkmark-circle-outline" size={20} color="#12A88F" />
                            <Text style={styles.verifiedText}>Verified By Arqonz</Text>
                        </View>
                    </View>
                    
                    {/* Cities Served */}
                    <View style={styles.sectionContainer}>
                        <Text style={styles.sectionTitle}>Cities Served</Text>
                        <View style={styles.tagsContainer}>
                            {renderTags(professional.citiesServed)}
                        </View>
                    </View>
                    
                    {/* Skills */}
                    <View style={styles.sectionContainer}>
                        <Text style={styles.sectionTitle}>Skills</Text>
                        <View style={styles.tagsContainer}>
                            {renderTags(professional.skills)}
                        </View>
                    </View>
                    
                    {/* Description */}
                    <View style={styles.sectionContainer}>
                        <Text style={styles.sectionTitle}>Description</Text>
                        <Text style={styles.descriptionText}>{professional.description}</Text>
                    </View>
                    
                    {/* Projects Section */}
                    <View style={styles.sectionContainer}>
                        <Text style={styles.sectionTitle}>Projects</Text>
                        {projectsLoading ? (
                            <ActivityIndicator size="small" color="#12A88F" style={styles.projectsLoading} />
                        ) : projects.length > 0 ? (
                            <FlatList
                                data={projects}
                                renderItem={renderProjectCard}
                                keyExtractor={item => item.id.toString()}
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.projectsList}
                                snapToAlignment="start"
                                snapToInterval={280} // Width of card + margin
                                decelerationRate="fast"
                            />
                        ) : (
                            <Text style={styles.noProjectsText}>No projects available</Text>
                        )}
                    </View>
                    
                    {/* Enquiry Form */}
                    <View style={styles.enquiryContainer}>
                        <Text style={styles.enquiryTitle}>Enquire with {professional.companyName}</Text>
                        
                        <View style={styles.formContainer}>
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>Full Name</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter Name"
                                    value={enquiryData.fullName}
                                    onChangeText={(value) => handleInputChange('fullName', value)}
                                />
                            </View>
                            
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>E-mail</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="E Mail"
                                    keyboardType="email-address"
                                    value={enquiryData.email}
                                    onChangeText={(value) => handleInputChange('email', value)}
                                />
                                {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
                            </View>
                            
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>Phone</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Phone"
                                    keyboardType="phone-pad"
                                    value={enquiryData.phone}
                                    onChangeText={(value) => handleInputChange('phone', value)}
                                    maxLength={10}
                                />
                                {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}
                            </View>
                            
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>City</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="City"
                                    value={enquiryData.city}
                                    onChangeText={(value) => handleInputChange('city', value)}
                                />
                            </View>
                            
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>Message</Text>
                                <TextInput
                                    style={[styles.input, styles.textArea]}
                                    placeholder="Message"
                                    multiline
                                    numberOfLines={4}
                                    value={enquiryData.message}
                                    onChangeText={(value) => handleInputChange('message', value)}
                                />
                            </View>
                            
                            <TouchableOpacity 
                                style={styles.submitButton}
                                onPress={handleSubmitEnquiry}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <Text style={styles.submitButtonText}>Send</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </ScrollView>
            
            {/* Bottom navigation */}
            <BottomNavigation />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        fontSize: 16,
        color: 'red',
        textAlign: 'center',
    },
    scrollView: {
        flex: 1,
        marginBottom: 60, // Space for bottom navigation
    },
    coverImageContainer: {
        position: 'relative',
        height: 250,
    },
    coverImage: {
        width: '100%',
        height: '100%',
    },
    overlayInfo: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        padding: 16,
    },
    companyName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    location: {
        fontSize: 16,
        color: '#fff',
        marginVertical: 4,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    mainContent: {
        padding: 16,
    },
    serviceBoxesContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginVertical: 16,
    },
    serviceBox: {
        flex: 1,
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 8,
        marginHorizontal: 5,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        alignItems: 'center',
    },
    serviceBoxTitle: {
        fontSize: 14,
        color: '#666',
        marginBottom: 8,
    },
    serviceBoxValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    sectionContainer: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
        color: '#333',
    },
    joinedContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#e8f8f5',
        padding: 12,
        borderRadius: 20,
        marginBottom: 10,
    },
    joinedText: {
        marginLeft: 8,
        color: '#333',
    },
    verifiedContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 12,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    verifiedText: {
        marginLeft: 8,
        color: '#333',
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginTop: 8,
    },
    tag: {
        backgroundColor: '#fff',
        borderRadius: 20,
        paddingVertical: 8,
        paddingHorizontal: 16,
        marginRight: 8,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    tagText: {
        color: '#333',
    },
    descriptionText: {
        fontSize: 16,
        lineHeight: 24,
        color: '#555',
    },
    // Project Styles
    projectsList: {
        paddingRight: 16,
    },
    projectsLoading: {
        marginVertical: 20,
    },
    projectCard: {
        width: 260,
        backgroundColor: '#fff',
        borderRadius: 8,
        marginRight: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
        overflow: 'hidden',
    },
    projectImage: {
        width: '100%',
        height: 160,
        backgroundColor: '#f0f0f0',
    },
    noImageContainer: {
        width: '100%',
        height: 160,
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    noImageText: {
        marginTop: 8,
        color: '#9d9d9d',
    },
    projectInfo: {
        padding: 12,
    },
    projectName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    locationText: {
        marginLeft: 4,
        fontSize: 14,
        color: '#666',
    },
    noProjectsText: {
        fontSize: 14,
        color: '#666',
        fontStyle: 'italic',
    },
    // Enquiry Form Styles
    enquiryContainer: {
        backgroundColor: '#f1f1f1',
        padding: 16,
        borderRadius: 8,
        marginTop: 16,
    },
    enquiryTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
        color: '#333',
    },
    formContainer: {
        marginTop: 8,
    },
    inputContainer: {
        marginBottom: 16,
    },
    inputLabel: {
        fontSize: 14,
        marginBottom: 8,
        color: '#555',
    },
    input: {
        backgroundColor: '#fff',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        fontSize: 16,
    },
    textArea: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    submitButton: {
        backgroundColor: '#12A88F',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 8,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default ProfessionalDetails;