# 5. APIs

## Open-Meteo

S'obté temperatura, velocitat del vent i codi meteorològic actual per les coordenades del primer punt GPS vàlid de la sortida.
Si no hi ha connexió o la resposta falla, es conserva un valor de temps buit.

## Nominatim

S'efectua una sola geocodificació inversa per sortida amb `accept-language=ca`.
Si falla, el nom queda «Sortida sense nom».

Les coordenades de la sortida s'envien a aquests serveis per obtenir el temps i el nom de la ubicació. Les dades de les sortides no s'envien a un servidor propi.
Les peticions es fan des del dispositiu i depenen de la disponibilitat i les condicions d'ús dels serveis.

## OpenStreetMap

Les rajoles provenen de `tile.openstreetmap.org` i inclouen l'atribució visible d'OpenStreetMap.
No cal una clau d'API ni s'ha afegit cap dependència. Cal connexió a internet i respectar la política d'ús de les rajoles d'OpenStreetMap.
Les peticions de rajoles permeten al proveïdor inferir la zona del mapa que s'està consultant.
