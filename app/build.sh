#!/bin/sh
# Builds Cozeeclaw.app (the app was called Meadow until 18 Nov 2026) from Cozeeclaw.swift and installs it in /Applications. Nothing is downloaded.
set -e
cd "$(dirname "$0")"
APP=build/Cozeeclaw.app
rm -rf build && mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
swiftc -O -o "$APP/Contents/MacOS/Cozeeclaw" Cozeeclaw.swift -framework Cocoa -framework WebKit -framework Speech -framework AVFoundation
[ -f Cozeeclaw.icns ] && cp Cozeeclaw.icns "$APP/Contents/Resources/Cozeeclaw.icns"
cat > "$APP/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Cozeeclaw</string>
<key>CFBundleDisplayName</key><string>Cozeeclaw</string>
<key>CFBundleIdentifier</key><string>com.tiffany.meadow.app</string>
<key>CFBundleExecutable</key><string>Cozeeclaw</string>
<key>CFBundleIconFile</key><string>Cozeeclaw</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>1.0</string>
<key>CFBundleVersion</key><string>1</string>
<key>LSMinimumSystemVersion</key><string>13.0</string>
<key>NSHighResolutionCapable</key><true/>
<key>NSMicrophoneUsageDescription</key><string>Cozeeclaw listens while you talk through a prototype, so your words can be sent to the chat as text. Nothing is recorded unless you press Record.</string>
<key>NSSpeechRecognitionUsageDescription</key><string>Cozeeclaw turns what you say during a walkthrough into text, on this Mac.</string>
<key>NSAppTransportSecurity</key><dict><key>NSAllowsLocalNetworking</key><true/><key>NSAllowsArbitraryLoadsInWebContent</key><true/></dict>
</dict></plist>
PLIST
codesign --force --deep -s - "$APP" >/dev/null 2>&1 || true
echo "built $APP"
