[![version](https://vsmarketplacebadges.dev/version-short/JosefFriedrich.minimaschine.svg)](https://marketplace.visualstudio.com/items?itemName=JosefFriedrich.minimaschine)
[![npm](https://img.shields.io/npm/v/minimaschine.svg)](https://npmjs.com/package/minimaschine)

<p align="center">
  <img src="packages/vsce/media/logo.png" alt="Minimaschine-Logo" width="256">
</p>

Dies ist eine Reimplementierung der
[Minimaschine](https://schule.awiedemann.de/minimaschine.html) von [Albert
Wiedemann](https://www.awiedemann.de/) in
[Typescript](https://www.typescriptlang.org/).

Das Projekt wird von Josef Friedrich, Fachschaftsleiter für Informatik am
[Pirckheimer-Gymnasium](https://pirckheimer-gymnasium.de/), betreut und wurde mit
Hilfe des KI-Agenten [Copilot](https://copilot.com/) erstellt.

Das Projekt befindet sich momentan im Aufbau. Es gibt bereits eine [Visual
Studio Code
Extension](https://marketplace.visualstudio.com/items?itemName=JosefFriedrich.minimaschine)
und das bisherige [npm-Paket](https://www.npmjs.com/package/minimaschine).
Dieses wird nicht weiter veröffentlicht. Das neue Paket `@minimaschine/core-ng`
ist zunächst ein Platzhalter und enthält noch keine Maschinenfunktionen.

Das Repository ist ein pnpm-Workspace: Die Extension liegt in
`packages/vsce`, die Kernbibliothek in `packages/core`, das
Kommandozeilenwerkzeug in `packages/cli` und der Platzhalter in
`packages/core-ng`.

Um das Original möglichst genau nachzubilden, befinden sich im Projekt der
[decompilierte und lauffähige Source-Code der aktuellen
Java-Version](https://github.com/Josef-Friedrich/minimaschine/tree/main/orig/java),
eine [ältere Java-Version
](https://github.com/Josef-Friedrich/minimaschine/tree/main/orig/java-older)
sowie der [originale Javascript
Code](https://github.com/Josef-Friedrich/minimaschine/tree/main/orig/web) der
von Albert Wiedemann erstellten
[Webversion](https://schule.awiedemann.de/Minimaschine/Minimaschine.html).

Eine sehr [schöne Webversion](https://eingoldfish.github.io/minimaschine/) der
Minimaschine hat [eingoldfish](https://github.com/eingoldfish) mit Hilfe der KI
[Claude](https://claude.com) erstellt.
[Hier](https://github.com/eingoldfish/minimaschine) kommt [CodeMirror
6](https://codemirror.net/) als Editor zum Einsatz.

## Visual Studio Code Extension

Falls die Erweiterung nicht gefunden wird, folgendes in die Erweiterungssuche
eingeben: `@id:JosefFriedrich.minimaschine`

## Dokumentation

Die vollständige Dokumentation einschließlich Installation, Entwicklung,
Sprachreferenzen und API ist auf der
[Dokumentationsseite](https://josef-friedrich.github.io/minimaschine/)
verfügbar. Die Quelldateien liegen unter
[docs](https://github.com/Josef-Friedrich/minimaschine/tree/main/docs).
