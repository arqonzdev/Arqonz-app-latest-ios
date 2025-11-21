import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  StatusBar,
  Image,
  Alert,
  ActivityIndicator
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";
import { StackScreenProps } from "@react-navigation/stack";
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/dashboard-Page-header";
import BottomNavigation from "../components/BottomNavigation";
import { API_URL } from "../config";
import BackHeader from '../components/BackHeader';

// Define types
type RequirementProduct = {
  key: string;
  productName: string;
  brand: string;
  material: string;
  quantity: string;
  unit: string;
  imagePath: string;
  l1: string;
  l2: string;
  l3: string;
  l1Amt: string;
  l2Amt: string;
  l3Amt: string;
};

type Requirement = {
  key: string;
  title: string;
  location: string;
  creationDate: string;
  products: RequirementProduct[];
};

type RootStackParamList = {
  ProfessionalDashboard: { user: any };
  Requirements: { user: any };
  ViewRequirement: { requirementId: string };
};

type Props = StackScreenProps<RootStackParamList, "ViewRequirement">;

const ViewRequirementScreen: React.FC<Props> = ({ navigation, route }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [requirement, setRequirement] = useState<Requirement | null>(null);
  const { requirementId } = route.params;

  useEffect(() => {
    const fetchRequirementDetails = async () => {
      if (user && requirementId) {
        try {
          const response = await fetch(`${API_URL}/api/view-requirement/${requirementId}/${user.customerID}`);
          const data = await response.json();
          if (data.success) {
            setRequirement(data.data);
          } else {
            Alert.alert("Error", data.message || "Failed to load requirement details");
          }
        } catch (error) {
          console.error("Error fetching requirement details:", error);
          Alert.alert("Error", "Failed to connect to server");
        }
      }
      setLoading(false);
    };
    
    fetchRequirementDetails();
  }, [user, requirementId]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#20B2AA" />
        <Text style={styles.loadingText}>Loading requirement details...</Text>
      </View>
    );
  }

  if (!requirement) {
    return (
      <SafeAreaView style={styles.container}>
        <BackHeader title="Requirement Details" onBack={() => navigation.goBack()} />
        <View style={styles.noDataContainer}>
          <Text style={styles.noDataText}>Requirement not found or could not be loaded.</Text>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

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
        <BackHeader title="Requirement Details" onBack={() => navigation.goBack()} />
        <DashboardHeader toggleSidebar={toggleSidebar} />
        
        {/* Requirement title section */}
        <View style={styles.titleContainer}>
          <View>
            <Text style={styles.pageTitle}>{requirement.title}</Text>
            <Text style={styles.pageSubtitle}>Location: {requirement.location}</Text>
            <Text style={styles.pageSubtitle}>Created: {requirement.creationDate}</Text>
          </View>
          <View style={styles.statsContainer}>
            <Text style={styles.statsNumber}>
              {requirement.products.length < 10 ? `0${requirement.products.length}` : requirement.products.length}
            </Text>
            <Text style={styles.statsLabel}>
              {requirement.products.length === 1 ? "Product\nFound" : "Products\nFound"}
            </Text>
          </View>
        </View>
        
        {/* Header Row */}
        <View style={styles.headerRowContainer}>
          <View style={styles.sortRow}>
            <Text style={styles.sortByText}>SORT BY</Text>
            <Text style={styles.headerColumnText}>Specification</Text>
            <Text style={styles.headerColumnText}>UNIT</Text>
            <Text style={styles.headerColumnText}>Qty</Text>
          </View>
        </View>
        
        {/* Products List */}
        <ScrollView style={styles.scrollView}>
          {requirement.products.length > 0 ? (
            requirement.products.map((product, index) => (
              <View key={product.key} style={styles.productCardContainer}>
                {/* Product Card */}
                <View style={styles.productCard}>
                  {/* <View style={styles.productImageContainer}>
                    <Image 
                      source={product.imagePath ? { uri: product.imagePath } : require('../assets/placeholder-image.png')} 
                      style={styles.productImage}
                      resizeMode="cover"
                    />
                  </View> */}
                  <View style={styles.productDetailsContainer}>
                    <View style={styles.productHeaderRow}>
                      <View>
                        <Text style={styles.brandText}>{product.brand}</Text>
                        <Text style={styles.productNameText}>{product.productName}</Text>
                      </View>
                    </View>
                    <Text style={styles.materialText}>{product.material}</Text>
                    <Text style={styles.unitText}>{product.unit}</Text>
                    <Text style={styles.quantityText}>{product.quantity}</Text>
                    {/* <TouchableOpacity style={styles.customizeButton}>
                      <Text style={styles.customizeButtonText}>Customize</Text>
                    </TouchableOpacity> */}
                  </View>
                </View>
                
                {/* Supplier Bids Section - Only show if there are any bids */}
                {(product.l1 || product.l2 || product.l3 || product.l1Amt || product.l2Amt || product.l3Amt) && (
                  <View style={styles.bidsContainer}>
                    <View style={styles.bidsTable}>
                      <View style={styles.bidsTableHeader}>
                        <Text style={styles.bidsHeaderCell}>Product</Text>
                        <Text style={styles.bidsHeaderCell}>Specification</Text>
                        <Text style={styles.bidsHeaderCell}>Qty</Text>
                        <Text style={styles.bidsHeaderCell}>Unit</Text>
                        <Text style={[styles.bidsHeaderCell, styles.q1Cell]}>L1</Text>
                        <Text style={[styles.bidsHeaderCell, styles.q2Cell]}>L2</Text>
                        <Text style={[styles.bidsHeaderCell, styles.q3Cell]}>L3</Text>
                      </View>
                      <View style={styles.bidsTableRow}>
                        <Text style={styles.bidsCell}>{product.productName}</Text>
                        <Text style={styles.bidsCell}>{product.material}</Text>
                        <Text style={styles.bidsCell}>{product.quantity}</Text>
                        <Text style={styles.bidsCell}>{product.unit}</Text>
                        <TouchableOpacity 
                          style={[styles.bidsCell, styles.q1Cell, !product.l1Amt && styles.disabledBid]}
                          disabled={!product.l1Amt}
                          onPress={() => product.l1 && viewSupplierDetails(product.l1)}
                        >
                          <Text style={styles.bidAmountText}>
                            {product.l1Amt ? `₹ ${product.l1Amt}` : '-'}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={[styles.bidsCell, styles.q2Cell, !product.l2Amt && styles.disabledBid]}
                          disabled={!product.l2Amt}
                          onPress={() => product.l2 && viewSupplierDetails(product.l2)}
                        >
                          <Text style={styles.bidAmountText}>
                            {product.l2Amt ? `₹ ${product.l2Amt}` : '-'}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={[styles.bidsCell, styles.q3Cell, !product.l3Amt && styles.disabledBid]}
                          disabled={!product.l3Amt}
                          onPress={() => product.l3 && viewSupplierDetails(product.l3)}
                        >
                          <Text style={styles.bidAmountText}>
                            {product.l3Amt ? `₹ ${product.l3Amt}` : '-'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            ))
          ) : (
            <View style={styles.noDataContainer}>
              <Text style={styles.noDataText}>No products found for this requirement.</Text>
            </View>
          )}
        </ScrollView>
      </View>
      
      {/* Bottom navigation */}
      <BottomNavigation />
    </SafeAreaView>
  );
};

const viewSupplierDetails = (supplierBidId: string) => {
  // In a real implementation, this would show a modal or navigate to supplier details
  Alert.alert(
    "Supplier Information",
    "This feature will allow viewing supplier contact details. You may need to spend credits to unlock contact information.",
    [
      { text: "OK" }
    ]
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingTop: StatusBar.currentHeight || 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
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
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  statsContainer: {
    alignItems: 'center',
  },
  statsNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statsLabel: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  headerRowContainer: {
    paddingHorizontal: 16,
    marginTop: 15,
  },
  sortRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    justifyContent: "space-between",
  },
  sortByText: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#333',
    marginRight: 15,
    width: 70,
  },
  headerColumnText: {
    fontSize: 14,
    color: '#666',
    marginRight: 10,
    width: 85,
    textAlign: "center",
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 65,
  },
  productCardContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  productCard: {
    flexDirection: 'row',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  productImageContainer: {
    width: 100,
    height: 100,
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 15,
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  productDetailsContainer: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-between',
  },
  productHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  brandText: {
    fontSize: 14,
    color: '#20B2AA',
    marginBottom: 2,
  },
  productNameText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  materialText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  unitText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  quantityText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  customizeButton: {
    backgroundColor: '#4682B4',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  customizeButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  bidsContainer: {
    padding: 15,
  },
  bidsTable: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 6,
  },
  bidsTableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  bidsHeaderCell: {
    flex: 1,
    fontWeight: 'bold',
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
  },
  bidsTableRow: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#FFFFFF',
  },
  bidsCell: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
  },
  q1Cell: {
    backgroundColor: '#FFB764',
  },
  q2Cell: {
    backgroundColor: '#00A79D',
  },
  q3Cell: {
    backgroundColor: '#00A79D',
  },
  bidAmountText: {
    fontWeight: 'bold',
    color: '#FFF',
  },
  disabledBid: {
    opacity: 0.5,
  },
  noDataContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noDataText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#20B2AA',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ViewRequirementScreen;