import React, { useState, useEffect } from 'react';
import {} from 'react-native-safe-area-context';
import { SafeAreaView } from "react-native-safe-area-context";
import { 
    View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, 
    StatusBar, Alert, TextInput, Image, Platform
} from "react-native";
import axios from 'axios';
import * as Location from 'expo-location';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../App';
import Header from '../components/Header';
import BottomNavigation from '../components/BottomNavigation';
import { useLocationContext } from '../contexts/LocationContext';
import { useFonts } from 'expo-font';

type Architect = {
    id: string;
    Key: string;
    companyName: string;
    description: string;
    yearEstablished: string;
    projectsCount: number;
    profileImage: string | null;
};

type ArchitectsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Architects'>;

const ArchitectsScreen = () => {
    const [architects, setArchitects] = useState<Architect[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const { location } = useLocationContext();
    const navigation = useNavigation<ArchitectsScreenNavigationProp>();

    let [fontsLoaded] = useFonts({
        'UrbanistReg': require('../assets/fonts/Urbanist-Regular.ttf'),
        'UrbanistBold': require('../assets/fonts/Urbanist-Bold.ttf')
    });

    useEffect(() => {
        fetchArchitects();
    }, [page]);

    const fetchArchitects = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`https://arqonz.com/api/profiles`, {
                params: {
                    page: page,
                    portfolioType: 'Architect', // Pass the desired PortfolioType
                },
            });
            // const response = await axios.get(`https://arqonz.in/api/architects?page=${page}`);
            // console.log("API Response:", response.data); // Debugging
            setArchitects(response.data.data);
            setTotalPages(response.data.pagination.totalPages);
        } catch (error) {
            console.error('Error fetching architects:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = (architect: Architect) => {
        // Using the new unified ProfessionalDetails screen
        navigation.navigate('ProfessionalDetails', { 
            id: architect.id, 
            portfolioType: 'Architect',
            key: architect.Key,
        });
        
        // Alternatively, you can keep using the specific route for backward compatibility
        // navigation.navigate('ArchitectDetails', { architect });
    };

    if (!fontsLoaded) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5E6D3' }}>
                <ActivityIndicator size="large" color="#003D40" />
            </View>
        );
    }

    return (
        <SafeAreaView style={[styles.container, styles.safeArea]}>
            <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
            
            <Header location={location} />

            <View style={styles.heroSection}>
                <Text style={styles.heroTitle}>Architects for you</Text>
                <Text style={styles.heroSubtitle}>Connect with top architects</Text>
            </View>

            <ScrollView 
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollViewContent}
            >
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#003D40" />
                    </View>
                ) : (
                    <View style={styles.cardsContainer}>
                        {architects.map((architect) => (
                            <View key={architect.id} style={styles.card}>
                                <View style={styles.imageContainer}>
                                    <Image 
                                        source={
                                            architect.profileImage
                                                ? { uri: `https://arqonz.com${architect.profileImage}` }
                                                : require('../assets/default-profile.jpg')
                                        }
                                        style={styles.profileImage} 
                                        resizeMode="cover" 
                                    />
                                </View>
                                <View style={styles.cardContent}>
                                    <Text style={styles.companyName}>{architect.companyName}</Text>
                                    <Text style={styles.description} numberOfLines={2}>{architect.description}</Text>
                                    <View style={styles.detailsRow}>
                                        <Text style={styles.detailText}>Est. {architect.yearEstablished}</Text>
                                        <Text style={styles.detailText}>{architect.projectsCount} Projects</Text>
                                    </View>
                                    <TouchableOpacity 
                                        style={styles.viewButton} 
                                        onPress={() => handleViewDetails(architect)}
                                    >
                                        <Text style={styles.viewButtonText}>View Details</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                <View style={styles.pagination}>
                    <TouchableOpacity 
                        style={[styles.paginationButton, page === 1 && styles.paginationButtonDisabled]} 
                        disabled={page === 1} 
                        onPress={() => setPage(page - 1)}
                    >
                        <Text style={[styles.paginationText, page === 1 && styles.paginationTextDisabled]}>Previous</Text>
                    </TouchableOpacity>
                    <Text style={styles.pageIndicator}>Page {page} of {totalPages}</Text>
                    <TouchableOpacity 
                        style={[styles.paginationButton, page >= totalPages && styles.paginationButtonDisabled]} 
                        disabled={page >= totalPages} 
                        onPress={() => setPage(page + 1)}
                    >
                        <Text style={[styles.paginationText, page >= totalPages && styles.paginationTextDisabled]}>Next</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <BottomNavigation />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    },
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollViewContent: {
        flexGrow: 1,
        paddingBottom: 90, // Space for bottom navigation
    },
    heroSection: {
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#FFFFFF',
    },
    heroTitle: {
        fontSize: 15,
        color: '#333',
        textAlign: 'left',
        marginBottom: 5,
        fontFamily: 'UrbanistReg',
    },
    heroSubtitle: {
        fontSize: 20,
        color: '#333',
        textAlign: 'left',
        marginBottom: 15,
        fontFamily: 'UrbanistBold',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 20,
    },
    cardsContainer: {
        paddingHorizontal: 20,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#EAE2DE',
        shadowColor: '#E4C7B8',
        shadowOffset: { width: 2, height: 0 },
        shadowOpacity: 0.7,
        shadowRadius: 14.7,
        elevation: 4,
        overflow: 'hidden',
    },
    imageContainer: {
        width: '100%',
        height: 200,
        backgroundColor: '#F8F9FA',
    },
    profileImage: {
        width: '100%',
        height: '100%',
    },
    cardContent: {
        padding: 16,
    },
    companyName: {
        fontSize: 18,
        color: '#333',
        marginBottom: 8,
        fontFamily: 'UrbanistBold',
    },
    description: {
        fontSize: 14,
        color: '#666',
        marginBottom: 12,
        fontFamily: 'UrbanistReg',
        lineHeight: 20,
    },
    detailsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    detailText: {
        fontSize: 14,
        color: '#666',
        fontFamily: 'UrbanistReg',
    },
    viewButton: {
        backgroundColor: '#F5E6D3',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 10,
        alignItems: 'center',
    },
    viewButtonText: {
        color: '#333',
        fontSize: 16,
        fontFamily: 'UrbanistBold',
    },
    pagination: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    paginationButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 8,
        backgroundColor: '#F5E6D3',
    },
    paginationButtonDisabled: {
        backgroundColor: '#F3F3F3',
    },
    paginationText: {
        fontSize: 14,
        color: '#333',
        fontFamily: 'UrbanistBold',
    },
    paginationTextDisabled: {
        color: '#999',
    },
    pageIndicator: {
        fontSize: 14,
        color: '#666',
        fontFamily: 'UrbanistReg',
    },
});

export default ArchitectsScreen;
