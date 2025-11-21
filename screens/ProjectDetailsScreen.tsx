import React, { useState, useEffect } from 'react';
import { 
    View, Text, StyleSheet, ScrollView, ActivityIndicator, 
    StatusBar, Image, FlatList, TouchableOpacity, Modal, 
    Dimensions
} from "react-native";
import axios from 'axios';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../components/Header';
import BottomNavigation from '../components/BottomNavigation';
import { useLocationContext } from '../contexts/LocationContext';
import { GestureHandlerRootView, PanGestureHandler } from 'react-native-gesture-handler';

const { width } = Dimensions.get('window');

type ProjectDetailsRouteParams = {
    id: string;
    portfoliotype: string
};

type Project = {
    id: string;
    projectName: string;
    location: string;
    minPrice: string;
    projectDescription: string;
    galleryImages: string[];
};

type RouteProps = RouteProp<Record<string, ProjectDetailsRouteParams>, string>;

const ProjectDetailsScreen = () => {
    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const { location } = useLocationContext();
    const route = useRoute<RouteProps>();
    const { id, portfoliotype } = route.params;
    const navigation = useNavigation();

    useEffect(() => {
        fetchProjectDetails();
    }, [id]);

    const fetchProjectDetails = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`https://arqonz.com/api/project/${portfoliotype}s/${id}`);
            setProject(response.data.data);
        } catch (error) {
            console.error('Error fetching project details:', error);
        } finally {
            setLoading(false);
        }
    };

    const openImageGallery = (index: number) => {
        setSelectedImageIndex(index);
        setModalVisible(true);
    };

    const closeImageGallery = () => {
        setModalVisible(false);
        setSelectedImageIndex(null);
    };

    const navigateToNextImage = () => {
        if (project && selectedImageIndex !== null) {
            const nextIndex = (selectedImageIndex + 1) % project.galleryImages.length;
            setSelectedImageIndex(nextIndex);
        }
    };

    const navigateToPreviousImage = () => {
        if (project && selectedImageIndex !== null) {
            const prevIndex = selectedImageIndex === 0 
                ? project.galleryImages.length - 1 
                : selectedImageIndex - 1;
            setSelectedImageIndex(prevIndex);
        }
    };

    const handleSwipe = (event: any) => {
        const { translationX } = event.nativeEvent;
        
        if (translationX > 50) {
            // Swiped right - go to previous image
            navigateToPreviousImage();
        } else if (translationX < -50) {
            // Swiped left - go to next image
            navigateToNextImage();
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#12A88F" />
            </View>
        );
    }

    if (!project) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Failed to load project details.</Text>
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
                    {project.galleryImages.length > 0 ? (
                        <Image 
                            source={{ uri: `https://arqonz.com${project.galleryImages[0]}` }} 
                            style={styles.coverImage} 
                            resizeMode="cover" 
                        />
                    ) : (
                        <Image 
                            source={require('../assets/default-project.jpg')} 
                            style={styles.coverImage} 
                            resizeMode="cover" 
                        />
                    )}
                </View>
                
                {/* Main content */}
                <View style={styles.mainContent}>
                    {/* Project Name */}
                    <Text style={styles.projectName}>{project.projectName}</Text>
                    
                    {/* Location */}
                    <View style={styles.locationContainer}>
                        <Ionicons name="location-outline" size={20} color="#666" />
                        <Text style={styles.locationText}>{project.location}</Text>
                    </View>
                    
                    {/* Min Price */}
                    <View style={styles.minPriceContainer}>
                        <Text style={styles.minPriceText}>Starting from {project.minPrice}</Text>
                    </View>
                    
                    {/* Description */}
                    <View style={styles.sectionContainer}>
                        <Text style={styles.sectionTitle}>Description</Text>
                        <Text style={styles.descriptionText}>{project.projectDescription}</Text>
                    </View>
                    
                    {/* Gallery */}
                    <View style={styles.sectionContainer}>
                        <Text style={styles.sectionTitle}>Gallery</Text>
                        <FlatList
                            data={project.galleryImages}
                            renderItem={({ item, index }) => (
                                <TouchableOpacity onPress={() => openImageGallery(index)}>
                                    <Image 
                                        source={{ uri: `https://arqonz.com${item}` }} 
                                        style={styles.galleryImage} 
                                        resizeMode="cover" 
                                    />
                                </TouchableOpacity>
                            )}
                            keyExtractor={(item, index) => `gallery-image-${index}`}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.galleryList}
                        />
                    </View>
                </View>
            </ScrollView>
            
            {/* Bottom navigation */}
            <BottomNavigation />

            {/* Image Gallery Modal */}
            <Modal
                visible={modalVisible}
                transparent={true}
                onRequestClose={closeImageGallery}
                animationType="fade"
            >
                <GestureHandlerRootView style={styles.gestureContainer}>
                    <PanGestureHandler onEnded={handleSwipe}>
                        <View style={styles.modalContainer}>
                            {/* Close button */}
                            <TouchableOpacity style={styles.modalCloseButton} onPress={closeImageGallery}>
                                <Ionicons name="close" size={30} color="#fff" />
                            </TouchableOpacity>
                            
                            {/* Previous button */}
                            <TouchableOpacity style={styles.navButton} onPress={navigateToPreviousImage}>
                                <Ionicons name="chevron-back" size={40} color="#fff" />
                            </TouchableOpacity>
                            
                            {/* Image */}
                            {selectedImageIndex !== null && (
                                <Image 
                                    source={{ uri: `https://arqonz.com${project.galleryImages[selectedImageIndex]}` }} 
                                    style={styles.modalImage} 
                                    resizeMode="contain" 
                                />
                            )}
                            
                            {/* Next button */}
                            <TouchableOpacity style={styles.navButtonRight} onPress={navigateToNextImage}>
                                <Ionicons name="chevron-forward" size={40} color="#fff" />
                            </TouchableOpacity>
                            
                            {/* Image counter */}
                            <View style={styles.imageCounter}>
                                <Text style={styles.imageCounterText}>
                                    {selectedImageIndex !== null ? selectedImageIndex + 1 : 0} / {project.galleryImages.length}
                                </Text>
                            </View>
                        </View>
                    </PanGestureHandler>
                </GestureHandlerRootView>
            </Modal>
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
    mainContent: {
        padding: 16,
    },
    projectName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    locationText: {
        marginLeft: 8,
        fontSize: 16,
        color: '#666',
    },
    minPriceContainer: {
        marginBottom: 24,
    },
    minPriceText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#12A88F',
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
    descriptionText: {
        fontSize: 16,
        lineHeight: 24,
        color: '#555',
    },
    galleryList: {
        paddingRight: 16,
    },
    galleryImage: {
        width: 200,
        height: 150,
        borderRadius: 8,
        marginRight: 16,
    },
    gestureContainer: {
        flex: 1,
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
    },
    modalCloseButton: {
        position: 'absolute',
        top: 40,
        right: 20,
        zIndex: 10,
        padding: 8,
    },
    modalImage: {
        width: width * 0.9,
        height: width * 0.9,
    },
    navButton: {
        position: 'absolute',
        left: 10,
        zIndex: 10,
        padding: 20,
    },
    navButtonRight: {
        position: 'absolute',
        right: 10,
        zIndex: 10,
        padding: 20,
    },
    imageCounter: {
        position: 'absolute',
        bottom: 40,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    imageCounterText: {
        color: '#fff',
        fontSize: 16,
    },
});

export default ProjectDetailsScreen;