# Estils

## Sistema visual

RunTrack usa exclusivament els tokens definits a `src/theme/variables.css`.
No s'han creat colors, radis ni tipus de lletra fora d'aquest fitxer.

## Conveni de noms

- Classes amb prefix del component: `run-content`, `history-intro`, `summary-intro`.
- Elements compartits: `eyebrow`, `empty-state`.
- Modificadors d'estat amb el prefix `is-`.
- Cada pàgina té el seu CSS propi i hi ha `src/App.css` per als elements compartits.

## Components

- Barra inferior Ionic: superfície fosca, text secundari i accent taronja per a la pestanya activa.
- Targetes i estats buits: superfície, vora fina i cantonades mitjanes.
- Títols i numeració gran: Poppins en pesos 700 i 600.
- El mapa utilitza rajoles raster estàndard d'OpenStreetMap, amb atribució visible.
- El traç actiu s'actualitza sobre una polilínia persistent i el mapa invalida la mida en actualitzar-se per reduir problemes de renderització.
- El mapa actiu només recentra quan el darrer punt surt dels límits visibles; els mapes de l'historial ajusten el zoom a tota la ruta.
- El títol de la sortida activa és blanc per garantir el contrast amb la superfície fosca.
- Pausar/Reprendre i Aturar són botons grans, en dues columnes de la mateixa amplada; Pausar/Reprendre va a l'esquerra i Aturar a la dreta.
- La pantalla inicial de càrrega utilitza el gris `--color-surface-2`, el logotip i el nom RunTrack en blanc amb Poppins.
- Les capçaleres posen el títol a l'esquerra i `app-header-logo.png` a la dreta, conservant la transparència del PNG.
