import React, { useState, useEffect } from 'react';
import {} from 'react-native-safe-area-context';
import { SafeAreaView } from "react-native-safe-area-context";
import { 
    View, Text, StyleSheet, ScrollView, Image, 
    Dimensions, TouchableOpacity, ActivityIndicator, StatusBar
} from "react-native";
import axios from 'axios';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../App';
import Header from '../components/Header';
import BottomNavigation from '../components/BottomNavigation';
import { useLocationContext } from '../contexts/LocationContext';
import { LinearGradient } from 'expo-linear-gradient';

import { useFonts } from 'expo-font';

// Define Product Details Type
type ProductDetails = {
    ID: string;
    Unique_ID: string;
    Product_Name: string;
    Product_Brand: string;
    Product_Type: string;
    Product_Description: string;
    Product_Category: string;
    Product_Sub_SubCategory: string;
    Specification_1: { [key: string]: string };
    PriceData: {
        Product_Price: number;
        Product_Unit: string;
    };
    ImageDatas: { product_image_Path: string }[];
};

type ProductDetailsScreenRouteProp = RouteProp<RootStackParamList, 'ProductDetails'>;

type ProductDetailsScreenProps = {
    route: ProductDetailsScreenRouteProp;
};

const ProductDetailsScreen: React.FC<ProductDetailsScreenProps> = ({ route }) => {
    const [productDetails, setProductDetails] = useState<ProductDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [activeSection, setActiveSection] = useState<'description' | 'specifications'>('description');
    const { location } = useLocationContext();
    const { uniqueId } = route.params;

    let [fontsLoaded] = useFonts({
        'UrbanistReg': require('../assets/fonts/Urbanist-Regular.ttf'),
        'UrbanistBold': require('../assets/fonts/Urbanist-Bold.ttf')
    });

    // Fetch product details
    const fetchProductDetails = async () => {
        try {
            const response = await axios.get(`https://arqonz.com/api/mobile/product-details/${uniqueId}`);
            
            // Parse specifications if it's a string
            const productData = response.data.data;
            if (typeof productData.Specification_1 === 'string') {
                productData.Specification_1 = JSON.parse(productData.Specification_1);
            }

            setProductDetails(productData);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching product details:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProductDetails();
    }, [uniqueId]);

    // Image slider functions
    const goToPreviousImage = () => {
        if (!productDetails || !productDetails.ImageDatas) return;
        setCurrentImageIndex((prevIndex) => 
            prevIndex === 0 ? productDetails.ImageDatas.length - 1 : prevIndex - 1
        );
    };

    const goToNextImage = () => {
        if (!productDetails || !productDetails.ImageDatas) return;
        setCurrentImageIndex((prevIndex) => 
            prevIndex === productDetails.ImageDatas.length - 1 ? 0 : prevIndex + 1
        );
    };

    // Image URL conversion
    const getProductImageUrl = (imagePath: string | null): string | undefined => {
        if (!imagePath) return undefined;
        
        // Remove leading slashes and replace with correct URL structure
        const cleanedPath = imagePath.replace(/^\/+/, '');
        return `https://arqonz.com/static/images/Product_IMAGES/${cleanedPath}`;
    };

    if (!fontsLoaded) {
        return <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}><ActivityIndicator size="large" /></View>;
    }

    // Render loading state
    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#10B981" />
            </View>
        );
    }

    // Render error state
    if (!productDetails) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Unable to fetch product details</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
            <Header location={location} />
            
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                {/* Image Slider */}
                <View style={styles.imageSliderContainer}>
                    {productDetails.ImageDatas && productDetails.ImageDatas.length > 0 ? (
                        <>
                            <Image 
                                source={{ 
                                    uri: getProductImageUrl(
                                        productDetails.ImageDatas[currentImageIndex].product_image_Path
                                    ) 
                                }}
                                style={styles.productImage}
                                resizeMode="cover"
                            />
                            {productDetails.ImageDatas.length > 1 && (
                                <View style={styles.imageNavigation}>
                                    <TouchableOpacity onPress={goToPreviousImage} style={styles.navButton}>
                                        <Text style={styles.navButtonText}>{'<'}</Text>
                                    </TouchableOpacity>
                                    <Text style={styles.imageCounter}>
                                        {currentImageIndex + 1} / {productDetails.ImageDatas.length}
                                    </Text>
                                    <TouchableOpacity onPress={goToNextImage} style={styles.navButton}>
                                        <Text style={styles.navButtonText}>{'>'}</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </>
                    ) : (
                        <View style={styles.noImageContainer}>
                            <Text style={styles.noImageText}>No Image Available</Text>
                        </View>
                    )}
                </View>

                {/* Product Details */}
                <View style={styles.productDetailsContainer}>
                    <Text style={styles.productName}>{productDetails.Product_Name}</Text>
                    
                    <View style={styles.priceContainer}>
                        <Text style={styles.priceText}>
                            ₹{productDetails.PriceData.Product_Price} / {productDetails.PriceData.Product_Unit}
                        </Text>
                    </View>

                    {/* Action Button */}
                    <TouchableOpacity style={styles.actionButton}>
                        <Text style={styles.actionButtonText}>Contact Supplier</Text>
                    </TouchableOpacity>

                    <View style={styles.specHeaderContainer}>
                        <TouchableOpacity 
                            style={[
                                styles.specHeaderButton, 
                                activeSection === 'description' && styles.activeSpecHeader
                            ]}
                            onPress={() => setActiveSection('description')}
                        >
                            <Text style={styles.specHeaderText}>Description</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={[
                                styles.specHeaderButton, 
                                activeSection === 'specifications' && styles.activeSpecHeader
                            ]}
                            onPress={() => setActiveSection('specifications')}
                        >
                            <Text style={styles.specHeaderText}>Specifications</Text>
                        </TouchableOpacity>
                    </View>

                    {activeSection === 'description' ? (
                        <Text style={styles.descriptionText}>
                            {productDetails.Product_Description}
                        </Text>
                    ) : (
                        <View style={styles.specificationsContainer}>
                            {Object.entries(productDetails.Specification_1 || {}).map(([key, value]) => (
                                <View key={key} style={styles.specificationRow}>
                                    <Text style={styles.specificationLabel}>{key}</Text>
                                    <Text style={styles.specificationValue}>{value}</Text>
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Additional Product Info */}
                    <View style={styles.additionalInfoContainer}>
                        <Text style={styles.additionalInfoTitle}>Product Details</Text>
                        <View style={styles.additionalInfoRow}>
                            <Text style={styles.additionalInfoLabel}>Brand</Text>
                            <Text style={styles.additionalInfoValue}>{productDetails.Product_Brand}</Text>
                        </View>
                        <View style={styles.additionalInfoRow}>
                            <Text style={styles.additionalInfoLabel}>Category</Text>
                            <Text style={styles.additionalInfoValue}>
                                {productDetails.Product_Category} / {productDetails.Product_Sub_SubCategory}
                            </Text>
                        </View>
                        <View style={styles.additionalInfoRow}>
                            <Text style={styles.additionalInfoLabel}>Type</Text>
                            <Text style={styles.additionalInfoValue}>{productDetails.Product_Type}</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>

            <BottomNavigation />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollContainer: {
        paddingBottom: 100,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
    },
    errorText: {
        fontSize: 16,
        color: '#666',
        fontFamily: 'UrbanistReg',
    },
    imageSliderContainer: {
        width: '100%',
        height: Dimensions.get('window').width * 0.8,
    },
    productImage: {
        width: '100%',
        height: '100%',
    },
    imageNavigation: {
        position: 'absolute',
        bottom: 10,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    navButton: {
        padding: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 20,
        marginHorizontal: 10,
    },
    navButtonText: {
        color: 'white',
        fontSize: 18,
        fontFamily: 'UrbanistBold',
    },
    imageCounter: {
        color: 'white',
        backgroundColor: 'rgba(0,0,0,0.5)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
        fontFamily: 'UrbanistReg',
    },
    noImageContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
    },
    noImageText: {
        fontSize: 16,
        color: '#666',
        fontFamily: 'UrbanistReg',
    },
    productDetailsContainer: {
        padding: 20,
        backgroundColor: '#FFFFFF',
    },
    productName: {
        fontSize: 22,
        color: '#333',
        marginBottom: 10,
        fontFamily: 'UrbanistBold',
    },
    priceContainer: {
        marginBottom: 16,
    },
    priceText: {
        fontSize: 18,
        color: '#10B981',
        fontFamily: 'UrbanistBold',
    },
    actionButton: {
        backgroundColor: '#003D40',
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        marginVertical: 16,
    },
    actionButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'UrbanistBold',
    },
    specHeaderContainer: {
        flexDirection: 'row',
        marginBottom: 16,
        backgroundColor: '#FFF7ED',
        borderRadius: 8,
        overflow: 'hidden',
    },
    specHeaderButton: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
    },
    activeSpecHeader: {
        backgroundColor: '#FFEDD5',
    },
    specHeaderText: {
        fontSize: 16,
        fontFamily: 'UrbanistBold',
        color: '#333',
    },
    descriptionText: {
        fontSize: 14,
        color: '#666',
        lineHeight: 22,
        fontFamily: 'UrbanistReg',
    },
    specificationsContainer: {
        backgroundColor: '#FFF',
        borderRadius: 10,
        padding: 16,
        shadowColor: '#E4C7B8',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.7,
        shadowRadius: 5.5,
        elevation: 2,
    },
    specificationRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F3F3',
    },
    specificationLabel: {
        flex: 1,
        fontFamily: 'UrbanistBold',
        color: '#333',
    },
    specificationValue: {
        flex: 1,
        textAlign: 'right',
        fontFamily: 'UrbanistReg',
        color: '#666',
    },
    additionalInfoContainer: {
        marginTop: 16,
        padding: 16,
        backgroundColor: '#FFF',
        borderRadius: 10,
        shadowColor: '#E4C7B8',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.7,
        shadowRadius: 5.5,
        elevation: 2,
    },
    additionalInfoTitle: {
        fontSize: 16,
        fontFamily: 'UrbanistBold',
        color: '#333',
        marginBottom: 12,
    },
    additionalInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F3F3',
    },
    additionalInfoLabel: {
        fontFamily: 'UrbanistBold',
        color: '#333',
    },
    additionalInfoValue: {
        fontFamily: 'UrbanistReg',
        color: '#666',
    },
});

export default ProductDetailsScreen;