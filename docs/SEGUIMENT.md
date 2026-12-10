# Seguiment

## Fase 0 — Comprensió inicial

- [IA] Interpretació: RunTrack serà una app mòbil Ionic, React i Capacitor per enregistrar sortides amb temps, ruta i fotos.
- [IA] Restriccions assumides: català a la interfície i documentació, identificadors en anglès, dependències i hooks exclusivament de la llista aprovada.
- [Alumne] Pendent de confirmar per l'alumne.

## Fase 1 — Esquelet inicial

- [IA] S'ha creat un projecte Ionic amb React i TypeScript i tres pàgines buides.
- [IA] S'ha configurat la navegació inferior amb les pestanyes Córrer, Historial i Resum.
- [IA] S'ha inicialitzat Capacitor per a Android i iOS.
- [IA] S'ha verificat que el build web compila i que `npx cap sync` sincronitza el projecte Android.
- [IA] S'ha descartat React Router v6 perquè `@ionic/react-router@8` és incompatible amb aquesta versió i trenca la compilació.
- [Alumne] Pendent de confirmar per l'alumne.

Decisions:
- Es manté un tema fosc únic i Poppins, segons la captura de referència i els tokens aprovats.
- La persistència serà `localStorage` perquè és el patró de referència i facilita la recuperació de la sortida activa.
- Android i iOS comparteixen un únic codi; iOS no pot compilar-se en aquest entorn Windows.

## Fase 2 — Sistema d’estils

- [IA] S'han escrit tots els tokens aprovats a `src/theme/variables.css`.
- [IA] S'ha creat CSS compartit i CSS específic per a les tres pàgines.
- [IA] S'ha aplicat el tema fosc i Poppins a l'esquelet sense degradats, ombres ni efectes decoratius.
- [Alumne] Pendent de confirmar per l'alumne.

## Fase 3 — Cronòmetre i estat de sortides

- [IA] S'ha creat el model de dades `Run`, el càlcul del temps actiu i els formats de temps, distància i ritme.
- [IA] S'ha implementat inici, pausa, reprise i aturada de sortides amb persistència a `localStorage`.
- [IA] El temps actiu exclou pauses acumulades i pausa actual mitjançant marques ISO.
- [Alumne] Ha decidit deixar distància i mapa a zero fins a la Fase 4.

## Fase 4 — Segon pla i notificacions

- [IA] S'han integrat `@capacitor-community/background-geolocation` i `@capacitor/local-notifications`.
- [IA] S'ha verificat que el plugin de ubicació és compatible amb Capacitor 7 i s'ha utilitzat la versió v1.3.2.
- [IA] S'han filtrat ubicacions amb precisió superior a 30 m i salts superiors a 15 m/s.
- [IA] S'han configurat els permisos natius d'Android i iOS.
- [IA] S'ha documentat que matar l'app des del gestor atura l'enregistrament.

## Fase 5 — Càmera i mapa

- [IA] S'ha integrat càmera i emmagatzematge persistent de fotos.
- [IA] Les fotos guarden la posició de l'últim punt i la hora actual.
- [IA] S'ha incorporat Leaflet amb rajoles d'OpenStreetMap i ruta en taronja.

## Fase 6 — Historial, Resum i APIs

- [IA] S'ha implementat l'expansió local de targetes a l'Historial.
- [IA] S'han afegit fotos i marcadors de fotos al mapa de cada sortida.
- [IA] S'han calculat totals i millor ritme al Resum amb `useMemo`.
- [IA] S'han integrat Open-Meteo i una geocodificació inversa única amb Nominatim.

## Fase 7 — Revisió i APK

- [IA] S'ha completat la documentació funcional i d'arquitectura.
- [IA] S'ha generat el build web i sincronitzat Android.
- [IA] S'ha resolt la ruta local de l'Android SDK i s'ha generat l'APK debug.
- [IA] L'APK entregable es troba a `entrega/RunTrack-debug.apk`.
- [Alumne] Pendent de provar en dispositiu real i confirmar els resultats de `06-proves.md`.

### Correccions posteriors a les proves al mòbil

- [Alumne] Ha provat la càmera al dispositiu i ha observat que la captura es feia, però l'app mostrava un error en acabar.
- [IA] Els logs d'Android han confirmat que el permís i la captura funcionaven; fallava `Filesystem.writeFile` amb `OS-PLUG-FILE-0011` perquè no existia la carpeta `photos/`.
- [IA] S'ha activat `recursive: true` en l'escriptura del fitxer i s'ha canviat el missatge d'error per mostrar la causa real.
- [IA] S'ha corregit la lectura de fotos de l'Historial: obté l'URI del fitxer amb `Filesystem.getUri` dins de `Directory.Data` i el converteix amb `Capacitor.convertFileSrc`.
- [IA] S'ha millorat el contrast del títol de la sortida a blanc.
- [IA] S'han fet més grans els controls Pausar/Reprendre i Aturar; comparteixen l'amplada disponible, amb Pausar/Reprendre a l'esquerra i Aturar a la dreta.
- [IA] El build web ha passat després d'aquestes correccions i s'ha sincronitzat Android.
- [Alumne] Pendent de tornar a instal·lar i provar les fotos a l'Historial i l'aspecte dels controls al mòbil.

## Canvi d'estil i estabilitat del mapa

- [Alumne] Ha demanat una aparença del mapa més minimalista i ha informat que el mapa actiu sovint es dibuixa a trossos.
- [IA] S'ha canviat la capa base a CARTO dark, mantenint Leaflet i sense afegir dependències.
- [IA] S'ha canviat el traç perquè la polilínia persistent actualitzi els seus punts sense eliminar-la i recrear-la a cada ubicació.
- [IA] El mapa actiu invalida la mida i només es desplaça quan el punt surt de la vista; l'historial manté l'ajust als límits de la ruta.
- [IA] S'ha corregit el filtre perquè un salt impossible no s'afegeixi a la ruta visual.
- [Alumne] Pendent de verificar l'aspecte i el traç en un dispositiu real.

## Retorn a les rajoles estàndard

- [Alumne] Ha informat que la capa CARTO mostra un requisit de clau d'API i ha demanat tornar a l'estil anterior, mantenint la millora del traç.
- [IA] S'ha restaurat la capa `tile.openstreetmap.org` sense clau d'API.
- [IA] S'han mantingut la polilínia persistent, el recentrat només quan cal i el rebuig dels salts impossibles.
- [IA] El build web i la sincronització Android han acabat correctament.
- [Alumne] Pendent de validar al mòbil que les rajoles carreguen i el traç actiu es manté estable.

## Pantalla inicial de càrrega

- [Alumne] Ha demanat una pantalla d'inici amb el logotip RunTrack, fons gris i nom de l'app en blanc amb Poppins.
- [IA] S'ha afegit el logotip a `src/assets` i una capa superposada, sense canviar les rutes ni la inicialització de les pàgines.
- [IA] La capa es manté almenys dos segons i també espera que el logotip carregui; es retira quan es compleixen ambdues condicions.
- [IA] S'ha utilitzat `--color-surface-2` com a gris de fons i Poppins 700 per al nom.
- [Alumne] Pendent de verificar la durada i aparença en mòbil real.

## Logotip a les capçaleres i icona de l'app

- [Alumne] Ha demanat mostrar el títol de cada pàgina a l'esquerra i el logo sense nom a la dreta, i utilitzar la imatge adjunta com a icona de l'app.
- [IA] S'ha afegit la imatge de capçalera a Córrer, Historial i Resum, respectant la transparència del PNG.
- [IA] S'han regenerat els recursos d'icona Android i iOS amb l'asset adjunt, centrat i sense deformar.
- [IA] El build web, la sincronització Capacitor i el build APK Android han acabat correctament.
- [IA] S'ha actualitzat `entrega/RunTrack-debug.apk` amb els nous recursos.
- [Alumne] Pendent de comprovar visualment les capçaleres i la icona instal·lada en dispositiu.

### Substitució dels recursos visuals

- [Alumne] Ha indicat que la composició anterior no quedava bé i ha adjuntat fitxers separats per a la icona i la capçalera.
- [IA] La icona Android/iOS ara es genera des de `app-icon.jpeg`, centrant i mantenint la proporció a cada mida.
- [IA] Les capçaleres ara utilitzen `logo.png`, amb el fons transparent original.
- [IA] El build web i el build APK Android han acabat correctament; s'ha actualitzat l'APK d'entrega.
- [Alumne] Pendent de validar visualment el launcher i les capçaleres al dispositiu.

## Eliminació de sortides de l'Historial

- [Alumne] Ha demanat eliminar sortides des de la targeta, amb botó vermell i confirmació o cancel·lació en un modal.
- [Alumne] Ha decidit conservar l'expansió actual amb mapa i fotos, i afegir el botó Borrar a sota.
- [IA] En expandir una sortida finalitzada, es mostra el botó Borrar a tota l'amplada, amb 12 px de separació.
- [IA] El modal permet confirmar o cancel·lar; confirmar elimina la sortida i també intenta esborrar-ne les fotos locals.
- [IA] Les sortides actives no es poden eliminar perquè l'enregistrament continua actiu.
- [IA] Els builds web i Android han passat i s'ha generat una nova APK; verificació manual pendent.
