# Vergleich Parser

| Ansatz                                                    | Vorteile                                                                                                | Abwägung                                                                                                               |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Separater handgeschriebener Parser                        | Überschaubar bei der zeilenorientierten Sprache; gezielte Fehlerbehandlung und Quelltexttreue           | Zwei Implementierungen können auseinanderlaufen. Gemeinsame Befehlsdaten und Vergleichstests verringern dieses Risiko. |
| [Chevrotain](https://chevrotain.io/docs/)                 | JavaScript-/TypeScript-Parser-Toolkit mit Fehlerbehandlung, ohne erforderlichen Codegenerierungsschritt | Zusätzliche Abhängigkeit und Einarbeitung; Quelltexttreue muss weiterhin gestaltet werden.                             |
| [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) | Inkrementelles Parsen und robuste Syntaxbäume für Editoranwendungen                                     | Eigene Grammatik und Node- oder WASM-Integration; für kleine `.mia`-Dateien möglicherweise unnötiger Aufwand.          |
| [Langium](https://langium.org/docs/)                      | Umfassender Rahmen für die Entwicklung von Sprachen und Sprachwerkzeugen                                | Mehr Infrastruktur und Einarbeitung, als ein kleiner Assembler zunächst benötigt.                                      |
| [ANTLR](https://www.antlr.org/)                           | Parsergenerierung aus einer expliziten Grammatik                                                        | Generierungs- und Laufzeitintegration sowie eigene Arbeit an Editor- und Formatterverhalten.                           |

## Sprachwerkzeuge

Für VS Code allein können die Sprachfunktionen direkt über die
[Provider-APIs](https://code.visualstudio.com/api/language-extensions/programmatic-language-features)
bereitgestellt werden. Ein Language Server mit Language Server Protocol
erfordert zusätzlich einen Client, erleichtert aber die Wiederverwendung in
anderen Editoren. Parser und Formatter können unabhängig von dieser Entscheidung
entwickelt und später über einen passenden Adapter angebunden werden.
