# 5. APIs

## Open-Meteo

S'obté temperatura, vent i codi meteorològic a la primera ubicació de la sortida.
Si no hi ha connexió o la resposta falla, es conserva un valor de temps buit.

## Nominatim

S'efectua una sola geocodificació inversa per sortida amb `accept-language=ca`.
Si falla, el nom queda «Sortida sense nom».

## OpenStreetMap

Les rajoles del mapa provenen de `tile.openstreetmap.org` i inclouen l'atribució visible.
