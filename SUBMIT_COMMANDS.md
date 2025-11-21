# Quick Submission Commands

## Option 1: Submit Latest Build (Easiest)
```bash
npx eas-cli submit --platform ios --profile production --latest
```

## Option 2: Submit Specific Build ID
```bash
npx eas-cli submit --platform ios --profile production --id 96170297-a421-4d6e-8526-fba7c2975662
```

## Option 3: Submit Downloaded .ipa File
```bash
# Replace with your actual file path
npx eas-cli submit --platform ios --profile production --path ~/Downloads/your-file.ipa
```

## What to Expect:
1. EAS will ask: "How would you like to authenticate?"
   - Choose: "Apple ID" (simpler) or "App Store Connect API Key" (more secure)
   
2. If using Apple ID:
   - Enter your Apple ID: Arqonz.global@gmail.com
   - Enter password
   - Enter 2FA code if prompted
   
3. EAS will upload your build (takes 5-15 minutes)

4. Once uploaded, go to App Store Connect to complete submission



