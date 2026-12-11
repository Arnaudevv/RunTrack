# Registre final de desenvolupament

## Resultat

RunTrack és una aplicació mòbil Ionic, React i Capacitor per enregistrar sortides de córrer. La interfície és en català i les dades de les sortides es conserven localment al dispositiu.

## Funcionalitats implementades

- Inici, pausa, represa i finalització d'una sortida, amb càlcul del temps actiu.
- Seguiment GPS amb la pantalla bloquejada, filtratge de punts imprecisos i separació dels trams en reprendre o recuperar una sortida.
- Recuperació d'una sortida que estava en curs després de reobrir l'app, mantenint les sortides pausades en pausa i excloent el període de tancament del temps actiu.
- Captura i emmagatzematge privat de fotos, amb posició GPS quan n'hi ha una de disponible.
- Mapa Leaflet amb rajoles d'OpenStreetMap, traç de la ruta i marcadors de fotos.
- Historial amb detalls de la sortida i eliminació amb confirmació.
- Resum de distància, temps i ritmes.
- Meteorologia amb Open-Meteo, noms de lloc amb Nominatim i notificacions locals opcionals.
- Pantalla inicial, icona de l'aplicació, logotips a les capçaleres i tema visual amb Poppins.
- README en anglès i documentació tècnica en català.

## Validació de la versió

- Sis proves unitàries aprovades amb `npm test`.
- Build TypeScript i web aprovat amb `npm run build`.
- Projecte Android sincronitzat amb `npx cap sync android`.
- APK de depuració generada correctament amb `assembleDebug`.
- Funcionament general de l'aplicació confirmat en dispositiu.

L'APK per instal·lar i demostrar l'aplicació és [`entrega/RunTrack-debug.apk`](../entrega/RunTrack-debug.apk). És una build de depuració; per publicar-la a una botiga cal generar una build release signada.
