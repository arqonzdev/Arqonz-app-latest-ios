import React, { useState, useEffect } from "react";
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, StackScreenProps } from '@react-navigation/stack';
import OnboardingScreen from './screens/OnboardingScreen';
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import SignUpScreen from './screens/SignUpScreen';
import { useFonts, Poppins_400Regular, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { Text, View, ActivityIndicator } from 'react-native';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LocationProvider } from './contexts/LocationContext';
import ProfessionalDashboard from './screens/ProfessionalDashboard'; 
import SupplierDashboard from './screens/SupplierDashboard'; 
import HomeScreen from './screens/HomeScreen';
import ArchitectsScreen from './screens/ArchitectsScreen';
import BuildersScreen from "./screens/BuildersScreen";
import ContractorsScreen from "./screens/ContractorsScreen";
import ProfessionalDetails from "./screens/ProfessionalDetails";
import DesignersScreen from "./screens/DesignersScreen";
import EngineersScreen from "./screens/EngineersScreen";
import ManufacturersScreen from "./screens/ManufacturersScreen";
import ProjectDetailsScreen from './screens/ProjectDetailsScreen';
import ProjectsScreen from "./screens/ProjectsScreen";
import AddProductScreen from "./screens/AddProductScreen";
import ProductsScreen from "./screens/ProductsScreen";
import AddProjectScreen from "./screens/AddProjectScreen";
import RequirementsListScreen from './screens/RequirementsListScreen';
import AddRequirementsScreen from "./screens/AddRequirementsScreen";
import SearchScreen from "./screens/SearchScreen";
import PricingScreen from "./screens/PricingScreen";
import PaymentWebView from "./screens/PaymentWebView";
import EndorsementListScreen from "./screens/EndorsementListScreen";
import RequestEndorsementScreen from './screens/RequestEndorsementScreen';
import EnquiriesListScreen from "./screens/EnquiriesListScreen";
import EnquiryDetailsScreen from "./screens/EnquiryDetailsScreen";
import BOQListScreen from "./screens/BOQListScreen";
import BOQDetailScreen from './screens/BOQDetailScreen';
import ProductsListingScreen from "./screens/ProductsListingScreen";
import ProductDetailsScreen from './screens/ProductDetailsScreen';
import AQIQScreen from "./screens/AQIQ";
import AccountVerificationScreen from './screens/AccountVerificationScreen';
import ProfessionalSignUpScreen from "./screens/ProfessionalSignUpScreen";
import SupplierSignupScreen from "./screens/SupplierSignupScreen";
import TileCalculatorScreen from "./screens/TileCalculatorScreen";
import WallpaperCalculatorScreen from "./screens/WallpaperCalculatorScreen";
import PaintCalculatorScreen from "./screens/PaintCalculatorScreen";
import BrickCalculatorScreen from "./screens/BrickCalculatorScreen";
import WallPlasterCalculatorScreen from "./screens/WallPlasterCalculatorScreen";
import AreaConverterScreen from "./screens/AreaConverterScreen";
import ConcreteCalculatorScreen from "./screens/ConcreteCalculatorScreen";
import LengthConverterScreen from "./screens/LengthConverterScreen";
import NotificationsScreen from './screens/NotificationsScreen';
import ViewRequirementScreen from "./screens/ViewRequirementScreen";
import LoginWithPasswordScreen from "./screens/LoginWithPasswordScreen";
import AsyncStorage from '@react-native-async-storage/async-storage';

export type RootStackParamList = {
  Onboarding: undefined;
  Login: undefined;
  LoginWithPassword: undefined;
  SignUp: undefined;
  Home: undefined;
  Dashboard: { user: any };
  ProfessionalDashboard: { user: any };
  SupplierDashboard: { user: any };
  Architects: undefined;
  Builders: undefined;
  Contractors: undefined;
  Designers: undefined;
  Engineers: undefined;
  Manufacturers: undefined;
  ArchitectDetails: { architect: { id: string; companyName: string; description: string; yearEstablished: string; projectsCount: number } };
  BuilderDetails: { builder: { id: string; companyName: string; description: string; yearEstablished: string; projectsCount: number; profileImage: string | null } };
  ContractorDetails: { contractor: { id: string; companyName: string; description: string; yearEstablished: string; projectsCount: number; profileImage: string | null } };
  ProfessionalDetails: { id: string; portfolioType: string; key: string };
  ProjectDetails: { id: string; portfoliotype: string };
  Projects: { user: any };
  Products: { user: any };
  Requirements: { user: any };
  AddProject: { user: any };
  AddProduct: { user: any };
  AddRequirements: { user: any };
  Search: { keyword: string };
  PricingScreen: { user: any | null };
  PaymentWebView: { url?: string; html?: string; planType: string; includeAnnualFee?: string };
  Endorsements: { user: any };
  RequestEndorsement: { user: any };
  Enquiries: { user: any };
  EnquiryDetails: { enquiryId: string };
  BOQList: { user: any };
  BOQDetail: { boqId: string };
  ProductsListingScreen: undefined;
  ProductDetails: { uniqueId: string };
  AQIQ: { user: any, threadId?: string };
  AccountVerification: { userId: string; customerType: string };
  ProfessionalSignUpScreen: { user: any };
  SupplierSignupScreen: { user: any };
  TileCalculator: undefined;
  WallpaperCalculator: undefined;
  PaintCalculator: undefined;
  BrickCalculator: undefined;
  WallPlasterCalculator: undefined;
  AreaConverter: undefined;
  ConcreteCalculator: undefined;
  LengthConverter: undefined;
  Notifications: undefined;
  ViewRequirement: { requirementId: string };
};

const Stack = createStackNavigator<RootStackParamList>();

const MainApp: React.FC = () => {
  const { user } = useAuth();
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList>("LoginWithPassword");

  useEffect(() => {
    if (user) {
      const customerType = user.customerType || "Customer";
      switch (customerType) {
        case "Professional":
          setInitialRoute("ProfessionalDashboard");
          break;
        case "Supplier":
          setInitialRoute("SupplierDashboard");
          break;
        case "Customer":
          setInitialRoute("Home");
          break;
        default:
          setInitialRoute("Dashboard");
      }
    } else {
      setInitialRoute("LoginWithPassword");
    }
  }, [user]);

  return (
    <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
      <Stack.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ gestureEnabled: false }} 
      />
      <Stack.Screen 
        name="Login" 
        component={LoginScreen}
        options={{ gestureEnabled: false }} 
      />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen 
        name="Dashboard" 
        component={DashboardScreen}
        options={{ gestureEnabled: false }} 
      />
      <Stack.Screen 
        name="ProfessionalDashboard" 
        component={ProfessionalDashboard}
        options={{ gestureEnabled: false }}
        initialParams={{ user }}
      /> 
      <Stack.Screen 
        name="SupplierDashboard" 
        component={SupplierDashboard}
        options={{ gestureEnabled: false }}
        initialParams={{ user }}
      />
      <Stack.Screen name="Architects" component={ArchitectsScreen} />
      <Stack.Screen name="Builders" component={BuildersScreen} />
      <Stack.Screen name="Contractors" component={ContractorsScreen} />
      <Stack.Screen name="Designers" component={DesignersScreen} />
      <Stack.Screen name="Engineers" component={EngineersScreen} />
      <Stack.Screen name="Manufacturers" component={ManufacturersScreen} />
      <Stack.Screen name="ProfessionalDetails" component={ProfessionalDetails} />
      <Stack.Screen name="ProjectDetails" component={ProjectDetailsScreen} />
      <Stack.Screen name="Projects" component={ProjectsScreen} />
      <Stack.Screen name="AddProject" component={AddProjectScreen} />
      <Stack.Screen name="AddProduct" component={AddProductScreen} />
      <Stack.Screen name="Requirements" component={RequirementsListScreen} />
      <Stack.Screen name="AddRequirements" component={AddRequirementsScreen} />
      <Stack.Screen name="Search" component={SearchScreen} />
      <Stack.Screen name="PricingScreen" component={PricingScreen} />
      <Stack.Screen name="PaymentWebView" component={PaymentWebView} />
      <Stack.Screen name="Endorsements" component={EndorsementListScreen} />
      <Stack.Screen name="RequestEndorsement" component={RequestEndorsementScreen} />
      <Stack.Screen name="Enquiries" component={EnquiriesListScreen} />
      <Stack.Screen name="EnquiryDetails" component={EnquiryDetailsScreen} />
      <Stack.Screen name="Products" component={ProductsScreen} />
      <Stack.Screen name="BOQList" component={BOQListScreen} />
      <Stack.Screen name="BOQDetail" component={BOQDetailScreen} />
      <Stack.Screen name="ProductsListingScreen" component={ProductsListingScreen} />
      <Stack.Screen name="ProductDetails" component={ProductDetailsScreen} />
      <Stack.Screen name="AQIQ" component={AQIQScreen} />
      <Stack.Screen name="AccountVerification" component={AccountVerificationScreen} />
      <Stack.Screen name="ProfessionalSignUpScreen" component={ProfessionalSignUpScreen} />
      <Stack.Screen name="SupplierSignupScreen" component={SupplierSignupScreen} />
      <Stack.Screen name="TileCalculator" component={TileCalculatorScreen} />
      <Stack.Screen name="WallpaperCalculator" component={WallpaperCalculatorScreen} />
      <Stack.Screen name="PaintCalculator" component={PaintCalculatorScreen} />
      <Stack.Screen name="BrickCalculator" component={BrickCalculatorScreen} />
      <Stack.Screen name="WallPlasterCalculator" component={WallPlasterCalculatorScreen} />
      <Stack.Screen name="AreaConverter" component={AreaConverterScreen} />
      <Stack.Screen name="ConcreteCalculator" component={ConcreteCalculatorScreen} />
      <Stack.Screen name="LengthConverter" component={LengthConverterScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="ViewRequirement" component={ViewRequirementScreen} />
      <Stack.Screen name="LoginWithPassword" component={LoginWithPasswordScreen} />
    </Stack.Navigator>
  );
};

const AppContent = () => {
  const { user, setUser } = useAuth();
  const [error, setError] = React.useState<Error | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [showOnboarding, setShowOnboarding] = React.useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Check onboarding status
        const onboardingValue = await AsyncStorage.getItem('@viewedOnboarding');
        if (onboardingValue !== null) {
          setShowOnboarding(false);
        }

        // Check for stored user data
        const storedUser = await AsyncStorage.getItem('user');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } catch (err) {
        console.error('Error initializing app:', err);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();
  }, [setUser]);

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Something went wrong. Please restart the app.</Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5E6D3' }}>
        <ActivityIndicator size="large" color="#003D40" />
      </View>
    );
  }

  return showOnboarding ? (
    <OnboardingScreen onDone={async () => {
      await AsyncStorage.setItem('@viewedOnboarding', 'true');
      setShowOnboarding(false);
    }} />
  ) : (
    <MainApp />
  );
};

export default function App() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5E6D3' }}>
        <ActivityIndicator size="large" color="#003D40" />
      </View>
    );
  }

  return (
    <AuthProvider>
      <LocationProvider>
        <NavigationContainer>
          <StatusBar style="auto" />
          <AppContent />
        </NavigationContainer>
      </LocationProvider>
    </AuthProvider>
  );
}