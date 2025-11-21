# Complete Guide: TestFlight & App Store Submission for Arqonz iOS App

## Prerequisites Checklist
- ✅ iOS Production Build Created (.ipa file)
- ✅ Apple Developer Account (ARQONZ GLOBAL PRIVATE LIMITED)
- ✅ Bundle ID: com.arqonz.arqonzapp
- ✅ App Version: 23.0.0
- ✅ Build Number: 23.0.0

---

## PART 1: App Store Connect Setup

### Step 1.1: Access App Store Connect
1. Go to https://appstoreconnect.apple.com
2. Sign in with your Apple Developer account (Arqonz.global@gmail.com)
3. You should see your organization: **ARQONZ GLOBAL PRIVATE LIMITED**

### Step 1.2: Create Your App (If Not Already Created)
1. Click **"My Apps"** in the top menu
2. Click the **"+"** button (top left) → **"New App"**
3. Fill in the details:
   - **Platform**: iOS
   - **Name**: Arqonz
   - **Primary Language**: English (or your preferred language)
   - **Bundle ID**: Select `com.arqonz.arqonzapp` (should already exist)
   - **SKU**: `arqonz-ios-001` (any unique identifier)
   - **User Access**: Full Access (if you're the admin)
4. Click **"Create"**

### Step 1.3: Complete App Information (Required for Submission)
1. In your app page, go to **"App Information"** tab
2. Fill in:
   - **Category**: Select appropriate categories (e.g., Business, Productivity)
   - **Privacy Policy URL**: Your privacy policy link
   - **Subtitle**: Brief description (30 characters max)
   - **Promotional Text**: Optional promotional text

3. Go to **"Pricing and Availability"**:
   - Set price (Free or Paid)
   - Select countries/regions where app will be available

---

## PART 2: Submit Build to App Store Connect (Using EAS Submit)

### Step 2.1: Configure App Store Connect API Key (Recommended)

**Option A: Using API Key (Recommended - More Secure)**
1. In App Store Connect, go to **"Users and Access"** → **"Keys"** tab
2. Click **"Generate API Key"** or use existing key
3. Download the `.p8` key file
4. Note the **Key ID** and **Issuer ID**

**Option B: Using Apple ID (Simpler - Less Secure)**
- EAS will prompt for your Apple ID credentials during submission

### Step 2.2: Submit Your Build Using EAS

You have two options:

#### Option 1: Submit Latest Build (Easiest)
```bash
npx eas-cli submit --platform ios --profile production --latest
```

#### Option 2: Submit Specific Build
```bash
npx eas-cli submit --platform ios --profile production --id 96170297-a421-4d6e-8526-fba7c2975662
```

#### Option 3: Submit Downloaded .ipa File
```bash
npx eas-cli submit --platform ios --profile production --path /path/to/your/downloaded/file.ipa
```

### Step 2.3: Follow EAS Submit Prompts
1. EAS will ask for your Apple ID credentials OR API Key
2. If using API Key:
   - Provide Key ID
   - Provide Issuer ID
   - Provide path to .p8 key file
3. EAS will upload your build to App Store Connect
4. Wait for upload to complete (5-15 minutes)

---

## PART 3: TestFlight Setup

### Step 3.1: Access TestFlight
1. After build upload, go to App Store Connect
2. Click on your **"Arqonz"** app
3. Go to **"TestFlight"** tab (left sidebar)

### Step 3.2: Add Internal Testers (Optional)
1. In TestFlight, go to **"Internal Testing"**
2. Click **"+"** to add testers
3. Add email addresses of team members
4. They'll receive TestFlight invitation emails

### Step 3.3: Add External Testers (For Beta Testing)
1. Go to **"External Testing"**
2. Click **"+"** → **"Create a Group"**
3. Name it (e.g., "Beta Testers")
4. Add testers' email addresses
5. **Important**: First external test requires App Review (takes 24-48 hours)
6. After approval, testers can install via TestFlight app

### Step 3.4: Install TestFlight App
1. Testers need to install **TestFlight** app from App Store
2. They'll receive invitation email
3. Click link in email → Opens TestFlight app
4. Tap **"Accept"** → App installs on device

---

## PART 4: App Store Submission

### Step 4.1: Prepare App Store Listing

Go to **"App Store"** tab in App Store Connect and fill:

#### 4.1.1: App Store Screenshots (Required)
- **iPhone 6.7" Display** (iPhone 14 Pro Max, etc.): 1290 x 2796 pixels
- **iPhone 6.5" Display** (iPhone 11 Pro Max, etc.): 1242 x 2688 pixels
- **iPhone 5.5" Display** (iPhone 8 Plus, etc.): 1242 x 2208 pixels
- **iPad Pro (12.9")**: 2048 x 2732 pixels
- **iPad Pro (11")**: 1668 x 2388 pixels

**Tips:**
- Take screenshots from your app running on simulator or device
- Show key features and UI
- Minimum 1 screenshot required, but 3-5 recommended

#### 4.1.2: App Description
- **Name**: Arqonz (already set)
- **Subtitle**: Brief tagline (30 characters)
- **Description**: Detailed app description (up to 4000 characters)
  - What your app does
  - Key features
  - Benefits to users
- **Keywords**: Search keywords (100 characters max, comma-separated)
- **Support URL**: Your support/help page
- **Marketing URL**: Optional marketing website

#### 4.1.3: App Privacy
1. Click **"App Privacy"** tab
2. Answer questions about data collection:
   - Location data: Yes (you use location services)
   - Photos/Media: Yes (you use camera/photo library)
   - User Content: Yes (if users upload content)
   - Analytics: Yes/No (depending on your setup)
3. Complete privacy questionnaire

#### 4.1.4: App Review Information
- **Contact Information**: Your contact details
- **Demo Account**: If app requires login, provide test credentials
- **Notes**: Any special instructions for reviewers

### Step 4.2: Select Build for Submission
1. In **"App Store"** tab, scroll to **"Build"** section
2. Click **"+ Build"** or **"Select a build before you submit your app"**
3. Select your uploaded build (version 23.0.0, build 23.0.0)
4. Click **"Done"**

### Step 4.3: Complete Version Information
1. **Version**: 23.0.0 (should auto-fill)
2. **Copyright**: © 2025 ARQONZ GLOBAL PRIVATE LIMITED
3. **Trade Representative Contact**: Your contact info
4. **Age Rating**: Complete questionnaire
   - Select appropriate content ratings
   - Based on your app's features

### Step 4.4: Submit for Review
1. Review all information
2. Ensure all required fields are completed (marked with *)
3. Click **"Add for Review"** or **"Submit for Review"**
4. Confirm submission

---

## PART 5: After Submission

### Step 5.1: Review Status
- **Waiting for Review**: Your app is in queue
- **In Review**: Apple is reviewing (usually 24-48 hours)
- **Pending Developer Release**: Approved, waiting for you to release
- **Ready for Sale**: App is live on App Store
- **Rejected**: Review failed (check Resolution Center)

### Step 5.2: If App is Rejected
1. Check **"Resolution Center"** for feedback
2. Fix issues mentioned
3. Create new build with incremented build number
4. Resubmit

### Step 5.3: Release Your App
1. Once approved, you can:
   - **Release immediately**: App goes live right away
   - **Schedule release**: Set a future date
   - **Manual release**: Release when ready

---

## Quick Command Reference

### Submit Build
```bash
# Submit latest build
npx eas-cli submit --platform ios --profile production --latest

# Submit specific build ID
npx eas-cli submit --platform ios --profile production --id <BUILD_ID>

# Submit downloaded .ipa file
npx eas-cli submit --platform ios --profile production --path ./path/to/file.ipa
```

### Check Build Status
```bash
npx eas-cli build:list --platform ios
```

### View Build Details
```bash
npx eas-cli build:view <BUILD_ID>
```

---

## Important Notes

1. **Build Number**: Must increment for each new submission (currently: 23.0.0)
2. **Version**: Can stay same, but build number must increase
3. **Review Time**: Usually 24-48 hours, can be longer
4. **TestFlight**: External testing requires first-time review (24-48 hours)
5. **Screenshots**: Required before submission
6. **Privacy Policy**: Required if you collect any user data

---

## Troubleshooting

### Build Not Appearing in App Store Connect
- Wait 10-15 minutes after upload
- Check build processing status in App Store Connect
- Ensure build number is unique and higher than previous

### Submission Fails
- Check Apple ID credentials
- Verify API Key permissions
- Ensure app exists in App Store Connect

### TestFlight Not Working
- Ensure testers have TestFlight app installed
- Check invitation emails in spam folder
- Verify tester email addresses are correct

---

## Next Steps After This Guide

1. ✅ Submit your build using EAS Submit
2. ✅ Complete App Store listing information
3. ✅ Add screenshots
4. ✅ Submit for review
5. ✅ Wait for approval
6. ✅ Release to App Store!

Good luck with your App Store submission! 🚀



