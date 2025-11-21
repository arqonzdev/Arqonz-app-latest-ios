import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  StatusBar,
  Alert,
  Platform,
  ActivityIndicator
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";
import { StackScreenProps } from "@react-navigation/stack";
import { Ionicons } from '@expo/vector-icons';
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/dashboard-Page-header";
import BottomNavigation from "../components/BottomNavigation";
import BackHeader from '../components/BackHeader';
import IAPService from "../services/IAPService";
// import RazorpayCheckout from 'react-native-razorpay';

// Type for IAP Purchase (to avoid importing react-native-iap on Android)
type IAPPurchase = {
  productId: string;
  transactionId: string;
  transactionReceipt?: string;
};

// Update RootStackParamList to include PricingScreen
type RootStackParamList = {
  ProfessionalDashboard: { user: any };
  Requirements: { user: any };
  Projects: { user: any };
  AddRequirements: { user: any };
  PricingScreen: { user: any };
  PaymentWebView: {url?: string; html?: string; planType: string, includeAnnualFee?: string };
};

type Props = StackScreenProps<RootStackParamList, "PricingScreen">;

type PricingPlan = {
  type: string;
  price: string;
  isPopular?: boolean;
  features: string[];
  backgroundColor?: string;
  textColor?: string;
  buttonColor?: string;
};

const PricingScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAnnualFee, setShowAnnualFee] = useState(false);
  const [annualFeeExpiry, setAnnualFeeExpiry] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [isIndianCustomer, setIsIndianCustomer] = useState(true);
  const [currencySymbol, setCurrencySymbol] = useState('₹');
  const [taxLabel, setTaxLabel] = useState('GST');
  const [isProcessingIAP, setIsProcessingIAP] = useState(false);
  
  useEffect(() => {
    checkAnnualFeeStatus();
    checkCustomerLocation();
    
    // Initialize IAP for iOS
    if (Platform.OS === 'ios') {
      initializeIAP();
    }
    
    // Cleanup IAP on unmount
    return () => {
      if (Platform.OS === 'ios') {
        IAPService.cleanup().catch((error) => {
          console.error('Error during IAP cleanup:', error);
        });
      }
    };
  }, [user]);

  const initializeIAP = async () => {
    try {
      await IAPService.init();
      // Set up purchase listeners
      await IAPService.setupPurchaseListeners(
        handlePurchaseUpdate,
        handlePurchaseError
      );
    } catch (error) {
      console.error('IAP initialization error:', error);
    }
  };

  const handlePurchaseUpdate = async (purchase: IAPPurchase) => {
    try {
      setIsProcessingIAP(true);
      const plan = IAPService.getPlanFromProductId(purchase.productId);
      
      if (!plan) {
        Alert.alert('Error', 'Invalid product');
        return;
      }

      // Verify purchase with backend
      const verificationResult = await IAPService.verifyPurchase(
        purchase,
        showAnnualFee
      );

      if (verificationResult.success) {
        Alert.alert(
          'Success',
          `Subscription activated successfully! You now have ${verificationResult.credits || 'credits'} credits.`,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        Alert.alert('Error', verificationResult.error || 'Verification failed');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Purchase verification failed');
    } finally {
      setIsProcessingIAP(false);
    }
  };

  const handlePurchaseError = (error: any) => {
    setIsProcessingIAP(false);
    if (error.code !== 'E_USER_CANCELLED') {
      Alert.alert('Purchase Error', error.message || 'An error occurred during purchase');
    }
  };

  const checkCustomerLocation = () => {
    if (user && user.phoneCountry) {
      const phoneCountry = user.phoneCountry;
      // If phoneCountry is '91' or empty, consider as Indian customer
      const isIndian = !phoneCountry || phoneCountry === '91';
      setIsIndianCustomer(isIndian);
      setCurrencySymbol(isIndian ? '₹' : '$');
      setTaxLabel(isIndian ? 'GST' : 'VAT');
    }
  };

  const checkAnnualFeeStatus = async () => {
    try {
      // In a real app, you would fetch this from your backend API
      // For now, we'll simulate the logic based on the web version
      
      if (user && user.subscriptionStart) {
        const subscriptionStart = new Date(user.subscriptionStart);
        const now = new Date();
        const oneYearAfterSubscription = new Date(subscriptionStart);
        oneYearAfterSubscription.setFullYear(oneYearAfterSubscription.getFullYear() + 1);
        
        if (now >= oneYearAfterSubscription) {
          setShowAnnualFee(true);
        } else {
          setAnnualFeeExpiry(oneYearAfterSubscription);
        }
      } else {
        // First time user, show annual fee
        setShowAnnualFee(true);
      }
    } catch (error) {
      console.error('Error checking annual fee status:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const getPlanPrice = (baseInrPrice: number): string => {
    if (isIndianCustomer) {
      // For Indian customers, show INR price
      const totalPrice = baseInrPrice * 1.18; // Add 18% tax
      return `${currencySymbol}${Math.round(totalPrice).toLocaleString('en-IN')}`;
    } else {
      // For non-Indian customers, convert to USD (approximate conversion rate 83 INR = 1 USD)
      const usdPrice = (baseInrPrice / 83) * 1.18; // Convert to USD and add 18% tax
      return `${currencySymbol}${usdPrice.toFixed(2)}`;
    }
  };

  const pricingPlans: PricingPlan[] = [
    {
      type: "Silver",
      price: getPlanPrice(1500), // Base price 1500 INR
      features: [
        "18 credits",
        "Valid for 1 year",
        "An invitation to monthly programmes organised by Professional organisations"
      ],
      backgroundColor: "#FFFFFF",
      textColor: "#333333",
      buttonColor: "#FFFFFF"
    },
    {
      type: "Gold",
      price: getPlanPrice(3000), // Base price 3000 INR
      isPopular: true,
      features: [
        "36 Credits",
        "Valid for 1 year",
        "An invitation to monthly programmes organised by Professional organisations"
      ],
      backgroundColor: "#1A2341",
      textColor: "#FFFFFF",
      buttonColor: "#2DBFB0"
    },
    {
      type: "Platinum",
      price: getPlanPrice(6000), // Base price 6000 INR
      features: [
        "72 Credits",
        "Valid For 1 Year",
        "An invitation to monthly programmes organised by Professional organisations",
        "100 promotion emails (ABCDEF)",
        "100 WhatsApp promotional msg (ABCDEF)",
      ],
      backgroundColor: "#FFFFFF",
      textColor: "#333333",
      buttonColor: "#FFFFFF"
    }
  ];
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const handleBuyNow = async (planType: string) => {
    // Use Apple In-App Purchase for iOS, Razorpay for Android
    if (Platform.OS === 'ios') {
      await handleIAPPurchase(planType);
    } else {
      await handleRazorpayPurchase(planType);
    }
  };

  const handleIAPPurchase = async (planType: string) => {
    try {
      setIsProcessingIAP(true);
      
      // Get product ID for the plan
      const productId = IAPService.getProductIdFromPlan(planType);
      if (!productId) {
        Alert.alert('Error', 'Invalid plan selected');
        setIsProcessingIAP(false);
        return;
      }

      // Ensure IAP is initialized
      try {
        await IAPService.init();
        await IAPService.setupPurchaseListeners(
          handlePurchaseUpdate,
          handlePurchaseError
        );
      } catch (initError) {
        console.error('IAP initialization error:', initError);
      }

      // Purchase the subscription
      // The purchase will be handled by the listener (handlePurchaseUpdate)
      await IAPService.purchaseSubscription(productId);
      
    } catch (error: any) {
      setIsProcessingIAP(false);
      if (error.message !== 'Purchase cancelled by user') {
        Alert.alert('Error', error.message || 'Purchase failed. Please try again.');
      }
    }
  };

  const handleRazorpayPurchase = async (planType: string) => {
    try {
      const response = await fetch("https://arqonz.com/mobile-create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          plan: planType,
          includeAnnualFee: showAnnualFee.toString(),
          user: user?.email,
        }),
      });
  
      const data = await response.json();
  
      if (data.error) {
        Alert.alert("Error", data.error);
        return;
      }

      // Create HTML content for Razorpay checkout
      const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
</head>
<body>
    <div id="razorpay-container" style="display: none;">
        <h2>Processing Payment...</h2>
    </div>

    <script>
        // Get parameters from URL
        const urlParams = new URLSearchParams(window.location.search);
        const orderId = "${data.orderId}";
        const amount = "${data.amount}";
        const key = "${data.razorpayKey}";
        const name = "${data.name}";
        const description = "${data.description}";
        const email = "${user?.email || ''}";
        const contact = "9000090000";
        const customerName = "${user?.name || ''}";
        const currency = "${data.currency || 'INR'}";

        if (orderId && key) {
            const options = {
                "key": key,
                "amount": amount,
                "currency": currency,
                "name": name,
                "description": description,
                "order_id": orderId,
                "handler": function(response) {
                    // Send payment success data back to React Native
                    window.ReactNativeWebView.postMessage(JSON.stringify({
                        type: 'payment_success',
                        payment_id: response.razorpay_payment_id,
                        order_id: response.razorpay_order_id,
                        signature: response.razorpay_signature
                    }));
                },
                "prefill": {
                    "name": customerName,
                    "email": email,
                    "contact": contact
                },
                "theme": {
                    "color": "#3399cc"
                }
            };

            const rzp1 = new Razorpay(options);
            rzp1.open();
            
            document.getElementById('razorpay-container').style.display = 'block';
        } else {
            document.body.innerHTML = '<h2 style="color: red; text-align: center; margin-top: 50px;">Error: Missing payment parameters</h2>';
        }
    </script>
</body>
</html>
      `;
  
      // Navigate to WebView with Razorpay checkout HTML content
      navigation.navigate("PaymentWebView", {
        html: htmlContent,
        planType,
        includeAnnualFee: showAnnualFee.toString()
      });
    } catch (error) {
      Alert.alert("Error", "Failed to create the order. Please try again.");
    }
  };
  
  const renderPricingCard = (plan: PricingPlan, index: number) => {
    return (
      <View 
        key={index} 
        style={[
          styles.card, 
          { backgroundColor: plan.backgroundColor || "#FFFFFF" }
        ]}
      >
        {plan.isPopular && (
          <View style={styles.popularBadge}>
            <Text style={styles.popularText}>MOST POPULAR</Text>
          </View>
        )}
        
        <View style={styles.cardHeader}>
          <Text style={[styles.subscriptionText, { color: plan.textColor || "#4A89DC" }]}>
            ANNUAL SUBSCRIPTION-AUTO RENEWS
          </Text>
        </View>
        
        <View style={styles.planInfoContainer}>
          <Text style={[styles.planType, { color: plan.textColor || "#333333" }]}>
            {plan.type}
          </Text>
          <Text style={[styles.planPrice, { color: plan.textColor || "#333333" }]}>
            {plan.price}
          </Text>
        </View>
        
        <Text style={[styles.gstText, { color: plan.textColor ? "#2DBFB0" : "#2DBFB0" }]}>
          18% {taxLabel} included in price
        </Text>
        
        <TouchableOpacity 
          style={[
            styles.buyButton, 
            { backgroundColor: plan.buttonColor || "#FFFFFF", borderColor: plan.backgroundColor === "#1A2341" ? "#1A2341" : "#333333" },
            (isProcessingIAP && Platform.OS === 'ios') && styles.disabledButton
          ]} 
          onPress={() => handleBuyNow(plan.type)}
          disabled={isProcessingIAP && Platform.OS === 'ios'}
        >
          {isProcessingIAP && Platform.OS === 'ios' ? (
            <ActivityIndicator color={plan.backgroundColor === "#1A2341" ? "#FFFFFF" : "#333333"} />
          ) : (
            <Text style={[styles.buyButtonText, { color: plan.backgroundColor === "#1A2341" ? "#FFFFFF" : "#333333" }]}>
              BUY NOW
            </Text>
          )}
        </TouchableOpacity>
        
        <View style={styles.featuresContainer}>
          {plan.features.map((feature, fIndex) => (
            <View key={fIndex} style={styles.featureItem}>
              <Ionicons name="checkmark" size={20} color="#4CD964" style={styles.checkIcon} />
              <Text style={[styles.featureText, { color: plan.textColor || "#333333" }]}>
                {feature}
              </Text>
              <Ionicons name="information-circle-outline" size={20} color={plan.textColor === "#FFFFFF" ? "#FFFFFF" : "#999999"} style={styles.infoIcon} />
            </View>
          ))}
        </View>
      </View>
    );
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
        {/* Headers */}
        <BackHeader title="Buy Credits" onBack={() => navigation.goBack()} />
        <DashboardHeader toggleSidebar={toggleSidebar} />
        
        {/* Pricing Cards */}
        <ScrollView style={styles.scrollView}>
          {/* Pricing title */}
            <View style={styles.titleContainer}>
                <View>
                    <Text style={styles.pageTitle}>Choose Your Plan</Text>
                    <Text style={styles.pageSubtitle}>Select the plan that works best for you</Text>
                </View>
            </View>

            {/* Annual Fee Notice */}
            {showAnnualFee && (
              <View style={styles.annualFeeNotice}>
                <Text style={styles.annualFeeTitle}>Annual Subscription Fee</Text>
                <Text style={styles.annualFeeText}>
                  A one-time annual subscription fee of {currencySymbol}500 + 18% {taxLabel} ({currencySymbol}{isIndianCustomer ? '590' : '5.90'} total) will be added to your purchase.
                </Text>
                <Text style={styles.annualFeeSubtext}>
                  This fee is charged once per year and provides access to all platform features.
                </Text>
              </View>
            )}

            {annualFeeExpiry && (
              <View style={styles.annualFeeValidity}>
                <Text style={styles.annualFeeValidityTitle}>Your Annual Fee is Active</Text>
                <Text style={styles.annualFeeValidityText}>
                  Annual Fee Expires on - <Text style={styles.annualFeeExpiryDate}>
                    {annualFeeExpiry.toLocaleDateString('en-IN', { 
                      day: 'numeric', 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </Text>
                </Text>
              </View>
            )}

            {pricingPlans.map((plan, index) => renderPricingCard(plan, index))}
        </ScrollView>
      </View>
      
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
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  pageSubtitle: {
    fontSize: 16,
    color: '#666',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 30,
    marginBottom: 65,
  },
  card: {
    borderRadius: 12,
    marginBottom: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    position: 'relative',
    paddingTop: 40,
    marginTop:20,
  },
  popularBadge: {
    position: 'absolute',
    top: -15,
    alignSelf: 'center',
    backgroundColor: '#FFB74D',
    paddingVertical: 6,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  popularText: {
    color: '#333333',
    fontWeight: 'bold',
    fontSize: 14,
  },
  cardHeader: {
    marginBottom: 16,
  },
  subscriptionText: {
    color: '#4A89DC',
    fontSize: 14,
    fontWeight: '500',
  },
  subscriptionNumber: {
    color: '#4A89DC',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 2,
  },
  planInfoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  planType: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
  },
  planPrice: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
  },
  gstText: {
    fontSize: 14,
    color: '#2DBFB0',
    marginBottom: 16,
  },
  buyButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  buyButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  featuresContainer: {
    marginTop: 10,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  checkIcon: {
    marginRight: 8,
  },
  featureText: {
    flex: 1,
    fontSize: 15,
    color: '#333',
  },
  infoIcon: {
    marginLeft: 4,
  },
  annualFeeNotice: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    marginBottom: 20,
    borderRadius: 5,
    borderLeftWidth: 4,
    borderLeftColor: '#007bff',
  },
  annualFeeTitle: {
    marginTop: 0,
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  annualFeeText: {
    marginBottom: 5,
    fontSize: 14,
    color: '#333',
  },
  annualFeeSubtext: {
    fontSize: 12,
    color: '#6c757d',
  },
  annualFeeValidity: {
    backgroundColor: '#e6f4ea',
    padding: 15,
    marginBottom: 20,
    borderRadius: 5,
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
  },
  annualFeeValidityTitle: {
    marginTop: 0,
    color: '#155724',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  annualFeeValidityText: {
    marginBottom: 0,
    color: '#155724',
    fontSize: 14,
  },
  annualFeeExpiryDate: {
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.6,
  },
});

export default PricingScreen;