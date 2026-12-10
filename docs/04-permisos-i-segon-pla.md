# 4. Permisos i segon pla

## Android

- S'utilitzen permisos de ubicació fina i aproximada.
- S'utilitzen ubicació en segon pla i servei en primer pla de tipus ubicació.
- S'utilitza el permís de notificacions per a Android 13 i versions posteriors.
- `android.useLegacyBridge` està activat per mantenir millor les actualitzacions en segon pla.
- La notificació permanent indica que RunTrack està gravant la ruta.

## iOS

- `NSLocationWhenInUseUsageDescription` explica l'ús de la ubicació davant.
- `NSLocationAlwaysAndWhenInUseUsageDescription` explica la continuïtat amb pantalla bloquejada.
- `UIBackgroundModes` inclou el mode `location`.

## Permisos i degradació

Els permisos de ubicació i notificacions es demanen quan l'usuari prem Iniciar.
Si es denega la ubicació, la sortida continua amb temps però sense ruta ni distància.
Si es denegen les notificacions, la gravació continua sense avisos locals.

## Límit conegut

Si l'usuari mata l'app des del gestor de tasques, l'enregistrament s'atura i no es pot reprendre automàticament.
