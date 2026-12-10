# 3. Instal·lació i build

## Requisits

- Node.js i npm.
- Android Studio per a Android.
- Xcode i macOS per a iOS.

## Instal·lació

```bash
npm install
```

## Desenvolupament web

```bash
npm run dev
```

## Build web

```bash
npm run build
npm run preview
```

## Capacitor

```bash
npx cap sync
npx cap open android
npx cap open ios
```

## APK debug

Amb l'SDK d'Android configurat:

```powershell
npx cap sync android
cd android
.\gradlew.bat assembleDebug
```

L'APK final queda a `android/app/build/outputs/apk/debug/app-debug.apk`.
La còpia entregable és `entrega/RunTrack-debug.apk`.

La icona de l'aplicació s'obté de `src/assets/app-icon.jpeg`; els recursos Android i iOS es generen centrats a partir d'aquesta imatge. Les capçaleres utilitzen `src/assets/app-header-logo.png`.
