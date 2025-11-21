# How to Resize iPhone Screenshot for App Store

## Your Current Size vs Required Size

- **Your Screenshot**: 1170 × 2532px (iPhone 12/13 standard size)
- **Required Size**: 1242 × 2688px (iPhone 14 Pro Max / 6.5" Display)
- **Difference**: Need to scale up slightly

---

## Method 1: Using Mac Preview (Easiest - Recommended)

### Step 1: Open Screenshot in Preview
1. Find your screenshot (usually in Photos or Downloads)
2. Right-click → **Open With** → **Preview**
3. Or drag screenshot to Preview app

### Step 2: Resize
1. In Preview, go to **Tools** → **Adjust Size** (or press `Option + Cmd + I`)
2. In the dialog box:
   - **Width**: Enter `1242`
   - **Height**: Enter `2688`
   - Make sure **"Scale proportionally"** is **UNCHECKED** (important!)
   - **Resolution**: Set to `72` pixels/inch (or leave as is)
3. Click **OK**

### Step 3: Save
1. Go to **File** → **Export** (or press `Shift + Cmd + E`)
2. Choose format: **PNG** (recommended) or **JPEG**
3. Choose location and save

**Note**: Since you're scaling up, the image might look slightly less sharp, but it should still be acceptable for App Store.

---

## Method 2: Using Online Tool (If Preview Doesn't Work)

### Step 1: Upload to Online Resizer
1. Go to: https://www.iloveimg.com/resize-image
2. Click **"Select images"**
3. Upload your screenshot

### Step 2: Resize
1. Select **"Custom size"**
2. Enter:
   - **Width**: `1242`
   - **Height**: `2688`
3. Make sure **"Maintain aspect ratio"** is **UNCHECKED**
4. Click **"Resize image"**

### Step 3: Download
1. Click **"Download resized image"**
2. Save to your computer

---

## Method 3: Using Command Line (Advanced)

If you have the screenshot saved on your Mac:

```bash
# Install ImageMagick (if not installed)
brew install imagemagick

# Resize the screenshot
convert your-screenshot.png -resize 1242x2688! output-screenshot.png
```

Or using `sips` (built into macOS):

```bash
sips -z 2688 1242 your-screenshot.png --out output-screenshot.png
```

---

## Method 4: Take New Screenshot in Correct Size

### Option A: Use iOS Simulator (Best Quality)
1. Open **Xcode** → **Simulator**
2. Choose **iPhone 14 Pro Max** (6.7" display)
3. Run your app: `npx expo start` then press `i`
4. Take screenshot: `Cmd + S`
5. Screenshot will be automatically the correct size!

### Option B: Use Different iPhone Model
If you have access to:
- iPhone 14 Pro Max
- iPhone 13 Pro Max
- iPhone 12 Pro Max

These will produce screenshots closer to the required size.

---

## Method 5: Using Photoshop or Other Image Editors

1. Open screenshot in your image editor
2. Go to **Image** → **Image Size** (or similar)
3. Set dimensions:
   - Width: `1242px`
   - Height: `2688px`
   - **Disable** "Maintain aspect ratio" / "Constrain proportions"
4. Use **Bicubic** or **Lanczos** resampling for best quality
5. Save as PNG

---

## Quick Fix: Using Preview (Step-by-Step)

1. **Open Preview**: Double-click your screenshot
2. **Adjust Size**: Press `Option + Cmd + I`
3. **Enter Dimensions**:
   - Width: `1242`
   - Height: `2688`
   - **Uncheck** "Scale proportionally"
4. **Click OK**
5. **Export**: `Shift + Cmd + E` → Save as PNG

---

## Important Notes

### Quality Consideration
- Scaling up (1170 → 1242) will slightly reduce sharpness
- For best quality, use Method 4 (take new screenshot in simulator)
- But resized version should still be acceptable for App Store

### Aspect Ratio
- Your screenshot: 1170/2532 = 0.462
- Required: 1242/2688 = 0.462
- They have the same aspect ratio! So scaling should work fine.

### File Format
- **PNG** is recommended (better quality)
- **JPEG** is acceptable (smaller file size)
- Both work for App Store

---

## Verification

After resizing, check the size:
1. Right-click resized image → **Get Info**
2. Check dimensions should be: **1242 × 2688**

---

## Recommended Approach

**Best Option**: Use iOS Simulator to take new screenshots at correct size
- No quality loss
- Automatic correct dimensions
- Easy to take multiple screenshots

**Quick Fix**: Resize existing screenshot using Preview
- Fast and easy
- Slight quality loss (usually acceptable)
- Works immediately

---

## Troubleshooting

### If Preview won't let you uncheck "Scale proportionally":
- Try a different image editor
- Use online tool (Method 2)
- Use command line (Method 3)

### If image looks blurry after resizing:
- Take new screenshot using simulator (Method 4)
- Use higher quality resampling algorithm
- Try different resizing tool

### If App Store still rejects:
- Verify exact dimensions: 1242 × 2688
- Check file format (PNG recommended)
- Ensure no compression artifacts
- Try taking new screenshot in simulator

---

## Quick Command (If You Have ImageMagick)

```bash
# Navigate to folder with screenshot
cd ~/Downloads  # or wherever your screenshot is

# Resize (replace 'screenshot.png' with your filename)
convert screenshot.png -resize 1242x2688! -quality 100 app-store-screenshot.png
```

This creates a new file `app-store-screenshot.png` at the correct size.

---

Good luck! The easiest method is using Preview (Method 1) or taking a new screenshot in the simulator (Method 4).



