import React, { useRef, useEffect } from "react";
import { View, ActivityIndicator, Alert, BackHandler } from "react-native";
import { WebView } from "react-native-webview";
import { StackScreenProps } from "@react-navigation/stack";

type RootStackParamList = {
  PaymentWebView: { url?: string; html?: string; planType: string; includeAnnualFee?: string };
};

type Props = StackScreenProps<RootStackParamList, "PaymentWebView">;

const PaymentWebView: React.FC<Props> = ({ route, navigation }) => {
  const { url, html, planType, includeAnnualFee } = route.params;
  const webViewRef = useRef<WebView>(null);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      navigation.goBack();
      return true;
    });

    return () => backHandler.remove();
  }, []);

  const handleNavigationStateChange = (navState: any) => {
    console.log("Navigation state:", navState);

    // Handle URL-based payment success (old method)
    if (navState.url.includes("payment_id") && navState.url.includes("razorpay_signature")) {
      const urlParams = new URLSearchParams(navState.url.split('?')[1]);
      const payment_id = urlParams.get('payment_id');
      const order_id = urlParams.get('order_id');
      const razorpay_signature = urlParams.get('razorpay_signature');

      fetch(`https://arqonz.com/account/subscription/verify?payment_id=${payment_id}&order_id=${order_id}&razorpay_signature=${razorpay_signature}&plan=${planType}${includeAnnualFee ? `&includeAnnualFee=${includeAnnualFee}` : ''}`)
        .then(response => response.json())
        .then(data => {
          Alert.alert("Success", "Payment completed successfully!");
          navigation.goBack();
        })
        .catch(error => {
          console.error("Verification error:", error);
          Alert.alert("Error", "Payment verification failed. Please contact support.");
          navigation.goBack();
        });
    }

    if (navState.url.includes("cancel") || navState.url.includes("failure")) {
      Alert.alert("Payment Cancelled", "Your payment was cancelled or failed.");
      navigation.goBack();
    }
  };

  // Handle messages from WebView (for Razorpay payment success)
  const handleMessage = (event: any) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);
      
      if (message.type === 'payment_success') {
        // Call verification API
        fetch(`https://arqonz.com/account/subscription/verify?payment_id=${message.payment_id}&order_id=${message.order_id}&razorpay_signature=${message.signature}&plan=${planType}${includeAnnualFee ? `&includeAnnualFee=${includeAnnualFee}` : ''}`)
          .then(response => response.json())
          .then(data => {
            Alert.alert("Success", "Payment completed successfully!");
            navigation.goBack();
          })
          .catch(error => {
            console.error("Verification error:", error);
            Alert.alert("Error", "Payment verification failed. Please contact support.");
            navigation.goBack();
          });
      }
    } catch (error) {
      console.error("Error parsing message:", error);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <WebView
        ref={webViewRef}
        source={html ? { html: html } : { uri: url! }}
        onNavigationStateChange={handleNavigationStateChange}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        renderLoading={() => (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#0000ff" />
          </View>
        )}
        onError={(error) => {
          console.error("WebView error:", error);
          Alert.alert("Error", "Failed to load payment page. Please try again.");
        }}
        onMessage={handleMessage}
      />
    </View>
  );
};

export default PaymentWebView;