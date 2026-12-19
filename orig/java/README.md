# Minimaschine Java Version

This directory contains the Java sources for the original Minimaschine desktop
application. The sources were decompiled from `lib/Minimaschine.jar`, and the
compiled application is also available as
`target/minimaschine-java-version-1.0.0.jar`.

The source files are located in `src/main/java/`.

## Requirements

- Java 17 or newer
- Maven

## Build and run

From this directory, use the provided launcher:

```sh
./run.sh
```

The script changes to the project directory, builds the Maven package, and
starts the application.

To build and run it manually:

```sh
mvn package
java -jar target/minimaschine-java-version-1.0.0.jar
```
