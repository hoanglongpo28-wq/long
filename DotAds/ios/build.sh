#!/bin/bash
# Bash | build.sh | macOS, Xcode | iOS Safari Web Extension
set -euo pipefail
base="$(cd "$(dirname "$0")/.." && pwd)"
source_dir="$base/Safari"
if [[ "$(uname -s)" != Darwin ]] || ! command -v xcrun >/dev/null; then
  echo "This build needs macOS with Xcode and the iPhoneOS SDK." >&2
  exit 1
fi
out="${1:-$base/build}"
mkdir -p "$out"
out="$(cd "$out" && pwd)"
work="$(mktemp -d "$out/DotAds.XXXXXX")"
mkdir -p "$work/Project"
packager="$(xcrun --find safari-web-extension-packager 2>/dev/null || xcrun --find safari-web-extension-converter)"
"$packager" "$source_dir" --app-name DotAds --bundle-identifier vn.hoanglongpo28.dotads \
  --project-location "$work/Project" --swift --ios-only --copy-resources --no-open --force
project="$(find "$work/Project" -name '*.xcodeproj' -type d -prune -print | head -1)"
test -n "$project"
if [[ "${PROJECT_ONLY:-0}" == 1 ]]; then
  echo "$project"
  exit 0
fi
xcodebuild -project "$project" -list -json > "$work/targets.json"
scheme="$(python3 - "$work/targets.json" <<'PYS'
import json,sys
p=json.load(open(sys.argv[1]))['project']
names=[s for s in p['schemes'] if 'extension' not in s.lower() and 'test' not in s.lower()]
if not names: raise SystemExit(str(p))
print(next((s for s in names if 'ios' in s.lower()), names[0]))
PYS
)"
xcodebuild -project "$project" -scheme "$scheme" -configuration Release \
  -derivedDataPath "$work/Derived" -destination 'generic/platform=iOS' \
  -sdk iphoneos CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO build
product="$work/Derived/Build/Products/Release-iphoneos"
app="$(find "$product" -maxdepth 1 -type d -name '*.app' -print | head -1)"
test -n "$app"
python3 - "$app" "$source_dir" <<'PYAPP'
from pathlib import Path
import sys,plistlib,json
app,source=map(Path, sys.argv[1:])
ext, = (app/'PlugIns').glob('*.appex')
app_id=plistlib.loads((app/'Info.plist').read_bytes())['CFBundleIdentifier']
info=plistlib.loads((ext/'Info.plist').read_bytes())
assert info['CFBundleIdentifier'].startswith(app_id+'.')
assert info['NSExtension']['NSExtensionPointIdentifier']=='com.apple.Safari.web-extension'
manifest, = list(ext.rglob("manifest.json"))
assert json.loads(manifest.read_text())==json.loads((source/'manifest.json').read_text())
for filename in ['storage.js','content.js','popup.js','popup.css','popup.html','icons/dot128.png']:
    assert (manifest.parent/filename).read_bytes()==(source/filename).read_bytes(),filename
print("Verified Safari extension", info['CFBundleIdentifier'])
PYAPP
mkdir -p "$work/Payload"
ditto "$app" "$work/Payload/$(basename "$app")"
(cd "$work" && ditto -c -k --keepParent --norsrc Payload "$out/DotAds-unsigned.ipa")
ditto -c -k --keepParent --norsrc "$work/Project" "$out/DotAds-Xcode.zip"
unzip -tq "$out/DotAds-unsigned.ipa"
echo "Unsigned iOS build: $out/DotAds-unsigned.ipa"
