#!/bin/bash
# Wraps build/www in a WebView app and signs it. Bump VC/VN for every release.
#   KEYSTORE=/path/release.jks KEYSTORE_PASS=... ./make.sh     release key (needed to update an installed release)
#   ./make.sh                                                  throwaway debug key
set -e
cd "$(dirname "$0")"
PKG=com.develup4.flyufo; NAME="Fly UFO"; ORI=portrait; OUT=../build/FlyUFO-2.1.apk; VC=3; VN=2.1
J=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
if [ -z "$KEYSTORE" ]; then
  KEYSTORE=../build/debug.jks; export KEYSTORE_PASS=android
  [ -f $KEYSTORE ] || keytool -genkeypair -keystore $KEYSTORE -storepass android -keypass android -alias debug -keyalg RSA -keysize 2048 -validity 20000 -dname "CN=debug"
  echo "KEYSTORE not set: signing with a debug key (cannot update an installed release build)"
fi
export KEYSTORE_PASS
B=../build/apk; rm -rf $B; mkdir -p $B/res/mipmap-xxxhdpi $B/res/values $B/cls $B/assets; cp -r ../build/www $B/assets/www; cp icon.png $B/res/mipmap-xxxhdpi/ic_launcher.png
cat > $B/res/values/s.xml <<X
<resources><string name="app_name">$NAME</string><style name="T" parent="@android:style/Theme.Material.NoActionBar.Fullscreen"><item name="android:windowBackground">@android:color/black</item></style></resources>
X
cat > $B/AndroidManifest.xml <<X
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="$PKG" android:versionCode="$VC" android:versionName="$VN">
<uses-sdk android:minSdkVersion="24" android:targetSdkVersion="35"/>
<uses-feature android:glEsVersion="0x00030000" android:required="true"/>
<application android:label="@string/app_name" android:icon="@mipmap/ic_launcher" android:theme="@style/T" android:hardwareAccelerated="true" android:largeHeap="true" android:allowBackup="true">
<activity android:name="com.develup4.games.MainActivity" android:exported="true" android:screenOrientation="$ORI" android:launchMode="singleTask" android:configChanges="orientation|screenSize|smallestScreenSize|screenLayout|keyboard|keyboardHidden|navigation|uiMode">
<intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter></activity></application></manifest>
X
javac -encoding UTF-8 -nowarn -source 8 -target 8 -bootclasspath "$J" -d $B/cls src/com/develup4/games/MainActivity.java 2>&1 | grep -v warning || true
(cd $B/cls && dalvik-exchange --dex --min-sdk-version=24 --output=../classes.dex .)
aapt package -f -M $B/AndroidManifest.xml -S $B/res -A $B/assets -I "$J" -F $B/u.apk -0 png -0 ogg -0 mp3 -0 wav
(cd $B && aapt add u.apk classes.dex >/dev/null)
zipalign -f 4 $B/u.apk $B/a.apk
apksigner sign --v4-signing-enabled false --ks "$KEYSTORE" --ks-pass env:KEYSTORE_PASS --out $OUT $B/a.apk
apksigner verify --min-sdk-version 24 $OUT && zipalign -c 4 $OUT && echo "signed and aligned: $(realpath $OUT)"
