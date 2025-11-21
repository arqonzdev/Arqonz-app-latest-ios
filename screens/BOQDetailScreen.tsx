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
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform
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

type Product = {
  id: string;
  name: string;
  quantity: string;
  unit: string;
  description: string;
  specification: string;
};

type Bid = {
  id: string;
  bidAmount: string;
  timeDuration: string;
  warrantyPeriod: string;
  paymentTerms: string;
};

type BOQDetails = {
  id: string;
  title: string;
  description: string;
  city: string;
  expireDate: string;
  professional: {
    id: string;
    name: string;
  };
  enabledProducts: Product[];
  disabledProducts: Product[];
};

type RootStackParamList = {
  ProfessionalDashboard: { user: any };
  BOQList: { user: any };
  BOQDetail: { boqId: string };
  PricingScreen: { user: any | null }; 
};

type Props = StackScreenProps<RootStackParamList, "BOQDetail">;

const BOQDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { boqId } = route.params;
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [boqDetails, setBOQDetails] = useState<BOQDetails | null>(null);
  const [credits, setCredits] = useState(0);
  const [bidModalVisible, setBidModalVisible] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null);
  const [bidAmount, setBidAmount] = useState("");
  const [timeDuration, setTimeDuration] = useState("");
  const [warrantyPeriod, setWarrantyPeriod] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("");
  const [existingBids, setExistingBids] = useState<Record<string, Bid>>({});

  useEffect(() => {
    const fetchData = async () => {
      if (user) {
        try {
          // Fetch BOQ details
          const boqResponse = await fetch(`${API_URL}/api/professional-boq-details/${boqId}/${user.customerID}`);
          const boqData = await boqResponse.json();
          if (boqData.success) {
            setBOQDetails(boqData.data);
            
            // Fetch existing bids for this BOQ
            const bidsResponse = await fetch(`${API_URL}/api/supplier-bids/${boqId}/${user.customerID}`);
            const bidsData = await bidsResponse.json();
            
            if (bidsData.success) {
              const bidsMap: Record<string, Bid> = {};
              bidsData.bids.forEach((bid: any) => {
                bidsMap[bid.productKey] = {
                  id: bid.id,
                  bidAmount: bid.bidAmount,
                  timeDuration: bid.timeDuration,
                  warrantyPeriod: bid.warrantyPeriod,
                  paymentTerms: bid.paymentTerms
                };
              });
              setExistingBids(bidsMap);
            }
          }

          // Fetch customer credits
          const creditsResponse = await fetch(`${API_URL}/api/customer-credits/${user.customerID}`);
          const creditsData = await creditsResponse.json();
          if (creditsData.success) {
            setCredits(creditsData.credits);
          }
        } catch (error) {
          console.error("Error fetching data:", error);
        }
      }
      setLoading(false);
    };
    fetchData();
  }, [boqId, user]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handlePlaceBid = (product: Product) => {
    if (credits > 0) {
      setCurrentProduct(product);
      
      // Check if bid exists for this product
      const existingBid = existingBids[product.id];
      if (existingBid) {
        // Pre-fill form with existing bid data
        setBidAmount(existingBid.bidAmount);
        setTimeDuration(existingBid.timeDuration);
        setWarrantyPeriod(existingBid.warrantyPeriod);
        setPaymentTerms(existingBid.paymentTerms);
      } else {
        // Reset form for new bid
        setBidAmount("");
        setTimeDuration("");
        setWarrantyPeriod("");
        setPaymentTerms("");
      }
      
      setBidModalVisible(true);
    } else {
      Alert.alert(
        "Insufficient Credits",
        "You don't have enough credits to place a bid. Please purchase credits to continue.",
        [
          {
            text: "Cancel",
            style: "cancel"
          },
          { 
            text: "Buy Credits", 
            onPress: () => navigation.navigate('PricingScreen', { user })
          }
        ]
      );
    }
  };

  const submitBid = async () => {
    if (!currentProduct || !bidAmount || !timeDuration || !warrantyPeriod || !paymentTerms) {
      Alert.alert("Error", "Please fill all the required fields");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/supplier-bid/${user?user.customerID:null}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerID: user?user.customerID:null,
          productKey: currentProduct.id,
          productName: currentProduct.name,
          productQuantity: currentProduct.quantity,
          productUnit: currentProduct.unit,
          bidAmount,
          timeDuration,
          warrantyPeriod,
          paymentTerms
        })
      });

      const data = await response.json();
      
      if (data.success) {
        Alert.alert("Success", data.message || "Your bid has been placed successfully!");
        setBidModalVisible(false);
        
        // Update existing bids
        setExistingBids(prev => ({
          ...prev,
          [currentProduct.id]: {
            id: data.bidId || currentProduct.id, // Use the returned bid ID or fallback to product ID
            bidAmount,
            timeDuration,
            warrantyPeriod,
            paymentTerms
          }
        }));
        
        // Refresh credits after successful bid
        const creditsResponse = await fetch(`${API_URL}/api/customer-credits/${user?user.customerID:null}`);
        const creditsData = await creditsResponse.json();
        if (creditsData.success) {
          setCredits(creditsData.credits);
        }
      } else {
        Alert.alert("Error", data.message || "Failed to place bid");
      }
    } catch (error) {
      console.error("Error placing bid:", error);
      Alert.alert("Error", "Failed to place bid. Please try again.");
    }
  };

  const calculateTimeLeft = (expireDate: string) => {
    if (!expireDate) return "No expiry date";
    
    const now = new Date();
    const expire = new Date(expireDate);
    const diff = expire.getTime() - now.getTime();
    
    if (diff <= 0) return "Expired";
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    let timeLeft = "";
    if (days > 0) timeLeft += `${days}Days `;
    timeLeft += `${hours}hrs ${minutes}mins ${seconds}secs`;
    
    return timeLeft;
  };

  if (loading || !user) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!boqDetails) {
    return (
      <View style={styles.loadingContainer}>
        <Text>BOQ not found</Text>
      </View>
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
        {/* Header */}
        <BackHeader title="BOQ Details" onBack={() => navigation.goBack()} />
        <DashboardHeader toggleSidebar={toggleSidebar} />
        
        {/* BOQ Header */}
        <View style={styles.boqHeader}>
          <Text style={styles.boqTitle}>{boqDetails.title}</Text>
          <Text style={styles.boqProfessional}>By: {boqDetails.professional.name}</Text>
          <View style={styles.boqMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="location-outline" size={16} color="#666" />
              <Text style={styles.metaText}>{boqDetails.city}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={16} color="#666" />
              <Text style={styles.metaText}>
                {calculateTimeLeft(boqDetails.expireDate)}
              </Text>
            </View>
          </View>
          {boqDetails.description && (
            <Text style={styles.boqDescription}>{boqDetails.description}</Text>
          )}
        </View>
        
        {/* Products List */}
        <ScrollView style={styles.scrollView}>
          {/* Enabled Products */}
          {boqDetails.enabledProducts.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Products</Text>
              {boqDetails.enabledProducts.map((product, index) => {
                const hasBid = existingBids[product.id];
                
                return (
                  <View key={`enabled-${index}`} style={styles.productCardEnabled}>
                    <View style={styles.productHeader}>
                      <Text style={styles.productName}>{product.name}</Text>
                      <Text style={styles.productQuantity}>
                        {product.quantity} {product.unit}
                      </Text>
                    </View>
                    {product.description && (
                      <Text style={styles.productDescription}>{product.description}</Text>
                    )}
                    {product.specification && (
                      <Text style={styles.productSpec}>{product.specification}</Text>
                    )}
                    <TouchableOpacity 
                      style={styles.bidButton}
                      onPress={() => handlePlaceBid(product)}
                    >
                      <Text style={styles.bidButtonText}>
                        {hasBid ? "Edit Bid" : "Place Bid"}
                      </Text>
                    </TouchableOpacity>
                    {hasBid && (
                      <Text style={styles.currentBidText}>
                        Your bid: ₹{hasBid.bidAmount}
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      </View>

      {/* Bid Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={bidModalVisible}
        onRequestClose={() => setBidModalVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {existingBids[currentProduct?.id || ''] ? "Edit Bid" : "Place Bid"} for {currentProduct?.name}
            </Text>
            
            <Text style={styles.inputLabel}>Bid Amount (₹)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="Enter bid amount"
              value={bidAmount}
              onChangeText={setBidAmount}
            />

            <Text style={styles.inputLabel}>Time Duration (days)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="Enter time duration"
              value={timeDuration}
              onChangeText={setTimeDuration}
            />

            <Text style={styles.inputLabel}>Warranty Period</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter warranty period"
              value={warrantyPeriod}
              onChangeText={setWarrantyPeriod}
            />

            <Text style={styles.inputLabel}>Payment Terms</Text>
            <TextInput
              style={[styles.input, { height: 80 }]}
              multiline
              placeholder="Enter payment terms"
              value={paymentTerms}
              onChangeText={setPaymentTerms}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setBidModalVisible(false)}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.submitButton]}
                onPress={submitBid}
              >
                <Text style={styles.buttonText}>
                  {existingBids[currentProduct?.id || ''] ? "Update Bid" : "Submit Bid"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      
      {/* Bottom navigation */}
      <BottomNavigation />
    </SafeAreaView>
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
  boqHeader: {
    padding: 20,
    backgroundColor: 'white',
    marginBottom: 10,
  },
  boqTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  boqProfessional: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15,
  },
  boqMeta: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  metaText: {
    marginLeft: 5,
    color: '#666',
  },
  boqDescription: {
    color: '#666',
    lineHeight: 20,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
    marginBottom: 65,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    paddingLeft: 10,
  },
  productCardEnabled: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  productCardDisabled: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 2,
  },
  productQuantity: {
    fontSize: 16,
    color: '#20B2AA',
    fontWeight: 'bold',
    textAlign: 'right',
    flex: 1,
  },
  productDescription: {
    color: '#666',
    marginBottom: 10,
    lineHeight: 20,
  },
  productSpec: {
    color: '#888',
    fontStyle: 'italic',
    marginBottom: 15,
    lineHeight: 20,
  },
  bidButton: {
    backgroundColor: '#20B2AA',
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  bidButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  currentBidText: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  disabledBidButton: {
    backgroundColor: '#e0e0e0',
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: 'center',
  },
  disabledBidButtonText: {
    color: '#999',
    fontWeight: 'bold',
  },
  disabledText: {
    color: '#999',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputLabel: {
    marginTop: 10,
    marginBottom: 5,
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    padding: 15,
    borderRadius: 5,
    width: '48%',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#e0e0e0',
  },
  submitButton: {
    backgroundColor: '#20B2AA',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default BOQDetailScreen;