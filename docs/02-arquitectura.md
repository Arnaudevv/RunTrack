# 2. Arquitectura

## Estructura

- `src/App.tsx`: enrutament, estat de les sortides, persistència, permisos i integració amb els plugins natius.
- `src/pages/`: pàgines principals de la interfície.
- `src/components/`: mapa Leaflet reutilitzable.
- `src/data/`: model, formats, cronòmetre, recuperació amb checkpoint i càlcul Haversine.
- `src/services/`: serveis d'Open-Meteo i Nominatim.
- `src/theme/variables.css`: variables globals de tema i tipografia.
- `src/main.tsx`: inicialització de Ionic i React.
- `capacitor.config.ts`: configuració compartida de Capacitor.

## Tecnologies

Ionic React proporciona els components de la interfície; React Router gestiona les rutes; Vite construeix la versió web i Capacitor empaqueta Android i iOS.

## Flux de dades

L'estat de les sortides viu a `App.tsx`, es guarda a `localStorage` i baixa per props a les pàgines.
El watcher natiu s'inicia en començar o reprendre una sortida i s'atura en pausar-la o finalitzar-la.
Cada tram reprès comença amb un punt de referència nou; no es calcula distància ni es dibuixa una línia a través de la pausa.
Els punts amb precisió baixa, salts impossibles o desplaçaments insignificants s'ignoren.
Un checkpoint del temps actiu permet excloure el temps en què l'app ha estat tancada; en recuperar una sortida que estava en curs, el seguiment GPS es torna a iniciar. Les sortides pausades es mantenen en pausa.
Les fotos es guarden al `Directory.Data` del dispositiu i només la seva ruta queda al model persistit.
La pantalla d'inici s'oculta després de dos segons com a mínim i quan el logotip està carregat.
