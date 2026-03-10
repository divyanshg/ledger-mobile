#!/bin/bash

# Script to download Inter font with multiple weights for React Native
# This ensures font-bold, font-semibold, etc. render correctly

FONTS_DIR="./assets/fonts"
TEMP_DIR="/tmp/inter-fonts"

echo "📦 Downloading Inter font with multiple weights..."

# Create temp directory
mkdir -p "$TEMP_DIR"

# Download Inter font from Google Fonts
curl -o "$TEMP_DIR/inter.zip" "https://fonts.google.com/download?family=Inter"

# Unzip
cd "$TEMP_DIR" || exit
unzip -o inter.zip

# Create fonts directory if it doesn't exist
mkdir -p "$FONTS_DIR"

# Copy the necessary weight variants
echo "✨ Installing font files..."

# Check if static folder exists (new Google Fonts structure)
if [ -d "static" ]; then
  cp "static/Inter-Regular.ttf" "$FONTS_DIR/" 2>/dev/null || echo "⚠️  Inter-Regular.ttf not found"
  cp "static/Inter-Medium.ttf" "$FONTS_DIR/" 2>/dev/null || echo "⚠️  Inter-Medium.ttf not found"
  cp "static/Inter-SemiBold.ttf" "$FONTS_DIR/" 2>/dev/null || echo "⚠️  Inter-SemiBold.ttf not found"
  cp "static/Inter-Bold.ttf" "$FONTS_DIR/" 2>/dev/null || echo "⚠️  Inter-Bold.ttf not found"
else
  # Try copying from root (old structure)
  cp "Inter-Regular.ttf" "$FONTS_DIR/" 2>/dev/null
  cp "Inter-Medium.ttf" "$FONTS_DIR/" 2>/dev/null
  cp "Inter-SemiBold.ttf" "$FONTS_DIR/" 2>/dev/null
  cp "Inter-Bold.ttf" "$FONTS_DIR/" 2>/dev/null
fi

# Also try to use the variable font if available
cp "Inter-VariableFont*.ttf" "$FONTS_DIR/Inter.ttf" 2>/dev/null || echo "ℹ️  Variable font not found, that's okay"

# Cleanup
cd - > /dev/null
rm -rf "$TEMP_DIR"

echo "✅ Font installation complete!"
echo ""
echo "📝 Next steps:"
echo "1. Update app.config.ts fonts array with:"
echo "   fonts: ["
echo "     './assets/fonts/Inter-Regular.ttf',"
echo "     './assets/fonts/Inter-Medium.ttf',"
echo "     './assets/fonts/Inter-SemiBold.ttf',"
echo "     './assets/fonts/Inter-Bold.ttf',"
echo "   ]"
echo "2. Run: npx expo start --clear"
