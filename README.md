[![version](https://vsmarketplacebadges.dev/version-short/JosefFriedrich.minimaschine.svg)](https://marketplace.visualstudio.com/items?itemName=JosefFriedrich.minimaschine)

Falls die Erweiterung nicht gefunden wird, folgendes in die Erweiterungssuche
eingeben: `@id:JosefFriedrich.minimaschine`

# Minimaschine für Visual Studio Code

Die Erweiterung führt die Minimaschine lokal in VS Code aus. Der VS-Code-Editor
ersetzt den Editor der Website; Assembler-, Minisprache- und Pseudocodequellen
werden in `.mia`-, `.mis`- beziehungsweise `.pseudo`-Dateien bearbeitet.
Assemblerbefehle und Minisprache-Schlüsselwörter werden hervorgehoben; die
Farben richten sich nach dem aktiven VS-Code-Theme.

## Verwendung

Eine `.mia`-, `.mis`- oder `.pseudo`-Datei im Editor öffnen und einen Befehl
über die Befehlspalette oder die Symbole in der Editor-Titelleiste ausführen.
Für `.mia`-Dateien stehen dort die beiden Assemblierbefehle zur Verfügung, für
`.mis`- und `.pseudo`-Dateien der Übersetzungsbefehl. Der aktuelle Editorinhalt
einschließlich ungespeicherter Änderungen wird verwendet.

- **Minimaschine: neue Assembler-Datei**, **Minimaschine: neue Minisprache-Datei**
  und **Minimaschine: neue Pseudocode-Datei** legen eine Datei unter dem
  eingegebenen Pfad an und öffnen sie. Die passende Endung `.mia`, `.mis`
  beziehungsweise `.pseudo` wird bei Bedarf angehängt, fehlende Ordner werden
  erstellt. Bereits vorhandene Dateien werden ohne Überschreiben geöffnet.
  Relative Pfade beziehen sich auf den ersten Arbeitsordner; ohne Arbeitsordner
  ist ein absoluter Pfad erforderlich.
- **Minimaschine: Assemblieren** löscht den Speicher, assembliert den Text und
  setzt die CPU zurück.
- **Minimaschine: Assemblieren und Speicher behalten** assembliert ohne
  vorheriges Löschen und setzt die CPU zurück.
- **Minimaschine: Übersetzen** übersetzt Pseudocode oder Minisprache in eine
  gleichnamige `.mia`-Datei. Vor dem Überschreiben einer vorhandenen Datei wird
  nachgefragt.
- **Minimaschine: Assemblertext anzeigen** öffnet den aus Pseudocode erzeugten
  Assemblertext in einem neuen ungespeicherten Dokument, ohne die Maschine zu
  verändern.

Nach erfolgreichem Assemblieren öffnen sich CPU und Speicher rechts neben dem
Quelltext untereinander, die CPU oben und der Speicher unten. Bereits geöffnete
Ansichten behalten ihre Position.
Über **Minimaschine: CPU-Darstellung öffnen** und **Minimaschine:
Speicheranzeige öffnen** lassen sie sich auch einzeln öffnen und beliebig
anordnen. Beide zeigen dieselbe Maschine; das Schließen einer Ansicht löscht
ihren Zustand nicht.

In der CPU-Ansicht stehen Ausführen, Schritt, Mikroschritt, Zurücksetzen,
Detaildarstellung, erweiterter Modus und die Abbruchschranke zur Verfügung. In
der Speicheransicht lassen sich das Anzeigeformat auswählen und einzelne
Speicherzellen ändern. Der erweiterte Modus beeinflusst auch Assemblierung und
Übersetzung. Wie beim Original ist der Mikroschritt nur in der Detaildarstellung
verfügbar. Die Abbruchschranke begrenzt die Ausführungszeit in Sekunden.

Beispiel für Assembler:

```text
LOADI 7
STORE 20
HALT
```

Beispiel für Pseudocode:

```text
programm Beispiel
var x: GANZZAHL
x = 7
endeprogramm
```

## Dokumentation

Die vollständige Dokumentation einschließlich Installation, Entwicklung, Sprachreferenzen und API ist auf der [Dokumentationsseite](https://josef-friedrich.github.io/minimaschine/) verfügbar. Die Quelldateien liegen unter [docs](https://github.com/Josef-Friedrich/minimaschine/tree/main/docs).
