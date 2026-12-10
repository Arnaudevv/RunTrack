# 6. Proves

## Proves de verificació inicial

- Instal·lació correcta amb npm.
- Compilació TypeScript i build Vite.
- Renderitzat de `/run`, `/history` i `/summary`.
- Redirecció de `/` a `/run`.
- Navegació inferior visible amb les tres etiquetes.
- Generació o sincronització correcta de les plataformes Capacitor disponibles.

## Resultats de build

- Build web: aprovat.
- Sincronització Android i iOS: aprovada en Windows.
- APK debug: aprovat i disponible a `entrega/RunTrack-debug.apk`.
- Compilació iOS: pendent a macOS amb Xcode i CocoaPods.
- Després de les correccions de fotos i controls, build web: aprovat; sincronització Android: aprovada.
- Amb el logo a les capçaleres i com a icona, build Android debug: aprovat; sincronització Android/iOS: aprovada. La compilació iOS continua pendent de macOS amb Xcode.
- Després de substituir la icona i el PNG de capçalera pels nous adjunts, build web i Android debug: aprovats.
- Amb l'eliminació de sortides, build web i Android debug: aprovats.

## Proves al mòbil pendent de confirmar

- [Pendent] Iniciar, pausar, reprendre i aturar una sortida.
- [Pendent] Bloquejar la pantalla cinc minuts i comprovar temps i ruta.
- [Pendent] Denegar ubicació i càmera sense bloqueig de l'app.
- [Pendent] Fer foto i reprendre sense perdre la sortida.
- [Pendent] Confirmar que les fotos guardades es carreguen a l'Historial des de `Directory.Data`.
- [Pendent] Verificar notificació per quilòmetre i resum final.
- [Pendent] Expandir una sortida i veure mapa i foto.
- [Pendent] Reinstal·lar la versió sincronitzada i verificar que la foto es mostra a l'Historial.
- [Pendent] Verificar al dispositiu el contrast del títol i la mida/posició dels botons Pausar i Aturar.
- [Pendent] Confirmar que la pantalla de càrrega dura almenys dos segons i es retira quan el logotip està carregat.
- [Pendent] Verificar el logotip a les tres capçaleres i la icona del launcher després d'instal·lar l'APK actualitzat.
- [Pendent] Confirmar al launcher del mòbil que el símbol de l'icona nova queda centrat.
- [Pendent] Expandir una sortida finalitzada, cancel·lar l'eliminació i verificar que no canvia.
- [Pendent] Confirmar l'eliminació d'una sortida i verificar que desapareix l'entrada i les seves fotos.
