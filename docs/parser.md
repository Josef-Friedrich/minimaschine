# Parser für Assembler und Editorfunktionen

Für `.mia`-Dateien werden unterschiedliche Werkzeuge benötigt: Der Assembler
übersetzt ein Programm in Maschinencode. Ein Language Server soll dagegen auch
während der Eingabe Diagnosen, Vervollständigung und Navigation anbieten. Ein
Formatter soll den Quelltext umgestalten, ohne Kommentare oder die Bedeutung des
Programms zu verlieren.

Die [Sprachreferenz](assembler.md) beschreibt die Assemblersprache; diese Seite
ordnet die vorhandenen Parser und mögliche Ansätze für Editorwerkzeuge ein.

## Anforderungen

| Anforderung           | Nutzen für Editor und Formatter                                                                                 |
| --------------------- | --------------------------------------------------------------------------------------------------------------- |
| Strukturierte Syntax  | Marken, Befehle und Operanden müssen getrennt auffindbar sein.                                                  |
| Quellbereiche         | Diagnosen, Navigation und Umbenennen benötigen genaue Textbereiche.                                             |
| Fehlertoleranz        | Unvollständige und fehlerhafte Zeilen sind während der Eingabe normal.                                          |
| Quelltexttreue        | Kommentare, Leerraum, Zeilenenden und ursprüngliche Schreibweisen müssen für die Formatierung erhalten bleiben. |
| Semantische Analyse   | Befehle, Adressierungsarten und Marken müssen unter Berücksichtigung des Maschinenmodus geprüft werden.         |
| Nebenwirkungsfreiheit | Eine Analyse im Editor darf den Speicher der laufenden Maschine nicht verändern.                                |

Ein Syntaxbaum allein garantiert noch keine quelltexttreue Formatierung. Auch
Kommentare und Leerraum müssen erhalten bleiben oder aus dem Originaltext
zuverlässig wiederhergestellt werden.

## Der bestehende Assembler-Parser

Der bisherige
[Scanner und Parser](https://github.com/Josef-Friedrich/minimaschine/blob/main/src/minimaschine/assembly.ts)
sind eine fachliche Referenz für die tatsächlich unterstützte Assemblersprache.
Sie erkennen unter anderem Marken, Befehle und Adressierungsarten und melden
Fehler. Der Parser löst Marken auf und schreibt unmittelbar Maschinencode in den
übergebenen Speicher.

Für Editorfunktionen hat diese Implementierung Grenzen:

- Sie liefert keinen eigenständigen Syntaxbaum, sondern assembliert direkt.
- Der Scanner überspringt Kommentare und Leerraum. Die ursprüngliche Schreibweise
  von Zahlen steht nicht als Token zur Verfügung.
- Er verfolgt Quellpositionen, stellt aber keine vollständigen Start- und
  Endbereiche aller Tokens bereit. Vorwärtsreferenzen speichern keine
  Quellbereiche; nicht definierte Marken werden erst nach dem Parsen gemeldet.
- Fehlerbehandlung und zeilenweise Wiederaufnahme sind vorhanden, müssten für
  eine zuverlässige Analyse unvollständiger Eingaben aber ausgebaut werden.
- Der [Worker](https://github.com/Josef-Friedrich/minimaschine/blob/main/src/worker.ts)
  gibt derzeit nur den ersten Assemblerfehler weiter. Die Erweiterung zeigt ihn
  beim Ausführen eines Befehls als Diagnose an.

## Neue Parser-Grundlage

Der handgeschriebene Parser in
[`assembly-ng.ts`](https://github.com/Josef-Friedrich/minimaschine/blob/main/src/minimaschine/assembly-ng.ts)
ist eine eigenständige Grundlage für spätere Editorfunktionen. `parseAssembly`
analysiert den Quelltext, ohne Maschinencode zu erzeugen oder Maschinenspeicher
zu verändern. Das Ergebnis enthält:

- den Originaltext und seine Tokens einschließlich Kommentaren, Leerraum,
  Zeilenenden und ungültiger Eingaben;
- Zeilen mit optionaler Marke, Befehl und strukturiertem Operand;
- Syntaxdiagnosen sowie nullbasierte, halb offene UTF-16-Quellbereiche.

Bei unvollständiger Syntax bleiben Teilstrukturen und Tokens erhalten; der
Parser setzt die Analyse in der nächsten Zeile fort. Einfache und erweiterte
Syntax werden unabhängig vom Maschinenmodus erkannt. Beispielsweise wird
`(SP)` syntaktisch als indirekter Operand dargestellt; seine Bedeutung hängt
vom Modus ab.

Die Grundlage ist **noch kein Language Server und kein Formatter**. Sie prüft
insbesondere keine unbekannten Befehle, befehlsspezifischen Operanden,
Markendefinitionen oder die Zulässigkeit im Maschinenmodus. Diese semantischen
Prüfungen müssen ergänzt werden. Der neue Parser wird derzeit weder vom
bestehenden Assembler noch von Editorfunktionen verwendet und nicht über den
öffentlichen Paket-Einstiegspunkt exportiert.

## Alternativen

| Ansatz                                                    | Vorteile                                                                                                | Abwägung                                                                                                                          |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Vorhandenen Assembler-Parser umbauen                      | Eine gemeinsame Grammatik und gemeinsame Weiterentwicklung                                              | Syntaxanalyse, Codeerzeugung und Speicherzugriff müssten getrennt werden; das bisherige Assemblerverhalten muss erhalten bleiben. |
| Separater handgeschriebener Parser                        | Überschaubar bei der zeilenorientierten Sprache; gezielte Fehlerbehandlung und Quelltexttreue           | Zwei Implementierungen können auseinanderlaufen. Gemeinsame Befehlsdaten und Vergleichstests verringern dieses Risiko.            |
| [Chevrotain](https://chevrotain.io/docs/)                 | JavaScript-/TypeScript-Parser-Toolkit mit Fehlerbehandlung, ohne erforderlichen Codegenerierungsschritt | Zusätzliche Abhängigkeit und Einarbeitung; Quelltexttreue muss weiterhin gestaltet werden.                                        |
| [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) | Inkrementelles Parsen und robuste Syntaxbäume für Editoranwendungen                                     | Eigene Grammatik und Node- oder WASM-Integration; für kleine `.mia`-Dateien möglicherweise unnötiger Aufwand.                     |
| [Langium](https://langium.org/docs/)                      | Umfassender Rahmen für die Entwicklung von Sprachen und Sprachwerkzeugen                                | Mehr Infrastruktur und Einarbeitung, als ein kleiner Assembler zunächst benötigt.                                                 |
| [ANTLR](https://www.antlr.org/)                           | Parsergenerierung aus einer expliziten Grammatik                                                        | Generierungs- und Laufzeitintegration sowie eigene Arbeit an Editor- und Formatterverhalten.                                      |

Die gewählte Grundlage ist der separate TypeScript-Parser. Eine Bibliothek oder
ein Parser-Generator kann sinnvoll werden, wenn die Sprache oder die
Editoranforderungen wachsen. Entscheidend ist dabei nicht nur, ob ein Werkzeug
einen Syntaxbaum erzeugt, sondern auch, wie es unvollständige Eingaben,
Quellbereiche und Kommentare behandelt.

## Möglicher weiterer Aufbau

1. **Semantik ergänzen:** Eine Symboltabelle für Markendefinitionen und
   -referenzen aufbauen; Befehle, Operanden und Maschinenmodus prüfen.
   Vorhandene Befehlsdaten nach Möglichkeit wiederverwenden.
2. **Editorfunktionen anschließen:** Diagnosen, Vervollständigung und Navigation
   auf Syntax und Semantik aufbauen. Analysen dürfen keinen gemeinsamen
   Maschinenspeicher verändern.
3. **Formatter entwickeln:** Die erhaltenen Tokens und Quellbereiche verwenden,
   Kommentare und Bedeutung bewahren und fehlerhafte Zeilen konservativ
   behandeln. Mögliche Formatierungsoptionen stehen unter
   [Formatter](formatter.md).
4. **Kompatibilität absichern:** Gültige Programme mit dem bestehenden
   Assembler vergleichen, einfache und erweiterte Syntax testen und
   Formatierung auf Bedeutungserhalt und Idempotenz prüfen.

Für VS Code allein können die Sprachfunktionen direkt über die
[Provider-APIs](https://code.visualstudio.com/api/language-extensions/programmatic-language-features)
bereitgestellt werden. Ein Language Server mit Language Server Protocol
erfordert zusätzlich einen Client, erleichtert aber die Wiederverwendung in
anderen Editoren. Parser und Formatter können unabhängig von dieser Entscheidung
entwickelt und später über einen passenden Adapter angebunden werden.
