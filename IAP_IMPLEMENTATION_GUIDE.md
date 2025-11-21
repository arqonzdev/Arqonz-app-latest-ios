# Complete Guide: Implementing Apple In-App Purchase for iOS

## Overview

This guide will help you implement Apple In-App Purchase (IAP) for iOS while keeping Razorpay for Android/Web. The solution uses a hybrid approach where:
- **iOS**: Uses Apple In-App Purchase (required by App Store)
- **Android/Web**: Continues using Razorpay (as it currently works)

---

## Part 1: Understanding Apple In-App Purchase

### Key Concepts:

1. **Products**: Digital goods you sell (your subscription plans)
2. **StoreKit**: Apple's framework for handling purchases
3. **Receipt Verification**: Must verify with Apple's servers (or your backend)
4. **Subscription Types**: 
   - Auto-renewable subscriptions (recommended for your use case)
   - Non-renewing subscriptions
   - Consumables
   - Non-consumables

### For Your App:
- **Type**: Auto-renewable subscriptions (since you have annual plans)
- **Products Needed**: 
  - Standard Plan
  - Silver Plan
  - Gold Plan
  - Platinum Plan
  - Annual Fee (as separate product or included)

---

## Part 2: Setting Up In-App Purchases in App Store Connect

### Step 1: Create Subscription Group
1. Go to App Store Connect → Your App → **Features** → **In-App Purchases**
2. Click **"+"** → **"Auto-Renewable Subscription"**
3. Create a **Subscription Group** named: "Arqonz Subscriptions"

### Step 2: Create Subscription Products

Create 4 subscription products (one for each plan):

#### Product 1: Standard Plan
- **Product ID**: `com.arqonz.arqonzapp.standard`
- **Reference Name**: Standard Plan
- **Subscription Duration**: 1 Year
- **Price**: Set based on your pricing (₹590 = $7.99 or equivalent)
- **Display Name**: Standard Plan
- **Description**: Annual subscription to Standard Plan with 6 credits

#### Product 2: Silver Plan
- **Product ID**: `com.arqonz.arqonzapp.silver`
- **Reference Name**: Silver Plan
- **Subscription Duration**: 1 Year
- **Price**: Set based on your pricing
- **Display Name**: Silver Plan
- **Description**: Annual subscription to Silver Plan with 18 credits

#### Product 3: Gold Plan
- **Product ID**: `com.arqonz.arqonzapp.gold`
- **Reference Name**: Gold Plan
- **Subscription Duration**: 1 Year
- **Price**: Set based on your pricing
- **Display Name**: Gold Plan
- **Description**: Annual subscription to Gold Plan with 36 credits

#### Product 4: Platinum Plan
- **Product ID**: `com.arqonz.arqonzapp.platinum`
- **Reference Name**: Platinum Plan
- **Subscription Duration**: 1 Year
- **Price**: Set based on your pricing
- **Display Name**: Platinum Plan
- **Description**: Annual subscription to Platinum Plan with 72 credits

### Step 3: Handle Annual Fee

**Option A**: Include annual fee in each product price (Recommended)
- Add ₹590 to each plan's price
- Simpler implementation

**Option B**: Create separate annual fee product
- More complex but allows flexibility

**Recommendation**: Use Option A - include annual fee in base price

### Step 4: Submit for Review
- Each product needs to be submitted for review
- Can submit all at once
- Review usually takes 24-48 hours

---

## Part 3: Backend Implementation (Pimcore)

### New Endpoint: iOS IAP Verification

Create a new route in your Pimcore controller:

```php
/**
 * @Route("/ios-verify-purchase", name="ios_verify_purchase", methods={"POST"})
 */
public function iOSVerifyPurchase(Request $request, Security $security)
{
    $user = $security->getUser();
    if (!$user || !$this->isGranted('ROLE_USER')) {
        return $this->json(['error' => 'User not authenticated'], 401);
    }

    $requestData = json_decode($request->getContent(), true);
    $receiptData = $requestData['receiptData'] ?? null;
    $productId = $requestData['productId'] ?? null;
    $transactionId = $requestData['transactionId'] ?? null;
    $includeAnnualFee = $requestData['includeAnnualFee'] ?? false;

    if (!$receiptData || !$productId) {
        return $this->json(['error' => 'Missing required parameters'], 400);
    }

    // Verify receipt with Apple
    $verificationResult = $this->verifyReceiptWithApple($receiptData, $productId);
    
    if (!$verificationResult['success']) {
        return $this->json(['error' => 'Receipt verification failed'], 400);
    }

    // Map product ID to plan
    $planMapping = [
        'com.arqonz.arqonzapp.standard' => 'Standard',
        'com.arqonz.arqonzapp.silver' => 'Silver',
        'com.arqonz.arqonzapp.gold' => 'Gold',
        'com.arqonz.arqonzapp.platinum' => 'Platinum',
    ];

    $plan = $planMapping[$productId] ?? null;
    if (!$plan) {
        return $this->json(['error' => 'Invalid product ID'], 400);
    }

    // Check if this transaction was already processed
    $existingOrder = $this->checkExistingTransaction($transactionId);
    if ($existingOrder) {
        return $this->json([
            'success' => true,
            'message' => 'Transaction already processed',
            'plan' => $plan
        ]);
    }

    // Process the subscription (same logic as Razorpay verification)
    $customer = $user;
    $customertype = $customer->getcustomertype();
    $ProProfiles = $customer->getPortfolio();
    $ProProfile = $ProProfiles[0];

    $timeZone = new \DateTimeZone('Asia/Kolkata');
    $currentDate = new \DateTime('now', $timeZone);
    $currentCarbonDate = Carbon::instance($currentDate);

    $PaymentOrder = new PaymentOrder();
    $PaymentOrder->setParent(Service::createFolderByPath('/PaymentOrders'));
    $PaymentOrder->setKey(uniqid());
    $PaymentOrder->setProProfile($ProProfile);
    $PaymentOrder->setTransactionId($transactionId); // Store Apple transaction ID
    $PaymentOrder->setPaymentMethod('Apple IAP'); // Mark as Apple payment

    $currentCreditsPoints = $customer->getCreditPoints();

    // Add credits based on plan (same as Razorpay)
    if ($plan === 'Standard') {
        $customer->setCreditPoints($currentCreditsPoints + 6);
        $customer->setSubscriptionPlan('Standard');
        $PaymentOrder->setSubscriptionPlan('Standard');
    } elseif ($plan === 'Silver') {
        $customer->setCreditPoints($currentCreditsPoints + 18);
        $customer->setSubscriptionPlan('Silver');
        $PaymentOrder->setSubscriptionPlan('Silver');
    } elseif ($plan === 'Gold') {
        $customer->setCreditPoints($currentCreditsPoints + 36);
        $customer->setSubscriptionPlan('Gold');
        $PaymentOrder->setSubscriptionPlan('Gold');
    } elseif ($plan === 'Platinum') {
        $customer->setCreditPoints($currentCreditsPoints + 72);
        $customer->setSubscriptionPlan('Platinum');
        $PaymentOrder->setSubscriptionPlan('Platinum');
    }

    $customer->setSubscriptionStart($currentCarbonDate);

    if ($includeAnnualFee) {
        $PaymentOrder->setHasAnnualFee("true");
    }

    $PaymentOrder->setOrderDate($currentCarbonDate);
    $PaymentOrder->setPublished(true);
    $PaymentOrder->save();
    $customer->save();

    // Send email with invoice (same as Razorpay)
    $this->sendSubscriptionEmail($customer, $plan, $PaymentOrder);

    return $this->json([
        'success' => true,
        'message' => 'Subscription activated successfully',
        'plan' => $plan,
        'credits' => $customer->getCreditPoints()
    ]);
}

/**
 * Verify receipt with Apple's servers
 */
private function verifyReceiptWithApple($receiptData, $productId)
{
    // Use sandbox URL for testing, production URL for live
    $url = 'https://buy.itunes.apple.com/verifyReceipt'; // Production
    // $url = 'https://sandbox.itunes.apple.com/verifyReceipt'; // Sandbox (for testing)
    
    $sharedSecret = 'YOUR_APP_SHARED_SECRET'; // Get from App Store Connect → App → App-Specific Shared Secret
    
    $postData = json_encode([
        'receipt-data' => $receiptData,
        'password' => $sharedSecret,
        'exclude-old-transactions' => true
    ]);

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($httpCode !== 200) {
        return ['success' => false, 'error' => 'Apple server error'];
    }

    $result = json_decode($response, true);
    
    // Handle sandbox receipt in production (status 21007)
    if ($result['status'] === 21007) {
        // Retry with sandbox URL
        return $this->verifyReceiptWithAppleSandbox($receiptData, $productId);
    }

    if ($result['status'] !== 0) {
        return ['success' => false, 'error' => 'Invalid receipt', 'status' => $result['status']];
    }

    // Verify the product ID matches
    $latestReceipt = $result['latest_receipt_info'][0] ?? null;
    if (!$latestReceipt || $latestReceipt['product_id'] !== $productId) {
        return ['success' => false, 'error' => 'Product ID mismatch'];
    }

    return [
        'success' => true,
        'transactionId' => $latestReceipt['transaction_id'],
        'originalTransactionId' => $latestReceipt['original_transaction_id']
    ];
}

/**
 * Verify with sandbox (for testing)
 */
private function verifyReceiptWithAppleSandbox($receiptData, $productId)
{
    $url = 'https://sandbox.itunes.apple.com/verifyReceipt';
    $sharedSecret = 'YOUR_APP_SHARED_SECRET';
    
    $postData = json_encode([
        'receipt-data' => $receiptData,
        'password' => $sharedSecret,
        'exclude-old-transactions' => true
    ]);

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    
    $response = curl_exec($ch);
    curl_close($ch);

    $result = json_decode($response, true);
    
    if ($result['status'] !== 0) {
        return ['success' => false, 'error' => 'Invalid receipt'];
    }

    return [
        'success' => true,
        'transactionId' => $result['latest_receipt_info'][0]['transaction_id'] ?? null
    ];
}

/**
 * Check if transaction was already processed
 */
private function checkExistingTransaction($transactionId)
{
    // Query your PaymentOrder objects to check if transactionId exists
    $paymentOrders = new PaymentOrder\Listing();
    $paymentOrders->addConditionParam("TransactionId = ?", $transactionId);
    $orders = $paymentOrders->load();
    
    return !empty($orders);
}

/**
 * Send subscription success email (reuse your existing logic)
 */
private function sendSubscriptionEmail($customer, $plan, $PaymentOrder)
{
    // Your existing email sending logic from VerifySubsAction
    // ... (copy from your existing code)
}
```

---

## Part 4: React Native Implementation

### Step 1: Install react-native-iap

```bash
npm install react-native-iap
```

### Step 2: Create IAP Service

Create a new file: `services/IAPService.ts`

```typescript
import * as RNIap from 'react-native-iap';

// Product IDs (must match App Store Connect)
const productIds = [
  'com.arqonz.arqonzapp.standard',
  'com.arqonz.arqonzapp.silver',
  'com.arqonz.arqonzapp.gold',
  'com.arqonz.arqonzapp.platinum',
];

// Map product IDs to plan names
const productIdToPlan: { [key: string]: string } = {
  'com.arqonz.arqonzapp.standard': 'Standard',
  'com.arqonz.arqonzapp.silver': 'Silver',
  'com.arqonz.arqonzapp.gold': 'Gold',
  'com.arqonz.arqonzapp.platinum': 'Platinum',
};

class IAPService {
  private purchaseUpdateSubscription: any = null;
  private purchaseErrorSubscription: any = null;

  // Initialize IAP connection
  async init(): Promise<void> {
    try {
      await RNIap.initConnection();
      console.log('IAP initialized');
    } catch (error) {
      console.error('IAP initialization error:', error);
      throw error;
    }
  }

  // Get available products
  async getProducts(): Promise<RNIap.Product[]> {
    try {
      const products = await RNIap.getProducts({ skus: productIds });
      return products;
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  }

  // Purchase a subscription
  async purchaseSubscription(productId: string): Promise<RNIap.Purchase> {
    try {
      const purchase = await RNIap.requestSubscription({
        sku: productId,
        andDangerouslyFinishTransactionAutomatically: false, // We'll finish manually after verification
      });
      return purchase;
    } catch (error: any) {
      if (error.code === 'E_USER_CANCELLED') {
        throw new Error('Purchase cancelled by user');
      }
      console.error('Purchase error:', error);
      throw error;
    }
  }

  // Verify purchase with backend
  async verifyPurchase(
    purchase: RNIap.Purchase,
    includeAnnualFee: boolean
  ): Promise<any> {
    try {
      const plan = productIdToPlan[purchase.productId];
      if (!plan) {
        throw new Error('Invalid product ID');
      }

      const response = await fetch('https://arqonz.com/ios-verify-purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          receiptData: purchase.transactionReceipt,
          productId: purchase.productId,
          transactionId: purchase.transactionId,
          includeAnnualFee: includeAnnualFee,
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Finish the transaction after successful verification
        await RNIap.finishTransaction({ purchase });
        return data;
      } else {
        throw new Error(data.error || 'Verification failed');
      }
    } catch (error) {
      console.error('Verification error:', error);
      throw error;
    }
  }

  // Set up purchase listeners
  setupPurchaseListeners(
    onPurchaseUpdate: (purchase: RNIap.Purchase) => void,
    onPurchaseError: (error: any) => void
  ): void {
    this.purchaseUpdateSubscription = RNIap.purchaseUpdatedListener(
      (purchase: RNIap.Purchase) => {
        onPurchaseUpdate(purchase);
      }
    );

    this.purchaseErrorSubscription = RNIap.purchaseErrorListener(
      (error: any) => {
        onPurchaseError(error);
      }
    );
  }

  // Clean up listeners
  cleanup(): void {
    if (this.purchaseUpdateSubscription) {
      this.purchaseUpdateSubscription.remove();
    }
    if (this.purchaseErrorSubscription) {
      this.purchaseErrorSubscription.remove();
    }
    RNIap.endConnection();
  }

  // Get plan name from product ID
  getPlanFromProductId(productId: string): string | null {
    return productIdToPlan[productId] || null;
  }

  // Get product ID from plan name
  getProductIdFromPlan(plan: string): string | null {
    const entries = Object.entries(productIdToPlan);
    const found = entries.find(([_, planName]) => planName === plan);
    return found ? found[0] : null;
  }
}

export default new IAPService();
```

### Step 3: Update PricingScreen

Update `screens/PricingScreen.tsx` to detect platform and use appropriate payment method:

```typescript
import { Platform } from 'react-native';
import IAPService from '../services/IAPService';

// In your component, update handleBuyNow:

const handleBuyNow = async (planType: string) => {
  if (Platform.OS === 'ios') {
    // Use Apple In-App Purchase for iOS
    await handleIAPPurchase(planType);
  } else {
    // Use Razorpay for Android/Web
    await handleRazorpayPurchase(planType);
  }
};

const handleIAPPurchase = async (planType: string) => {
  try {
    // Initialize IAP if not already done
    await IAPService.init();

    // Get product ID for the plan
    const productId = IAPService.getProductIdFromPlan(planType);
    if (!productId) {
      Alert.alert('Error', 'Invalid plan selected');
      return;
    }

    // Show loading
    Alert.alert('Processing', 'Initiating purchase...');

    // Purchase the subscription
    const purchase = await IAPService.purchaseSubscription(productId);

    // Verify with backend
    const verificationResult = await IAPService.verifyPurchase(
      purchase,
      showAnnualFee
    );

    if (verificationResult.success) {
      Alert.alert(
        'Success',
        `Subscription activated successfully! You now have ${verificationResult.credits} credits.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    }
  } catch (error: any) {
    Alert.alert('Error', error.message || 'Purchase failed. Please try again.');
  }
};

const handleRazorpayPurchase = async (planType: string) => {
  // Your existing Razorpay code
  // ... (keep as is)
};
```

---

## Part 5: Testing

### Sandbox Testing:
1. Create sandbox test accounts in App Store Connect
2. Sign out of App Store on your test device
3. Use sandbox account when prompted
4. Test purchases (they're free in sandbox)

### Production Testing:
1. Use real Apple ID
2. Real charges will apply
3. Test with small amounts first

---

## Part 6: Important Notes

### Apple Commission:
- **30%** for first year
- **15%** for subsequent years (for subscriptions)
- This is automatically deducted by Apple

### Pricing:
- Set prices in App Store Connect
- Prices are in local currency
- Apple handles currency conversion

### Receipt Verification:
- Always verify receipts on your backend
- Never trust client-side only
- Handle both production and sandbox receipts

### Subscription Management:
- Users manage subscriptions in iOS Settings
- You can check subscription status via receipt validation
- Handle subscription renewals automatically

---

## Part 7: Next Steps

1. ✅ Set up products in App Store Connect
2. ✅ Implement backend verification endpoint
3. ✅ Install react-native-iap
4. ✅ Create IAPService
5. ✅ Update PricingScreen
6. ✅ Test with sandbox
7. ✅ Submit for review

---

## Need Help?

If you need assistance with:
- Setting up products in App Store Connect
- Backend implementation details
- Testing the IAP flow
- Handling edge cases

Let me know and I can help you implement each step!




