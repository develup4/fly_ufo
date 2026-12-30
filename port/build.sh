#!/bin/bash
# Rebuilds the game from the original Unity project. Output: build/www (playable page) and build/*.apk
set -e
cd "$(dirname "$0")"; mkdir -p build
[ -d node_modules ] || npm install
# 1. scenes, prefabs, materials and animations -> JSON
EXTRA='Assets/Spine/Logo/Logo SkeletonData.asset|Assets/Spine/Title/Title SkeletonData.asset' \
  python3 tools/export.py ../unity build/scenes.json Assets/Scene/{Logo,Title,Store,InGame,FlightReady,Store_,Score}.unity | grep missing
# 2. C# -> JavaScript
python3 tools/cs2js.py build/scripts.js $(find ../unity/Assets/Script -name '*.cs' | grep -vE 'HP_Bar_back|HP_Bar_icon|ProgressBar|HP_Bar_glow|HP_glow|Level_Bar|Number_Bar|AccountData' | sort)
# 3. pack art, sounds, runtime and scripts into one page
python3 tools/build.py
# 4. APK (skip with: ./build.sh web)
[ "$1" = web ] || bash android/make.sh
