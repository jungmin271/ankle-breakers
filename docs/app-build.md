# 안드로이드 앱 만들기 (Capacitor)

## 한 번만 준비
1. [Node.js](https://nodejs.org) LTS 설치
2. [Android Studio](https://developer.android.com/studio) 설치 (처음 켤 때 SDK 자동 설치)
3. 저장소 폴더에서 `npm install`

## 빌드
```
npm run android
```
→ `www/` 만들기(three.js 앱 안에 포함, 오프라인 실행) → `android/`에 복사 → Android Studio 열림
→ 휴대폰을 USB로 연결(개발자 옵션 · USB 디버깅 켜기) 후 ▶ 실행

APK 파일만 필요하면 Android Studio 메뉴 **Build → Build App Bundle(s) / APK(s) → Build APK(s)**
(`android/app/build/outputs/apk/debug/app-debug.apk`)

## 게임을 고친 뒤
`index.html`만 고치고 다시 `npm run android` (웹 GitHub Pages는 그대로 자동 반영)

## 구조
- `capacitor.config.json`: 앱 ID `io.github.jungmin271.anklebreakers`, 이름 ANKLE BREAKERS
- `scripts/build-www.js`: index.html의 three.js 주소를 `vendor/three.min.js`로 바꾸고 서비스 워커·manifest 제거
- `assets/`: 앱 아이콘 원본 → `npx @capacitor/assets generate --android`로 다시 만들 수 있음
- 플레이스토어 출시: 개발자 계정(25달러, 한 번) + 서명된 App Bundle(.aab) 필요

## 명령줄로 APK 빌드(Android Studio 없이, 리눅스)
```
# JDK 17 + Android SDK(platforms;android-34, build-tools;34.0.0, platform-tools) 필요
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64 ANDROID_HOME=/opt/android
npm run build && npx cap sync android
echo "sdk.dir=$ANDROID_HOME" > android/local.properties
cd android && ./gradlew assembleDebug
```
→ `android/app/build/outputs/apk/debug/app-debug.apk` (약 4MB). JDK 21은 Gradle 8.2.1과 안 맞으니 17 사용.
- 아이콘: `npx @capacitor/assets generate --android` 뒤 mipmap-anydpi-v26 xml의 배경은 `@color/ic_launcher_bg`(values/ic_launcher_bg.xml)로 둠(배경 이미지가 없어 링크 오류 나던 문제)
