# Apple In-App Purchase Setup Checklist

## ✅ What's Been Done

1. ✅ Installed `react-native-iap` package
2. ✅ Created `IAPService.ts` for handling IAP
3. ✅ Updated `PricingScreen.tsx` to use IAP on iOS, Razorpay on Android
4. ✅ Created backend code template (`BACKEND_IAP_CODE.php`)

---

## 📋 What You Need to Do

### Step 1: Set Up Products in App Store Connect

1. Go to **App Store Connect** → Your App → **Features** → **In-App Purchases**
2. Click **"+"** → **"Auto-Renewable Subscription"**
3. Create **Subscription Group**: "Arqonz Subscriptions"
4. Create **4 Products**:

#### Product 1: Standard Plan
- **Product ID**: `com.arqonz.arqonzapp.standard`
- **Subscription Duration**: 1 Year
- **Price**: Set based on your pricing (include annual fee if applicable)
- **Display Name**: Standard Plan
- **Description**: Annual subscription to Standard Plan with 6 credits

#### Product 2: Silver Plan
- **Product ID**: `com.arqonz.arqonzapp.silver`
- **Subscription Duration**: 1 Year
- **Price**: Set based on your pricing
- **Display Name**: Silver Plan
- **Description**: Annual subscription to Silver Plan with 18 credits

#### Product 3: Gold Plan
- **Product ID**: `com.arqonz.arqonzapp.gold`
- **Subscription Duration**: 1 Year
- **Price**: Set based on your pricing
- **Display Name**: Gold Plan
- **Description**: Annual subscription to Gold Plan with 36 credits

#### Product 4: Platinum Plan
- **Product ID**: `com.arqonz.arqonzapp.platinum`
- **Subscription Duration**: 1 Year
- **Price**: Set based on your pricing
- **Display Name**: Platinum Plan
- **Description**: Annual subscription to Platinum Plan with 72 credits

5. **Submit all products for review** (takes 24-48 hours)

---

### Step 2: Get App-Specific Shared Secret

1. Go to **App Store Connect** → Your App → **App Information**
2. Scroll to **"App-Specific Shared Secret"**
3. Click **"Generate"** or copy existing secret
4. **Save this secret** - you'll need it for backend verification

---

### Step 3: Add Backend Endpoint

1. Open your Pimcore controller file
2. Copy the code from `BACKEND_IAP_CODE.php`
3. Add the route and methods to your controller
4. **Replace** `YOUR_APP_SHARED_SECRET_HERE` with your actual shared secret
5. **Add TransactionId field** to your PaymentOrder class (if it doesn't exist)

---

### Step 4: Update PaymentOrder Class (If Needed)

If your `PaymentOrder` class doesn't have a `TransactionId` field:

1. Add field: `TransactionId` (Text field)
2. This will store Apple transaction IDs to prevent duplicate processing

---

### Step 5: Test with Sandbox

1. Create **sandbox test accounts** in App Store Connect
2. Sign out of App Store on your test iPhone
3. Run your app
4. When prompted, sign in with sandbox account
5. Test purchases (they're free in sandbox)

---

### Step 6: Update Product IDs (If Different)

If you use different product IDs in App Store Connect, update them in:
- `services/IAPService.ts` (lines 5-9 and 13-18)

---

## 🔄 How It Works

### iOS Flow:
1. User clicks "BUY NOW" on iOS
2. App calls `IAPService.purchaseSubscription()`
3. Apple shows payment dialog
4. User completes payment
5. App receives purchase event
6. App sends receipt to your backend (`/ios-verify-purchase`)
7. Backend verifies with Apple
8. Backend adds credits (same as Razorpay)
9. App shows success message

### Android Flow (Unchanged):
1. User clicks "BUY NOW" on Android
2. App calls Razorpay (existing flow)
3. Payment processed via Razorpay
4. Backend verifies with Razorpay
5. Credits added

---

## ⚠️ Important Notes

### Pricing:
- **Include annual fee in product prices** (recommended)
- Or create separate annual fee product (more complex)
- Apple handles currency conversion automatically

### Apple Commission:
- **30%** for first year
- **15%** for subsequent years (subscriptions)
- Automatically deducted by Apple

### Receipt Verification:
- **Always verify on backend** (never trust client-only)
- Handle both production and sandbox receipts
- Check for duplicate transactions

### Testing:
- Use **sandbox accounts** for testing
- Sandbox purchases are free
- Test all 4 products
- Test with and without annual fee

---

## 🐛 Troubleshooting

### Products Not Showing:
- Wait 24-48 hours after creating products
- Ensure products are submitted for review
- Check product IDs match exactly

### Receipt Verification Fails:
- Check shared secret is correct
- Verify receipt format
- Check Apple server status

### Purchase Not Completing:
- Check IAP listeners are set up
- Verify product IDs match App Store Connect
- Check network connectivity

---

## 📝 Next Steps After Setup

1. ✅ Set up products in App Store Connect
2. ✅ Add backend endpoint
3. ✅ Test with sandbox
4. ✅ Create new iOS build
5. ✅ Submit to App Store

---

## 📚 Files Created

1. `IAP_IMPLEMENTATION_GUIDE.md` - Complete implementation guide
2. `services/IAPService.ts` - IAP service for React Native
3. `BACKEND_IAP_CODE.php` - Backend verification code
4. `screens/PricingScreen.tsx` - Updated to use IAP on iOS

---

## ✅ Testing Checklist

- [ ] Products created in App Store Connect
- [ ] Products submitted for review
- [ ] Backend endpoint added
- [ ] Shared secret configured
- [ ] Test purchase in sandbox (Standard)
- [ ] Test purchase in sandbox (Silver)
- [ ] Test purchase in sandbox (Gold)
- [ ] Test purchase in sandbox (Platinum)
- [ ] Verify credits are added correctly
- [ ] Verify email is sent
- [ ] Verify invoice is generated
- [ ] Test duplicate transaction prevention

---

## 🚀 Ready to Submit

Once everything is tested:
1. Create new iOS production build
2. Submit to App Store
3. Apple will review IAP implementation
4. Once approved, app will be live!

---

Need help with any step? Let me know!




