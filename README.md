# Minimaschine für Visual Studio Code

Die Erweiterung führt die Minimaschine lokal in VS Code aus. Der VS-Code-Editor ersetzt den Editor der Website; Quelltexte werden als `.mia`-Dateien bearbeitet.

## Verwendung

Eine `.mia`-Datei im Editor öffnen und einen Befehl über die Befehlspalette ausführen. Der aktuelle Editorinhalt einschließlich ungespeicherter Änderungen wird verwendet.

- **Minimaschine: Assemblieren** löscht den Speicher, assembliert den Text und setzt die CPU zurück.
- **Minimaschine: Assemblieren und Speicher behalten** assembliert ohne vorheriges Löschen und setzt die CPU zurück.
- **Minimaschine: Übersetzen** übersetzt Pseudocode, löscht den Speicher, assembliert das Ergebnis und setzt die CPU zurück.
- **Minimaschine: Assemblertext anzeigen** öffnet den aus Pseudocode erzeugten Assemblertext in einem neuen ungespeicherten Dokument, ohne die Maschine zu verändern.

Nach erfolgreichem Laden öffnen sich CPU und Speicher in getrennten Editor-Tabs. Über **Minimaschine: CPU-Darstellung öffnen** und **Minimaschine: Speicheranzeige öffnen** lassen sie sich auch einzeln öffnen und beliebig anordnen. Beide zeigen dieselbe Maschine; das Schließen einer Ansicht löscht ihren Zustand nicht.

In der CPU-Ansicht stehen Ausführen, Schritt, Mikroschritt, Zurücksetzen, Detaildarstellung, erweiterter Modus und die Abbruchschranke zur Verfügung. In der Speicheransicht lassen sich das Anzeigeformat auswählen und einzelne Speicherzellen ändern. Der erweiterte Modus beeinflusst auch Assemblierung und Übersetzung. Wie beim Original ist der Mikroschritt nur in der Detaildarstellung verfügbar. Die Abbruchschranke begrenzt die Ausführungszeit in Sekunden.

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

## Installation und Entwicklung

Ein vorhandenes VSIX-Paket über **Erweiterungen: Aus VSIX installieren** installieren. Zum lokalen Ausprobieren das Projekt in VS Code öffnen und mit F5 den Erweiterungsentwicklungs-Host starten. Ein VSIX lässt sich bei installiertem Node.js mit `npx @vscode/vsce package` erstellen.

Die Erweiterung benötigt VS Code ab Version 1.101. `npm run build` kompiliert alle TypeScript-Quellen als ES-Module nach `dist/`. `npm test` führt den Build und die Maschinentests aus; `npm run check` prüft den vollständigen Build. Das VSIX wird über `vscode:prepublish` vor dem Paketieren gebaut.

## Herkunft und Lizenz

Maschinenkern, Assembler, Pseudocode-Übersetzer und CPU-Zeichnungen unter `src/minimaschine/` stammen von [Minimaschine 4.0.1](https://schule.awiedemann.de/Minimaschine/Minimaschine.html), Copyright © 2026 Albert Wiedemann. Der Projektinhaber bestätigt die Erlaubnis des Autors zur Anpassung und Weiterverbreitung unter GPL-3.0-kompatiblen Bedingungen. Die enthaltenen Quellen wurden für Fehlerbehandlung und ausführbare Randfälle angepasst; die Original-Website wird zur Laufzeit nicht benötigt. Der übrige Projektcode steht unter der [GNU GPL Version 3](LICENSE).
