#!/usr/bin/env bash
set -euo pipefail

EXT_DIR="$(cd "$(dirname "$0")" && pwd)"

# Detect Chrome binary
if [[ "$(uname)" == "Darwin" ]]; then
  CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
elif command -v google-chrome &>/dev/null; then
  CHROME="google-chrome"
elif command -v google-chrome-stable &>/dev/null; then
  CHROME="google-chrome-stable"
elif command -v chromium-browser &>/dev/null; then
  CHROME="chromium-browser"
else
  echo "ERROR: Could not find Chrome. Install Google Chrome and try again."
  exit 1
fi

if [[ ! -f "$EXT_DIR/manifest.json" ]]; then
  echo "ERROR: manifest.json not found in $EXT_DIR"
  exit 1
fi

echo "============================================"
echo "  Gmail Blocker - Chrome Extension Installer"
echo "============================================"
echo ""
echo "Extension directory: $EXT_DIR"
echo ""
echo "Launching Chrome with the extension loaded..."
echo ""

"$CHROME" --load-extension="$EXT_DIR" &

echo "Chrome launched. The extension should appear in your toolbar."
echo ""
echo "---"
echo "If the extension doesn't appear, install manually:"
echo ""
echo "  1. Open Chrome and go to  chrome://extensions"
echo "  2. Enable 'Developer mode' (toggle in top-right)"
echo "  3. Click 'Load unpacked'"
echo "  4. Select this folder: $EXT_DIR"
echo ""
echo "After installing, pin the extension to your toolbar for easy access."
