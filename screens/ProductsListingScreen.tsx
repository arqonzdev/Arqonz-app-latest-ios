import React, { useState, useEffect, useRef } from 'react';
import {} from 'react-native-safe-area-context';
import { SafeAreaView } from "react-native-safe-area-context";
import { 
    View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, 
    StatusBar, TextInput, Image, FlatList
} from "react-native";
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../App'; 
import Header from '../components/Header';
import BottomNavigation from '../components/BottomNavigation';
import { useLocationContext } from '../contexts/LocationContext';
import { LinearGradient } from 'expo-linear-gradient';

import { useFonts } from 'expo-font';

// Define Product Type
type Product = {
    ID: string;
    Unique_ID: string;
    Product_Name: string;
    Product_Price: number;
    Product_Unit: string;
    Image_Path: string | null;
};

type Category = {
    name: string;
    subcategories: string[];
};

type ProductsListScreenNavigationProp = StackNavigationProp<RootStackParamList>;

const ProductsListScreen = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    
    // Filter states
    const [minPrice, setMinPrice] = useState(0);
    const [maxPrice, setMaxPrice] = useState(10000);
    const [sortOption, setSortOption] = useState('default');
    
    const { location } = useLocationContext();
    const navigation = useNavigation<ProductsListScreenNavigationProp>();

    let [fontsLoaded] = useFonts({
        'UrbanistReg': require('../assets/fonts/Urbanist-Regular.ttf'),
        'UrbanistBold': require('../assets/fonts/Urbanist-Bold.ttf')
    });

    // Fetch products with pagination
    const fetchProducts = async (currentPage: number, resetList: boolean = false) => {
        setLoading(resetList);
        setRefreshing(!resetList);

        try {
            const response = await axios.get('https://arqonz.com/api/mobile/products', {
                params: { 
                    page: currentPage, 
                    minPrice, 
                    maxPrice, 
                    sortOption 
                }
            });

            const newProducts = response.data.data;
            
            // Append or reset products based on pagination
            setProducts(prevProducts => 
                resetList ? newProducts : [...prevProducts, ...newProducts]
            );
            
            setTotalPages(response.data.pagination.totalPages);
            setPage(currentPage);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Apply filters function
    const applyFilters = () => {
        fetchProducts(1, true);
    };

    // Initial fetch
    useEffect(() => {
        fetchProducts(1, true);
        fetchCategories();
    }, []);

    // Fetch categories
    const fetchCategories = async () => {
        try {
            const response = await fetch('https://arqonz.com/static/files/CusProdCategories.json');
            const data: Record<string, any> = await response.json();
            setCategories(
                Object.entries(data).map(([name, subcategories]) => ({
                    name,
                    subcategories: Object.keys(subcategories || {})
                }))
            );
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    // Function to convert image path to full URL
    const getProductImageUrl = (imagePath: string | null): string | undefined => {
        if (!imagePath) return undefined;
        
        // Remove leading slashes and replace with correct URL structure
        const cleanedPath = imagePath.replace(/^\/+/, '');
        return `https://arqonz.com/static/images/Product_IMAGES/${cleanedPath}`;
    };

    // Render individual product item
    const renderProductItem = ({ item }: { item: Product }) => {
        const imageUrl = getProductImageUrl(item.Image_Path);
        
        return (
            <View style={styles.productCard}>
                {/* Product Image */}
                {imageUrl && (
                    <Image 
                        source={{ uri: imageUrl }} 
                        style={styles.productImage} 
                        resizeMode="cover"
                    />
                )}
                
                {/* Product Details */}
                <View style={styles.productDetails}>
                    <Text style={styles.productName}>{item.Product_Name}</Text>
                    <Text style={styles.productPrice}>
                        ₹{item.Product_Price} / {item.Product_Unit}
                    </Text>
                    
                    <TouchableOpacity 
                        style={styles.viewDetailButton}
                        onPress={() => navigation.navigate('ProductDetails', { uniqueId: item.Unique_ID })}
                    >
                        <Text style={styles.viewDetailButtonText}>View Detail</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    // Handle pagination load more
    const handleLoadMore = () => {
        if (page < totalPages && !loading) {
            fetchProducts(page + 1);
        }
    };

    // Render pagination footer
    const renderFooter = () => {
        if (!loading) return null;
        return (
            <View style={styles.loadingFooter}>
                <ActivityIndicator size="large" color="#10B981" />
            </View>
        );
    };

    // Handle pull to refresh
    const onRefresh = () => {
        fetchProducts(1, true);
    };

    if (!fontsLoaded) {
        return <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}><ActivityIndicator size="large" /></View>;
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
            <Header location={location} />
            
            {/* Products List with FlatList for better performance and pagination */}
            <FlatList
                data={products}
                renderItem={renderProductItem}
                keyExtractor={(item) => `${item.ID}_${item.Unique_ID}`}
                ListHeaderComponent={
                    <>
                        <Text style={styles.pageTitle}>Products</Text>
                        <Text style={styles.pageSubtitle}>Buy the materials to build your home</Text>
                        
                        {/* Filters Section */}
                        <View style={styles.filtersContainer}>
                            <View style={styles.filterRow}>
                                <Text style={styles.filterLabel}>Price Range:</Text>
                                <TextInput 
                                    style={styles.priceInput} 
                                    value={minPrice.toString()} 
                                    keyboardType="numeric" 
                                    onChangeText={(text) => setMinPrice(Number(text))}
                                />
                                <Text style={styles.filterLabel}> - </Text>
                                <TextInput 
                                    style={styles.priceInput} 
                                    value={maxPrice.toString()} 
                                    keyboardType="numeric" 
                                    onChangeText={(text) => setMaxPrice(Number(text))}
                                />
                                <TouchableOpacity 
                                    style={styles.filterButton}
                                    onPress={applyFilters}
                                >
                                    <LinearGradient
                                        colors={['#FFECE3', '#E4C7B8']}
                                        style={styles.filterButtonGradient}
                                        start={{x: 0, y: 0}}
                                        end={{x: 1, y: 0}}
                                    >
                                        <Text style={styles.filterButtonText}>Apply</Text>
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </>
                }
                ListFooterComponent={renderFooter}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.1}
                refreshing={refreshing}
                onRefresh={onRefresh}
                contentContainerStyle={styles.contentContainer}
            />
            
            <BottomNavigation />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    contentContainer: {
        padding: 20,
        paddingBottom: 100,
    },
    pageTitle: {
        fontSize: 24,
        color: '#333',
        marginBottom: 8,
        fontFamily: 'UrbanistBold',
    },
    pageSubtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 16,
        fontFamily: 'UrbanistReg',
    },
    filtersContainer: {
        marginBottom: 16,
    },
    filterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    filterLabel: {
        fontSize: 14,
        color: '#666',
        fontFamily: 'UrbanistReg',
    },
    priceInput: {
        borderWidth: 1,
        borderColor: '#E4C7B8',
        borderRadius: 10,
        padding: 10,
        width: 80,
        marginHorizontal: 8,
        backgroundColor: '#FFF',
        fontFamily: 'UrbanistReg',
    },
    productCard: {
        backgroundColor: '#FFF',
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 10,
        marginBottom: 16,
        shadowColor: '#E4C7B8',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.7,
        shadowRadius: 5.5,
        elevation: 2,
    },
    productImage: {
        width: 100,
        height: 100,
        borderRadius: 8,
        marginRight: 16,
    },
    productDetails: {
        flex: 1,
    },
    productName: {
        fontSize: 16,
        color: '#333',
        marginBottom: 8,
        fontFamily: 'UrbanistBold',
    },
    productPrice: {
        fontSize: 14,
        color: '#10B981',
        marginBottom: 12,
        fontFamily: 'UrbanistReg',
    },
    loadingFooter: {
        paddingVertical: 20,
        alignItems: 'center',
    },
    filterButton: {
        borderRadius: 5,
        marginLeft: 8,
        overflow: 'hidden',
    },
    filterButtonGradient: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    filterButtonText: {
        color: '#333',
        fontFamily: 'UrbanistBold',
    },
    viewDetailButton: {
        backgroundColor: '#003D40',
        borderRadius: 8,
        paddingVertical: 8,
        paddingHorizontal: 16,
        alignSelf: 'flex-start',
    },
    viewDetailButtonText: {
        color: '#FFF',
        fontSize: 14,
        fontFamily: 'UrbanistBold',
    },
});

export default ProductsListScreen;