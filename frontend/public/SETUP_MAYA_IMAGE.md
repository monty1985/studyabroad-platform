# Setup Maya Counselor Image

## Instructions

To display Maya's image on the dashboard, follow these steps:

### Step 1: Save the Image
1. Download or save the AI counselor image you provided
2. Rename it to: `maya-counselor.jpg`
3. Save it to this folder: `/Users/mohanakarthikeyan/Documents/Mohan/Projects/AI_LLM/indian_abroad/frontend/public/`

### Step 2: Verify
The file path should be exactly:
```
/Users/mohanakarthikeyan/Documents/Mohan/Projects/AI_LLM/indian_abroad/frontend/public/maya-counselor.jpg
```

### Step 3: Image Specifications
For best results:
- **Format**: JPG or PNG
- **Recommended size**: 500x500 pixels (square)
- **Aspect ratio**: 1:1 (square)
- **File size**: Under 500KB for fast loading

### Alternative Image Formats
If you want to use PNG instead of JPG, update the code in:
`src/pages/DashboardPage.tsx`

Change line 465 from:
```tsx
src="/maya-counselor.jpg"
```
to:
```tsx
src="/maya-counselor.png"
```

### Fallback Behavior
If the image is not found, the UI will automatically fall back to showing a chat icon instead.

### How to Save the Image (macOS/Linux)
```bash
# Navigate to the public folder
cd /Users/mohanakarthikeyan/Documents/Mohan/Projects/AI_LLM/indian_abroad/frontend/public/

# Copy your image here and rename it
cp /path/to/your/image.jpg maya-counselor.jpg
```

### How to Save the Image (using Finder)
1. Open Finder
2. Navigate to: `indian_abroad/frontend/public/`
3. Drag and drop your image here
4. Rename it to: `maya-counselor.jpg`

## Features Added
✅ Professional counselor image (132x132px)
✅ Purple ring border with shadow
✅ "Online" badge with pulsing indicator
✅ Automatic fallback to icon if image not found
✅ Responsive design

The image will appear in the "Chat with Maya" section on the dashboard!
