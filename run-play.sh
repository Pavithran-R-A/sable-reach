#!/bin/bash
# Play-test-only runner: Xvfb + Chrome + play-driver (file:// URL, no server).
set -u
W=/home/hatch/workspace/make-fun/space-exploration-game
Xvfb :95 -screen 0 1280x720x24 -ac >verify/xvfb95.log 2>&1 &
XVFB_PID=$!
sleep 2
DISPLAY=:95 /opt/meta-chromium/chrome --remote-debugging-port=9225 --window-size=1280,720 --no-sandbox --disable-dev-shm-usage --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --no-first-run --disable-extensions --no-default-browser-check --allow-file-access-from-files --hatch-webgl-allowed-domains-file=/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt --hatch-webgl-allowed-domains-sha256=8097045f0459c96c4cdc76e3a1af4e0f43f640b4b59c43d6db35e3641c0264c6 --user-data-dir="$W/verify/profile95" about:blank >verify/chrome95.log 2>&1 &
sleep 6
curl -s http://127.0.0.1:9225/json/version | head -2
node "$W/play-driver.mjs" "file://$W/game/index.html?seed=7" 2>&1 | tee verify/play.log
echo "--- cleaning up ---"
pkill -f "remote-debugging-port=922[5]" 2>/dev/null || true
kill $XVFB_PID 2>/dev/null || true
echo "PLAY RUNNER DONE"
