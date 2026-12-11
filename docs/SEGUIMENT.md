# Registre de desenvolupament i decisions

## Resultat final

RunTrack és una aplicació mòbil feta amb Ionic, React, TypeScript i Capacitor. Permet enregistrar sortides de córrer, consultar-ne l'historial i veure'n estadístiques. La interfície és en català; el README principal és en anglès i la documentació tècnica és en català.

La versió final inclou les funcionalitats descrites en aquest registre i ha estat confirmada com a operativa en dispositiu. L'APK de depuració per a instal·lació i demostració és `entrega/RunTrack-debug.apk`.

## Fase 0 — Abast i decisions de base

- Es va definir una aplicació mòbil amb tres seccions principals: Córrer, Historial i Resum.
- Es va escollir Ionic React amb TypeScript i Capacitor per compartir la interfície i la lògica entre plataformes mòbils.
- Es va mantenir React Router 5, que és la versió compatible amb la integració `@ionic/react-router@8` utilitzada al projecte.
- Es va escollir `localStorage` per desar les sortides al mateix dispositiu i permetre recuperar l'estat sense un servidor propi.
- Es va acordar una interfície en català, una documentació tècnica en català i un README principal en anglès.
- Es va adoptar un tema fosc i la tipografia Poppins, seguint les referències visuals proporcionades.

## Fase 1 — Estructura i navegació

- Es va inicialitzar el projecte Ionic amb React i TypeScript.
- Es van crear les pàgines Córrer, Historial i Resum, connectades amb una barra de navegació inferior.
- Es va configurar Capacitor per empaquetar el projecte web com a aplicació mòbil.
- Es van separar les pàgines, els components reutilitzables, les dades i els serveis externs en directoris propis.

## Fase 2 — Sistema visual

- Es van definir tokens per als colors, les superfícies, els radis, la tipografia i les mides a `src/theme/variables.css`.
- Es va aplicar el tema fosc, Poppins i un accent taronja a les tres pàgines.
- Es van crear estils compartits i fulls d'estils específics per a cada pàgina.
- Es van ajustar el contrast dels títols, la jerarquia tipogràfica, les targetes i els botons de l'acció principal.

## Fase 3 — Sortides i cronòmetre

- Es va definir el model `Run`, amb estat, marques de temps, distància, punts GPS, fotos, meteorologia i notificacions de quilòmetres.
- Es van implementar les accions d'iniciar, pausar, reprendre i finalitzar una sortida.
- Es limita l'app a una sola sortida no finalitzada per evitar sessions simultànies que comparteixin el mateix seguiment GPS.
- El temps actiu es calcula restant les pauses acumulades i, si la sortida està en pausa, també la pausa actual.
- Les sortides es desen localment perquè l'Historial i el Resum puguin consultar les mateixes dades.
- El Resum calcula el nombre de sortides, la distància total, el temps actiu total, el ritme mitjà i el millor ritme.

## Fase 4 — Seguiment GPS i notificacions

- Es va integrar `@capacitor-community/background-geolocation` per mantenir el seguiment amb la pantalla bloquejada.
- Es va configurar la notificació persistent del servei de localització a Android.
- Es van afegir els permisos de localització d'Android i les descripcions i el mode de localització en segon pla d'iOS.
- Els punts amb precisió pitjor de 30 metres, els salts superiors a 15 m/s i els desplaçaments insignificants no s'incorporen a la ruta.
- Si la ubicació es denega o no està disponible, el cronòmetre pot continuar; l'app informa que no disposa de ruta ni de distància GPS.
- Es va integrar `@capacitor/local-notifications` per avisar en completar quilòmetres i en finalitzar una sortida.
- Les notificacions són opcionals: els errors o la denegació no impedeixen iniciar el seguiment GPS.
- A Android 13 i versions posteriors, l'app sol·licita el permís de notificacions quan s'inicia una sortida.
- Quan l'app es força a aturar, el sistema deixa d'enviar ubicacions fins que es torna a obrir.

## Fase 5 — Càmera i fotos

- Es va integrar el plugin de càmera de Capacitor i es demana permís en el moment de capturar una foto.
- Les fotos es desen a l'espai privat de l'app amb `Filesystem` i al model només se'n conserva la ruta local.
- Cada foto guarda l'hora i la darrera posició GPS disponible; si encara no hi ha cap punt GPS, la foto es conserva sense marcador de mapa.
- Es va crear la carpeta de fotos durant l'escriptura recursiva per evitar errors quan es desa la primera imatge.
- L'Historial recupera l'URI local de cada imatge i el converteix perquè es pugui mostrar dins de l'app.

## Fase 6 — Mapes i estabilitat del traç

- Es va integrar Leaflet per mostrar el traç de la sortida i els marcadors de les fotos.
- Inicialment es va provar CARTO dark per obtenir un mapa més minimalista. En mostrar un requisit de clau d'API, es va substituir per les rajoles estàndard d'OpenStreetMap, que no necessiten aquesta clau.
- El mapa conserva les polilínies i n'actualitza les coordenades quan arriben punts nous, en lloc d'eliminar-les i recrear-les a cada actualització.
- El mapa actiu només es desplaça quan el punt surt de la zona visible; així s'evita reajustar la vista i parpellejar amb cada posició.
- Els mapes de l'Historial ajusten la vista a la ruta completa.
- Es van separar visualment els trams d'una sortida perquè la línia no connecti punts enregistrats abans i després d'una pausa o d'un tancament de l'app.
- Es va mantenir l'atribució d'OpenStreetMap i es va documentar que les rajoles necessiten connexió a internet.
- En l'abast de la revisió final es va excloure expressament modificar la neteja del cicle de vida Leaflet; els canvis del mapa es van centrar en l'estabilitat del traç i la separació dels trams.

## Fase 7 — Meteorologia i noms de lloc

- Open-Meteo proporciona temperatura, vent i codi meteorològic a partir del primer punt GPS vàlid.
- Nominatim fa una geocodificació inversa per sortida i retorna un nom de lloc en català quan n'hi ha.
- Si un servei no respon o no hi ha connexió, la sortida continua funcionant amb els valors disponibles.
- La pantalla de Córrer diferencia entre esperar una ubicació, carregar la meteorologia i no disposar de dades.
- Es va documentar que aquestes peticions s'envien als serveis externs i que l'app no té un servidor propi.

## Fase 8 — Historial i eliminació

- Les sortides finalitzades es mostren en targetes ordenades de més recent a més antiga, amb data, distància, temps, ritme i meteorologia quan està disponible.
- En expandir una targeta es mostren el mapa, el traç de la ruta i les fotos.
- Les sortides actives no es poden eliminar; així s'evita esborrar una sessió mentre encara s'està enregistrant.
- En expandir una sortida finalitzada apareix un botó vermell d'eliminació a tota l'amplada, separat 12 píxels del contingut.
- Abans d'esborrar, es mostra un diàleg de confirmació amb accions per cancel·lar o confirmar.
- En confirmar, s'elimina la sortida de l'Historial i també s'intenten esborrar els fitxers de les fotos; si algun fitxer no es pot eliminar, l'app ho comunica.
- Es van afegir interaccions de teclat i accessibilitat: estat `aria-expanded`, control del focus al diàleg, retorn del focus en cancel·lar i tancament amb Escape.

## Fase 9 — Pantalla inicial i recursos visuals

- Es va afegir una pantalla de càrrega amb el fons gris principal, el logotip centrat i el nom RunTrack en blanc amb Poppins.
- La pantalla roman visible almenys dos segons i també espera que el logotip s'hagi carregat.
- Els títols de les pàgines apareixen a l'esquerra de les capçaleres i el logotip transparent a la dreta.
- Es va substituir la primera composició d'icona per l'asset específic `src/assets/app-icon.jpeg`, centrat sense deformar-lo.
- Les capçaleres utilitzen `src/assets/app-header-logo.png`.
- Es van regenerar els recursos natius de les icones i es va actualitzar el color del navegador al fons del tema.

## Fase 10 — Recuperació i acabats

- En pausar una sortida s'atura el watcher GPS. En reprendre-la, el primer punt és una referència nova i inicia un segment separat.
- Un checkpoint del temps actiu s'actualitza periòdicament. En recuperar una sortida que estava en curs, el temps transcorregut mentre l'app era tancada no s'afegeix al temps actiu.
- Les sortides que estaven pausades continuen pausades en reobrir l'app.
- Es va serialitzar la coordinació de permisos de notificacions i ubicació perquè una denegació de notificacions no bloquegi el GPS.
- Els errors en programar notificacions s'informen sense interrompre l'enregistrament.
- Es va corregir el temps actiu de les sortides pausades que apareix a l'Historial.
- Es va eliminar un càlcul de ritme mitjà que no s'utilitzava.
- Es va ajustar el test Android de context perquè comprovi l'identificador correcte de l'aplicació: `com.runtrack.app`.

## Fase 11 — Proves, documentació i APK

- Es van afegir sis proves unitàries per als càlculs de temps, els checkpoints, els formats i el filtratge de punts GPS.
- `npm test` executa correctament les sis proves.
- `npm run build` completa la comprovació de TypeScript i el build web.
- `npx cap sync android` sincronitza els recursos web i els plugins natius amb Android.
- `assembleDebug` genera l'APK d'Android a `android/app/build/outputs/apk/debug/app-debug.apk`.
- La còpia de demostració es desa a `entrega/RunTrack-debug.apk`.
- Es va redactar el README en anglès i es va organitzar la documentació tècnica en català sobre requisits, arquitectura, instal·lació, permisos, APIs, proves, estils i aquest registre.
- Es van afegir al README les tres captures de pantalla de l'app a l'inici perquè les pàgines Córrer, Historial i Resum es vegin de seguida.

## Decisions de lliurament

- La persistència és local i no requereix un compte ni un servidor propi; les úniques dades que surten del dispositiu són les necessàries per consultar serveis de mapa, meteorologia i geocodificació.
- OpenStreetMap es manté com a proveïdor de rajoles perquè permet mostrar el mapa sense una clau d'API.
- Les notificacions no són un requisit per enregistrar una sortida i, per tant, una denegació no interromp el seguiment.
- La compilació lliurada és una APK de depuració adequada per instal·lar i demostrar l'app. Una publicació a una botiga es faria amb una build release signada.
