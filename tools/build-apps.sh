#!/bin/bash
# Builds the two downloads on the GET THE APP screen into download/: a Mac app (tools/mac: a small Swift app
# around the system web view, with the game inside it) and a Windows folder (the game, and a launcher that
# opens it in Edge's app mode). Both play from their own files, offline. Run from the repo root after a
# version bump: bash tools/build-apps.sh
set -e
cd "$(dirname "$0")/.."
V=$(grep -o 'v=[0-9]*' index.html | head -1 | cut -d= -f2)
OUT=download; WORK=$(mktemp -d)
mkdir -p "$OUT"
# the game's files: the page, the code and the art/sound (no tools, previews, notes or offline cache)
GAME="$WORK/game"; mkdir -p "$GAME"
cp index.html "$GAME/"; cp -R src assets "$GAME/"
# (the downloaded copy doesn't register the website's offline cache)
# --- Mac
APP="$WORK/Number One Ditch.app"; mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
swiftc -O -target arm64-apple-macos11 tools/mac/main.swift -o "$WORK/nod-arm64"
swiftc -O -target x86_64-apple-macos11 tools/mac/main.swift -o "$WORK/nod-x86"
lipo -create "$WORK/nod-arm64" "$WORK/nod-x86" -output "$APP/Contents/MacOS/NumberOneDitch"
sed "s/VERSION/1.$V/" tools/mac/Info.plist > "$APP/Contents/Info.plist"
ICON="$WORK/AppIcon.iconset"; mkdir -p "$ICON"
for s in 16 32 128 256 512; do
  sips -z $s $s assets/icons/icon-512.png --out "$ICON/icon_${s}x${s}.png" >/dev/null
  d=$((s*2)); [ $d -le 1024 ] && sips -z $d $d assets/icons/icon-512.png --out "$ICON/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "$ICON" -o "$APP/Contents/Resources/AppIcon.icns"
cp -R "$GAME" "$APP/Contents/Resources/game"
codesign --force --deep -s - "$APP" >/dev/null 2>&1
rm -f "$OUT/Number-One-Ditch-Mac.zip"
ditto -c -k --keepParent "$APP" "$OUT/Number-One-Ditch-Mac.zip"
# --- Windows
WIN="$WORK/Number One Ditch"; mkdir -p "$WIN"
cp -R "$GAME" "$WIN/game"
cp "tools/windows/Play Number One Ditch.vbs" "tools/windows/READ ME.txt" "$WIN/"
rm -f "$OUT/Number-One-Ditch-Windows.zip"
(cd "$WORK" && zip -qr -X "$OLDPWD/$OUT/Number-One-Ditch-Windows.zip" "Number One Ditch")
rm -rf "$WORK"
ls -la "$OUT"
