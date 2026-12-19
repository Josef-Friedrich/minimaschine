# Minimaschine Java-Version

Dieses Verzeichnis enthält die aus `Minimaschine.jar` dekompilierten Java-Quellen
für die Desktop-Anwendung Minimaschine.

Das originale Archiv liegt als `lib/Minimaschine.jar` bei.

## Voraussetzungen

- Java 17 oder neuer
- Maven

## Bauen und starten

```sh
cd resources/java-version
./run.sh
```

Oder manuell:

```sh
mvn package
java -jar target/minimaschine-java-version-1.0.0.jar
```
