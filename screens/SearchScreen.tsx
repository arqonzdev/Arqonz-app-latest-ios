import React, { useState, useEffect } from 'react';
import { 
    View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, 
    StatusBar, Image
} from "react-native";
import axios from 'axios';
import { useNavigation, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../App';
import Header from '../components/Header';
import BottomNavigation from '../components/BottomNavigation';
import { useLocationContext } from '../contexts/LocationContext';

type Architect = {
    id: string;
    Key: string;
    companyName: string;
    description: string;
    yearEstablished: string;
    projectsCount: number;
    profileImage: string | null;
    portfolioType: string;
};

type SearchScreenRouteProp = RouteProp<{ Search: { keyword: string } }, 'Search'>;
type SearchScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Architects'>;

type Props = {
    route: SearchScreenRouteProp;
};

const SearchScreen: React.FC<Props> = ({ route }) => {
    const { keyword } = route.params;
    const [searchResults, setSearchResults] = useState<Architect[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const { location } = useLocationContext();
    
    const navigation = useNavigation<SearchScreenNavigationProp>();

    useEffect(() => {
        fetchSearchResults();
    }, [keyword, page]);

    const fetchSearchResults = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`https://arqonz.com/api/search`, {
                params: {
                    keyword: keyword,
                    page: page,
                },
            });
            setSearchResults(response.data.data);
            setTotalPages(response.data.pagination.totalPages);
        } catch (error) {
            console.error('Error fetching search results:', error);
            setSearchResults([]);
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = (professional: Architect) => {
        navigation.navigate('ProfessionalDetails', { 
            id: professional.id, 
            portfolioType: professional.portfolioType,
            key: professional.Key,
        });
    };

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor="#12A88F" barStyle="light-content" />

            {/* Header with location and notification */}
            <Header location={location} />

            <View style={styles.SectionHeadTitle}>
                <Text style={styles.SectionHeadTitleText}>
                    Search Results for "{keyword}"
                </Text>
            </View>

            <View style={styles.MainContent}>
                <ScrollView showsVerticalScrollIndicator={false}>
                    {loading ? (
                        <ActivityIndicator size="large" color="#0000ff" />
                    ) : searchResults.length > 0 ? (
                        searchResults.map((professional) => (
                            <View key={professional.id} style={styles.card}>
                                {professional.profileImage ? (
                                    <Image 
                                        source={{ uri: `https://arqonz.com${professional.profileImage}` }} 
                                        style={styles.profileImage} 
                                        resizeMode="cover" 
                                    />
                                ) : (
                                    <Image 
                                        source={require('../assets/default-profile.jpg')} 
                                        style={styles.profileImage} 
                                        resizeMode="cover" 
                                    />
                                )}
                                <Text style={styles.companyName}>{professional.companyName}</Text>
                                <Text style={styles.portfolioType}>{professional.portfolioType}</Text>
                                <Text style={styles.description}>{professional.description}</Text>
                                <Text style={styles.yearEstablished}>Established: {professional.yearEstablished}</Text>
                                <Text style={styles.projectsCount}>Projects: {professional.projectsCount}</Text>
                                <TouchableOpacity style={styles.viewButton} onPress={() => handleViewDetails(professional)}>
                                    <Text style={styles.viewButtonText}>View Details</Text>
                                </TouchableOpacity>
                            </View>
                        ))
                    ) : (
                        <View style={styles.noResultsContainer}>
                            <Text style={styles.noResultsText}>No results found for "{keyword}"</Text>
                        </View>
                    )}
                    
                    {searchResults.length > 0 && (
                        <View style={styles.pagination}>
                            <TouchableOpacity 
                                disabled={page === 1} 
                                onPress={() => setPage(page - 1)}
                                style={[styles.paginationButton, page === 1 && styles.disabledButton]}
                            >
                                <Text style={styles.paginationText}>Previous</Text>
                            </TouchableOpacity>
                            <Text style={styles.paginationText}>Page {page} of {totalPages}</Text>
                            <TouchableOpacity 
                                disabled={page >= totalPages} 
                                onPress={() => setPage(page + 1)}
                                style={[styles.paginationButton, page >= totalPages && styles.disabledButton]}
                            >
                                <Text style={styles.paginationText}>Next</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </ScrollView>
            </View>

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
    MainContent: {
        padding: 16,
        marginBottom: 298,
    },
    profileImage: {
        width: "100%", 
        height: 200,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
        marginBottom: 10,
    },
    SectionHeadTitle: {
        padding: 16,
    },
    SectionHeadTitleText: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    card: {
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 8,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    companyName: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    portfolioType: {
        fontSize: 14,
        color: '#12A88F',
        marginBottom: 8,
        fontWeight: '500',
    },
    description: {
        fontSize: 14,
        color: '#666',
        marginBottom: 8,
    },
    yearEstablished: {
        fontSize: 14,
        color: '#666',
        marginBottom: 8,
    },
    projectsCount: {
        fontSize: 14,
        color: '#666',
        marginBottom: 16,
    },
    viewButton: {
        backgroundColor: '#12A88F',
        padding: 10,
        borderRadius: 5,
        alignItems: 'center',
    },
    viewButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    pagination: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 16,
        marginBottom: 25,
    },
    paginationText: {
        fontSize: 16,
        color: '#12A88F',
    },
    paginationButton: {
        padding: 8,
    },
    disabledButton: {
        opacity: 0.5,
    },
    noResultsContainer: {
        padding: 30,
        alignItems: 'center',
        justifyContent: 'center',
    },
    noResultsText: {
        fontSize: 18,
        color: '#666',
        textAlign: 'center',
    },
});

export default SearchScreen;