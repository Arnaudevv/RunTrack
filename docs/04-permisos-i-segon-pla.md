# 4. Permisos i segon pla

## Android

- S'utilitzen permisos de ubicació fina i aproximada.
- S'utilitzen ubicació en segon pla i servei en primer pla de tipus ubicació.
- S'utilitza el permís de notificacions a Android 13 i versions posteriors.
- S'utilitza el permís de càmera quan es captura una foto.
- `android.useLegacyBridge` està activat per mantenir millor les actualitzacions en segon pla.
- La notificació permanent indica que RunTrack està gravant la ruta.

## iOS

- `NSLocationWhenInUseUsageDescription` explica l'ús de la ubicació davant.
- `NSLocationAlwaysAndWhenInUseUsageDescription` explica la continuïtat amb pantalla bloquejada.
- `NSCameraUsageDescription` explica l'ús de la càmera.
- `UIBackgroundModes` inclou el mode `location`.

## Permisos i degradació

El permís de ubicació es demana en iniciar o reprendre el seguiment. El watcher s'atura en pausar o finalitzar una sortida.
El permís de notificacions es comprova en iniciar una sortida i se sol·licita si cal; és opcional i no bloqueja la ubicació ni el cronòmetre.
La càmera demana permís quan l'usuari intenta fer una foto.
Si es denega la ubicació, la sortida continua amb temps però sense ruta ni distància.
Si es denegen les notificacions, la gravació continua sense avisos locals.
En recuperar una sortida que estava en curs, l'app reinicia el watcher i comença un tram nou per no connectar visualment punts separats per un tancament. Les sortides pausades es mantenen en pausa.
Un checkpoint del temps actiu evita comptar el temps en què l'app ha estat tancada, sempre que el checkpoint s'hagi desat abans del tancament.

## Límit conegut

Si l'usuari força l'aturada de l'app des dels ajustos del sistema, el GPS no registra ubicacions mentre l'app és aturada. En tornar-la a obrir, una sortida en curs recupera el watcher en un tram nou; el checkpoint exclou el temps tancat que no s'ha pogut comptabilitzar.
