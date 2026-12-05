#!/bin/bash
# Sable Reach verify runner: Xvfb + Chrome + static server + CDP drivers all
# live inside this one exec session, because /tmp and background processes do
# not survive session teardown in this VM.
set -u
W=/home/hatch/workspace/make-fun/space-exploration-game
cd "$W"
Xvfb :96 -screen 0 1280x720x24 -ac >verify/xvfb.log 2>&1 &
XVFB_PID=$!
sleep 2
(cd "$W" && node serve.ts --port 8080 >verify/http.log 2>&1 &)
sleep 1
DISPLAY=:96 /opt/meta-chromium/chrome --remote-debugging-port=9225 --window-size=1280,720 --window-position=0,0 --no-sandbox --disable-dev-shm-usage --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --no-first-run --disable-extensions --no-default-browser-check --allow-file-access-from-files --hatch-webgl-allowed-domains-file=/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt --hatch-webgl-allowed-domains-sha256=8097045f0459c96c4cdc76e3a1af4e0f43f640b4b59c43d6db35e3641c0264c6 --user-data-dir="$W/verify/profile" about:blank >verify/chrome.log 2>&1 &
sleep 5
curl -s http://127.0.0.1:9225/json/version | head -3
curl -s -o /dev/null -w "http server: %{http_code}\n" http://127.0.0.1:8080/index.html
mkdir -p screenshots
for shot in start play discovery end; do
  n=$(python3 -c "print({'start':1,'play':2,'discovery':3,'end':4}['$shot'])")
  node shot-driver.mjs "file://$W/game/index.html?shot=$shot&seed=7" "verify/$n-$shot.png" 20000 2>&1 | tee "verify/$n-$shot.log"
  ffmpeg -y -v error -i "verify/$n-$shot.png" -q:v 5 "screenshots/$n-$shot.jpg"
  ls -l "screenshots/$n-$shot.jpg"
done
echo "--- live play test ---"
node play-driver.mjs "file://$W/game/index.html?seed=7" 2>&1 | tee verify/play.log
echo "--- cleaning up ---"
pkill -f "remote-debugging-port=922[5]" 2>/dev/null || true
pkill -f "serve.ts --port 808[0]" 2>/dev/null || true
kill $XVFB_PID 2>/dev/null || true
echo "RUNNER DONE"
