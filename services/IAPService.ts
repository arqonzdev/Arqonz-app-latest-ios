import { Platform } from 'react-native';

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

// Type definitions for IAP (to avoid importing the module on Android)
interface Purchase {
  productId: string;
  transactionId: string;
  transactionReceipt?: string;
}

interface Product {
  productId: string;
  price: string;
  title: string;
  description: string;
}

class IAPService {
  private purchaseUpdateSubscription: any = null;
  private purchaseErrorSubscription: any = null;
  private isInitialized: boolean = false;
  private RNIap: any = null; // Will be loaded dynamically on iOS only

  // Lazy load react-native-iap only on iOS
  private async loadIAPModule(): Promise<any> {
    if (Platform.OS !== 'ios') {
      throw new Error('IAP is only available on iOS');
    }

    if (this.RNIap) {
      return this.RNIap;
    }

    try {
      // Dynamic import - only loads on iOS
      this.RNIap = await import('react-native-iap');
      return this.RNIap;
    } catch (error) {
      console.error('Failed to load react-native-iap:', error);
      throw new Error('IAP module not available');
    }
  }

  // Initialize IAP connection
  async init(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    if (Platform.OS !== 'ios') {
      throw new Error('IAP is only available on iOS');
    }

    try {
      const RNIap = await this.loadIAPModule();
      await RNIap.initConnection();
      this.isInitialized = true;
      console.log('IAP initialized successfully');
    } catch (error) {
      console.error('IAP initialization error:', error);
      throw error;
    }
  }

  // Get available products
  async getProducts(): Promise<Product[]> {
    try {
      await this.init();
      const RNIap = await this.loadIAPModule();
      const products = await RNIap.getProducts({ skus: productIds });
      return products;
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  }

  // Purchase a subscription
  async purchaseSubscription(productId: string): Promise<Purchase> {
    try {
      await this.init();
      const RNIap = await this.loadIAPModule();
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
    purchase: Purchase,
    includeAnnualFee: boolean
  ): Promise<any> {
    try {
      const plan = productIdToPlan[purchase.productId];
      if (!plan) {
        throw new Error('Invalid product ID');
      }

      const RNIap = await this.loadIAPModule();

      // Get receipt data - for iOS, we need to get the full receipt
      // The receipt is usually in purchase.transactionReceipt or we need to fetch it
      let receiptData = purchase.transactionReceipt;
      
      // If transactionReceipt is not available, try to get it from the purchase object
      if (!receiptData && (purchase as any).transactionReceipt) {
        receiptData = (purchase as any).transactionReceipt;
      }
      
      // For iOS, we might need to get the full app receipt instead
      if (!receiptData) {
        try {
          const receipt = await RNIap.getReceiptIOS();
          receiptData = receipt;
        } catch (error) {
          console.error('Error getting receipt:', error);
          // Fallback: use transaction ID as receipt data (backend will handle)
          receiptData = purchase.transactionId;
        }
      }

      const response = await fetch('https://arqonz.com/ios-verify-purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          receiptData: receiptData,
          productId: purchase.productId,
          transactionId: purchase.transactionId,
          includeAnnualFee: includeAnnualFee,
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Finish the transaction after successful verification
        try {
          const RNIap = await this.loadIAPModule();
          await RNIap.finishTransaction({ purchase });
        } catch (finishError) {
          console.error('Error finishing transaction:', finishError);
          // Continue even if finishing fails
        }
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
  async setupPurchaseListeners(
    onPurchaseUpdate: (purchase: Purchase) => void,
    onPurchaseError: (error: any) => void
  ): Promise<void> {
    if (Platform.OS !== 'ios') {
      return;
    }

    try {
      const RNIap = await this.loadIAPModule();
      this.purchaseUpdateSubscription = RNIap.purchaseUpdatedListener(
        (purchase: Purchase) => {
          onPurchaseUpdate(purchase);
        }
      );

      this.purchaseErrorSubscription = RNIap.purchaseErrorListener(
        (error: any) => {
          onPurchaseError(error);
        }
      );
    } catch (error) {
      console.error('Error setting up purchase listeners:', error);
    }
  }

  // Clean up listeners
  async cleanup(): Promise<void> {
    if (this.purchaseUpdateSubscription) {
      this.purchaseUpdateSubscription.remove();
      this.purchaseUpdateSubscription = null;
    }
    if (this.purchaseErrorSubscription) {
      this.purchaseErrorSubscription.remove();
      this.purchaseErrorSubscription = null;
    }
    if (this.isInitialized && Platform.OS === 'ios') {
      try {
        const RNIap = await this.loadIAPModule();
        RNIap.endConnection();
      } catch (error) {
        console.error('Error ending IAP connection:', error);
      }
      this.isInitialized = false;
    }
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

