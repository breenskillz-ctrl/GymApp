#!/bin/bash
adb install old.apk && adb install new.apk || exit 1
adb shell pm list packages | grep loadlog
echo "== old APK"; node android-app/emutest/back.mjs app.loadlog closes; a=$?
adb shell am force-stop app.loadlog
echo "== new APK"; node android-app/emutest/back.mjs app.loadlog.test stays; b=$?
echo "old=$a new=$b"; exit $((a + b))
