import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  StatusBar,
  Image
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";
import { StackScreenProps } from "@react-navigation/stack";
import { Ionicons } from '@expo/vector-icons';
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/dashboard-Page-header";
import BottomNavigation from "../components/BottomNavigation";
import { API_URL } from "../config";
import BackHeader from '../components/BackHeader';

// Define the type for a product
type Product = {
  id: string;
  name: string;
  price: string;
  creationDate: string;
  image?: string;
};

type RootStackParamList = {
  ProfessionalDashboard: { user: any };
  Products: { user: any };
  AddProduct?: { user: any }; // Add this route for navigation
};

type Props = StackScreenProps<RootStackParamList, "Products">;

const ProductsScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]); 
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchProducts = async () => {
      if (user) {
        try {
          const response = await fetch(`${API_URL}/api/professional-products/${user.customerID}/${page}`);
          const data = await response.json();
          if (data.success) {
            setProducts(data.data); 
          }
        } catch (error) {
          console.error("Error fetching products:", error);
        }
      }
      setLoading(false);
    };
    fetchProducts();
  }, [user, page]);

  if (loading || !user) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleAddProduct = () => {
    // Navigate to AddProduct screen
    navigation.navigate('AddProduct', { user });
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
        {/* Header */}
        <BackHeader title="Products" onBack={() => navigation.goBack()} />
        <DashboardHeader toggleSidebar={toggleSidebar} />
        
        {/* Product title and Add Product button */}
        <View style={styles.titleContainer}>
          <Text style={styles.pageTitle}>Products</Text>
          <TouchableOpacity style={styles.addButton} onPress={handleAddProduct}>
            <Text style={styles.addButtonText}>Add Product</Text>
          </TouchableOpacity>
        </View>
        
        {/* Products List */}
        <ScrollView style={styles.scrollView}>
          <View style={styles.productsContainer}>
            {products.map((product, index) => (
              <View key={index} style={styles.productCard}>
                {/* Product Image - Use a default placeholder if no image is available */}
                <Image 
                  source={{ 
                    uri: `${API_URL}${product.image}` || 'https://placehold.co/400x300?text=No+Image' 
                  }} 
                  style={styles.productImage} 
                  resizeMode="cover"
                />
                
                {/* Product Details */}
                <View style={styles.productDetails}>
                  <Text style={styles.productTitle}>{product.name}</Text>
                  
                  <View style={styles.detailContainer}>
                    <Ionicons name="pricetag-outline" size={18} color="#333" />
                    <Text style={styles.detailText}>{product.price}</Text>
                  </View>
                  
                  <View style={styles.detailContainer}>
                    <Ionicons name="calendar-outline" size={18} color="#333" />
                    <Text style={styles.detailText}>{product.creationDate}</Text>
                  </View>
                  
                  {/* Edit Product Button */}
                  <TouchableOpacity 
                    style={styles.editButton}
                    onPress={() => {
                      console.log(`Edit product ${product.id}`);
                      // Add navigation to edit screen if needed
                    }}
                  >
                    <Text style={styles.editButtonText}>Edit Product</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
      
      {/* Bottom navigation */}
      <BottomNavigation />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  // Mostly similar to ProjectsScreen styles, with slight modifications
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingTop: StatusBar.currentHeight || 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#20B2AA',
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
    marginBottom: 65,
  },
  productsContainer: {
    marginBottom: 20,
  },
  productCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    flexDirection: 'row',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  productImage: {
    width: 120,
    height: 120,
    borderRadius: 12,
  },
  productDetails: {
    flex: 1,
    padding: 12,
  },
  productTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  detailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    fontSize: 14,
    color: '#555',
    marginLeft: 4,
  },
  editButton: {
    backgroundColor: '#20B2AA',
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default ProductsScreen;