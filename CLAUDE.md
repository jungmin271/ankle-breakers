# ANKLE BREAKERS (3D 농구 게임, 단일 파일 index.html)
- 웹 먼저(GitHub Pages), 이후 Capacitor 앱 전환 예정. Three.js r128(cdnjs), 로직과 렌더 분리, 고정 1/60 루프.
- 모드: ai / 2v2 / 2p / net(온라인) / practice. 온라인은 Claude artifact `room`(Claude 안에서만) + "직접 연결 모드"(WebRTC 수동 코드, GitHub Pages용).
- 구조: CHARS(능력치) · LOOKS(체형·장비) · ST(움직임 스타일) · poseP(관절 포즈) · SYN/SFX(소리, REALB=실제 공 소리 4개 혼합) · DMV/drStep(드리블 물리).
- 사용자 선호: 한국어, 핵심 먼저, 짧게. 시뮬레이션/오류 검사를 계속 돌리기. 기능 추가 전후로 fuzz.js 위반 0건 확인.
- 검사: `sh tools/setup.sh` 후 /tmp/t에서 fuzz.js(SEED, GAMES), lat(직접 연결 지연: LAT JIT FPS LOSS), run, bot, lobby, twop, net, room, maps, combo, dunk, audio, team, prac, xp, drib 실행.
- 포즈 확인: pose.js(미니 THREE로 관절 좌표 덤프) → pose.py(간이 그림). 실제 3D 렌더는 샌드박스에서 불가, 실기기 확인 필요.
- 직접 연결 지연: 60Hz 전송, 진짜 핑퐁, 도착 흔들림 기반 버퍼(고정 0.1초 제거). 시뮬 왕복 60ms에서 상대 지연 170→70ms.
- 4자리 코드(GitHub Pages): PeerJS 공개 서버(0.peerjs.com)는 짝짓기만, 연결 후 끊음. 실패 시 수동 코드 연결 예비. 검사 tools/sig.js
- 미해결: 직접 연결 실기기 핑 미검증(TURN 없음 → 대칭 NAT면 연결 실패 가능), 레그스루 상체 기울기, 친구와 2v2, 하이라이트 리플레이, AI 난이도 자동 조절.
