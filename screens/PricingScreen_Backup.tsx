import React, { useState } from "react";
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
import BackHeader from '../components/BackHeader';


// Update RootStackParamList to include PricingScreen
type RootStackParamList = {
  ProfessionalDashboard: { user: any };
  Requirements: { user: any };
  Projects: { user: any };
  AddRequirements: { user: any };
  PricingScreen: { user: any };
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
  
  const pricingPlans: PricingPlan[] = [
    {
        type: "Standard",
        price: "₹500",
        features: [
          "6 credits",
          "Valid For 1 Month",
          "An invitation to monthly programmes organised by Professional organisations"
        ],
        backgroundColor: "#FFFFFF",
        textColor: "#333333",
        buttonColor: "#FFFFFF"
    },
    {
      type: "Silver",
      price: "₹1500",
      features: [
        "18 credits",
        "Valid For 3 Months",
        "An invitation to monthly programmes organised by Professional organisations"
      ],
      backgroundColor: "#FFFFFF",
      textColor: "#333333",
      buttonColor: "#FFFFFF"
    },
    {
      type: "Gold",
      price: "₹3000",
      isPopular: true,
      features: [
        "36 Credits",
        "Valid for 3 Months",
        "An invitation to monthly programmes organised by Professional organisations"
      ],
      backgroundColor: "#1A2341",
      textColor: "#FFFFFF",
      buttonColor: "#2DBFB0"
    },
    {
      type: "Platinum",
      price: "₹6000",
      features: [
        "72 Credits",
        "Valid for 1 year",
        "An invitation to monthly programmes organised by Professional organisations",
        "100 Promotional E-Mails (ABCDEF)",
        "100 WhatsApp promotional messages (ABCDEF)",
      ],
      backgroundColor: "#FFFFFF",
      textColor: "#333333",
      buttonColor: "#FFFFFF"
    }
  ];
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const handleBuyNow = (planType: string) => {
    // Handle buy now action
    console.log(`Buy ${planType} plan`);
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
          GST EXTRA AS APPLICABLE
        </Text>
        
        <TouchableOpacity 
          style={[
            styles.buyButton, 
            { backgroundColor: plan.buttonColor || "#FFFFFF", borderColor: plan.backgroundColor === "#1A2341" ? "#1A2341" : "#333333" }
          ]} 
          onPress={() => handleBuyNow(plan.type)}
        >
          <Text style={[styles.buyButtonText, { color: plan.backgroundColor === "#1A2341" ? "#FFFFFF" : "#333333" }]}>
            BUY NOW
          </Text>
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
});

export default PricingScreen;