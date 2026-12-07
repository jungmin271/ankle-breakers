#!/bin/sh
# 테스트 도구는 /tmp/t, /tmp/game.js 경로를 가정합니다. 저장소 루트에서 실행: sh tools/setup.sh
mkdir -p /tmp/t /tmp/p10 /tmp/snd
cp tools/*.js tools/pose.py /tmp/t/ 2>/dev/null
cp tools/audio3.js /tmp/p10/ ; cp tools/render_sound.js /tmp/snd/render_v4.js
python3 - <<'PY'
import re
s=open('index.html').read()
open('/tmp/game.js','w').write(max(re.findall(r'<script>(.*?)</script>',s,re.S),key=len))
print('game.js 생성')
PY
echo "실행 예: cd /tmp/t && SEED=1 GAMES=6 node fuzz.js ; node run.js ; node drib.js ; node pose.js && python3 pose.py 대기"
