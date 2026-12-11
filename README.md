# RunTrack

A cross-platform running tracker built with Ionic, React, and Capacitor.

<p align="center">
  <img src="assets/screenshots/running.jpeg" alt="RunTrack active run screen" width="32%">
  <img src="assets/screenshots/history.jpeg" alt="RunTrack run history screen" width="32%">
  <img src="assets/screenshots/summary.jpeg" alt="RunTrack statistics summary screen" width="32%">
</p>

RunTrack records running sessions, including route, distance, active time, pace, weather, and photos. The interface is in Catalan.

## Features

- Start, pause, resume, and finish a run.
- Pause GPS tracking during breaks and start a separate route segment when tracking resumes.
- Restore a running session and restart GPS tracking when the app is reopened; paused sessions remain paused.
- Track distance and average pace from location points.
- Capture photos and associate them with a run and, when available, its latest GPS position.
- Browse completed runs with their route, photos, and weather details.
- Review total distance, time, average pace, and best pace.
- Receive local notifications for completed kilometres and run summaries.
- Store run data locally on the device.

## Built with

- Ionic React and TypeScript
- Capacitor 7
- Leaflet with OpenStreetMap tiles
- Open-Meteo for weather data
- Nominatim for reverse geocoding

## Requirements

- Node.js 22.12+ and npm
- Android Studio and an Android SDK for Android builds
- macOS and Xcode for iOS builds

## Run locally

Install dependencies and start the web development server:

```bash
npm install
npm test
npm run dev
```

`npm test` runs six focused unit tests covering active-time calculations and recovery, formatting, route segments, valid GPS movement, and rejected GPS points.

## Run on Android

Build the web app, sync it to the native Android project, and open the project in Android Studio:

```bash
npm run build
npx cap sync android
npx cap open android
```

Select a connected device or emulator in Android Studio and press **Run**.

To build a debug APK from the Android project:

```bash
cd android
./gradlew assembleDebug
```

On Windows Command Prompt or PowerShell, use `gradlew.bat assembleDebug`. The APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`. A packaged debug build is also available at [`entrega/RunTrack-debug.apk`](entrega/RunTrack-debug.apk).

## Run on iOS

On macOS with Xcode installed:

```bash
npm run build
npx cap sync ios
npx cap open ios
```

## Permissions, notifications, privacy, and network

Run records are stored in the app's local storage. Captured photos are stored in the app's private data directory.

### Permissions

- **Location:** Requested when a run starts. Background location is used to keep recording the route while the screen is locked. If location access is denied, the timer can continue, but RunTrack cannot record the route or calculate distance from GPS.
- **Camera:** Requested when you take a photo. Without camera access, taking a photo is unavailable; the run itself can continue.
- **Notifications:** RunTrack checks for notification permission when a run starts and requests it if needed. On Android 13 and later, Android requires permission to show notifications. If permission is denied, the run can still be recorded, but local alerts may not be shown.

On Android, an ongoing foreground-service notification indicates that location tracking is active. RunTrack also schedules local notifications when each kilometre is completed and when a run ends.

If the app is closed during an active run, the saved time checkpoint excludes the closed interval when the run is restored. The GPS watcher restarts at a new route segment. Force-stopping the app stops GPS updates until it is opened again. Photos are kept in the app's private data directory; a photo taken before a GPS fix has no mapped location.

### Network services and privacy

Map tiles, weather, and reverse geocoding require an internet connection. OpenStreetMap tiles are used without an API key and are displayed with attribution. Loading map tiles reveals the viewed map area to the tile provider. RunTrack sends a run's first valid location to Open-Meteo for weather and Nominatim for a place name. These third-party services may be unavailable or return no result. Run records are otherwise stored locally; RunTrack does not use its own server.

## Project documentation

See [`docs/README.md`](docs/README.md) for the architecture, setup, permissions, APIs, testing notes, visual system, and development log.
