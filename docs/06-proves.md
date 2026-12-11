# 6. Proves i verificació

## Proves unitàries

Executar amb:

```bash
npm test
```

La suite conté sis proves focalitzades en:

- Temps actiu, incloent-hi pauses en curs.
- Recuperació del temps després de tancar l'app mitjançant un checkpoint.
- Format de temps, distància i ritme.
- Separació de trams quan es reprèn una sortida.
- Càlcul de moviment GPS vàlid.
- Rebuig de salts impossibles i punts pràcticament duplicats.

## Build i empaquetatge Android

Les comprovacions del projecte són:

```bash
npm run build
npx cap sync android
```

Per generar l'APK de depuració:

```powershell
cd android
.\gradlew.bat assembleDebug
```

El build web, la sincronització Capacitor i el build Android es completen correctament. L'APK per a proves i demostracions és `entrega/RunTrack-debug.apk`; no és una build release signada.

## Verificació funcional

La versió final s'ha revisat amb l'app en funcionament. Els fluxos principals inclouen el control de sortides, el seguiment GPS, la càmera, la persistència local, l'Historial, l'eliminació amb confirmació, el Resum i les notificacions.
