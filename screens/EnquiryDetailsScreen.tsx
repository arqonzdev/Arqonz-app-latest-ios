import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView,
  StatusBar,
  TouchableOpacity,
  Alert
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";
import { StackScreenProps } from "@react-navigation/stack";
import { API_URL } from "../config";
import BackHeader from '../components/BackHeader';

type EnquiryDetails = {
  fullname: string;
  city: string;
  message: string;
  status: string; 
  phone?: string;
  email?: string;
};

type RootStackParamList = {
  Enquiries: { user: any };
  EnquiryDetails: { enquiryId: string };
};

type Props = StackScreenProps<RootStackParamList, "EnquiryDetails">;

const EnquiryDetailsScreen: React.FC<Props> = ({ route, navigation }) => {
  const { enquiryId } = route.params;
  const { user } = useAuth();
  const [enquiry, setEnquiry] = useState<EnquiryDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEnquiryDetails = async () => {
      if (user) {
        try {
          const response = await fetch(`${API_URL}/api/enquiry-details/${enquiryId}/${user.customerID}`);
          const data = await response.json();
          if (data.success) {
            setEnquiry(data.data);
          }
        } catch (error) {
          console.error("Error fetching enquiry details:", error);
        }
      }
      setLoading(false);
    };
    fetchEnquiryDetails();
  }, [user, enquiryId]);

  if (loading || !user) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!enquiry) {
    return (
      <View style={styles.loadingContainer}>
        <Text>No enquiry details found.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <BackHeader title="Enquiry Details" onBack={() => navigation.goBack()} />
      <ScrollView style={styles.scrollView}>
        <View style={styles.detailsContainer}>
          <Text style={styles.label}>Name:</Text>
          <Text style={styles.value}>{enquiry.fullname}</Text>

          <Text style={styles.label}>City:</Text>
          <Text style={styles.value}>{enquiry.city}</Text>

          <Text style={styles.label}>Message:</Text>
          <Text style={styles.value}>{enquiry.message}</Text>

          <Text style={styles.label}>Status:</Text>
          <Text style={styles.value}>{enquiry.status ==='false' ? "Locked" : "Unlocked" }</Text>

          {enquiry.status !== 'false' && (
            <>
              <Text style={styles.label}>Phone:</Text>
              <Text style={styles.value}>{enquiry.phone}</Text>

              <Text style={styles.label}>Email:</Text>
              <Text style={styles.value}>{enquiry.email}</Text>
            </>
          )}
          {enquiry.status === 'false' && (
            <>
              <Text style={styles.label}>Phone: </Text>
              <Text style={styles.value}>Locked</Text>

              <Text style={styles.label}>Email: </Text>
              <Text style={styles.value}>Locked</Text>
            </>
          )}

          {enquiry.status === 'false' && (
            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.button} onPress={() => Alert.alert("Buy Credits", "Redirect to buy credits screen")}>
                <Text style={styles.buttonText}>Buy Credits</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.button} onPress={() => Alert.alert("Unlock One Time", "Redirect to unlock one time screen")}>
                <Text style={styles.buttonText}>Unlock One Time</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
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
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
    marginVertical: 16,
  },
  detailsContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  value: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  button: {
    backgroundColor: '#20B2AA',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default EnquiryDetailsScreen;