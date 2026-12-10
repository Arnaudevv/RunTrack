# 2. Arquitectura

## Estructura

- `src/App.tsx`: enrutament i pestanyes principals.
- `src/pages/`: pàgines principals de la interfície.
- `src/components/`: mapa Leaflet reutilitzable.
- `src/data/`: model, formats, cronòmetre i càlcul Haversine.
- `src/services/`: serveis d'Open-Meteo i Nominatim.
- `src/theme/variables.css`: variables globals de tema i tipografia.
- `src/main.tsx`: inicialització de Ionic i React.
- `capacitor.config.ts`: configuració compartida de Capacitor.

## Tecnologies

Ionic React proporciona els components de la interfície; React Router gestiona les rutes; Vite construeix la versió web i Capacitor empaqueta Android i iOS.

## Flux de dades

L'estat dels sortides viu a `App.tsx`, es guarda a `localStorage` i baixa per props a les pàgines.
El watcher natiu afegeix punts al sortir una ubicació; els punts amb poca precisió o salts impossibles s'ignoren.
Les fotos es guarden al Directory.Data del dispositiu i només la ruta queda al model persistit.
