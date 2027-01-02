# Installation und Entwicklung

Ein vorhandenes VSIX-Paket über **Erweiterungen: Aus VSIX installieren**
installieren. Zum lokalen Ausprobieren das Projekt in VS Code öffnen und mit F5
den Erweiterungsentwicklungs-Host starten. Das Repository ist ein pnpm-Workspace:
Die Extension liegt in `packages/vsce`, die Kernbibliothek `@minimaschine/core` in
`packages/core`, das Kommandozeilenwerkzeug `@minimaschine/cli` in `packages/cli`
und der Platzhalter `@minimaschine/core-ng` in `packages/core-ng`.
Nach `pnpm install --frozen-lockfile` erstellt `pnpm run vsce_package` im
Repository-Root ein VSIX.
Die enthaltenen Dateien werden für VSIX über `packages/vsce/.vscodeignore`
festgelegt.

Die Erweiterung benötigt VS Code ab Version 1.101. `pnpm run build` baut
alle Pakete in ihr jeweiliges `dist/`-Verzeichnis und bereinigt dieses in `core`,
`cli` und `vsce` zuvor. Die Extension wird nach der Typprüfung mit Rolldown
einschließlich `@minimaschine/core` gebündelt, da das VSIX keine `node_modules`
enthält. `pnpm test` führt alle Tests mit
Vitest aus; `pnpm run test:unit` und `pnpm run test:integration` führen die
jeweiligen Testgruppen separat aus. Die Integrationstests verwenden
`vitest-plugin-vscode`, starten einen VS-Code-Erweiterungs-Host und benötigen
eine grafische Umgebung (unter Linux beispielsweise Xvfb). Die Webview-Tests verwenden ein
isoliertes VS-Code-Profil und öffnen während des Testlaufs eine lokale
Chromium-Debugging-Schnittstelle, auf die auch andere lokale Benutzer zugreifen
können. Sie sollten daher nicht auf nicht vertrauenswürdigen gemeinsam genutzten
Systemen ausgeführt werden.
Die Testquellen liegen neben dem getesteten Code im `src/`-Verzeichnis des
jeweiligen Pakets.
`pnpm run check` prüft auch die Tests auf Typfehler.
Das VSIX wird über `vscode:prepublish` vor dem Paketieren gebaut.

Die CPU-Webview bindet die SVG-Vorlagen `packages/vsce/media/cpu-detailed.svg` und
`packages/vsce/media/cpu-simple.svg` inline ein. Register-, Speicher- und Buswerte werden als
SVG-Textelemente aktualisiert; die Vorlagen werden im VSIX mitgeliefert.

Das bisher veröffentlichte npm-Paket `minimaschine` ist weiterhin als Bibliothek
und Kommandozeilenwerkzeug verfügbar, wird aber nicht mehr veröffentlicht:

```sh
npm install minimaschine
```

Für die globale Installation des Kommandozeilenwerkzeugs:

```sh
npm install --global minimaschine
minimaschine help machine-instructions
minimaschine help --markdown machine-instructions
minimaschine help --json machine-instructions
minimaschine help assembly-instructions
minimaschine help assembly-instructions --en --json
minimaschine run programm.mia
minimaschine run programm.mis --microstep
minimaschine run programm.pseudo --extended
```

Als Bibliothek lassen sich die Parser, die Maschine und ihre Datenstrukturen
direkt aus JavaScript oder TypeScript verwenden (im Workspace über
`@minimaschine/core`):

```js
import { ErrorManager, Memory, Parser, Scanner } from 'minimaschine'

const memory = new Memory()
const errors = new ErrorManager()
new Parser(new Scanner('LOADI 42\nHALT'), memory, errors, false).parse()

if (errors.hasErrors()) {
  throw new Error(errors.getErrorMessage())
}
```

`machine-instructions`
gibt das Objekt der Maschinenbefehle aus. Mit `--markdown` (oder `-m`) wird es
als Markdown-Tabelle, mit `--json` (oder `-j`) als JSON ausgegeben. Die Optionen
können nicht kombiniert werden; `minimaschine --help` zeigt die verfügbare
Hilfe.

In der Paket-API ersetzt `machineInstructions` das bisherige `instructions`:
Der Opcode steht beispielsweise unter `machineInstructions.load.opcode`.
Der Wert für einen ungültigen Opcode ist als `illegalOpcode` exportiert.

## Pakete und Releases

Das Paket `@minimaschine/core-ng` ist ein unabhängiger ESM-Platzhalter und enthält
noch keine der oben beschriebenen Maschinenfunktionen, intern aber bereits einen
Assembler-Parser für künftige Editorfunktionen. Dessen Tests vergleichen mit
`@minimaschine/core`, das nur als Entwicklungsabhängigkeit eingebunden ist. `pnpm --dir packages/core-ng
pack` baut und paketiert es lokal. Die Pakete besitzen unabhängige Versionen.

Ein Tag `vsce-vX.Y.Z` veröffentlicht ausschließlich die Extension im VS Code
Marketplace; `core-ng-vX.Y.Z` veröffentlicht ausschließlich `@minimaschine/core-ng`
auf npm. Der jeweilige Tag muss mit der Version des zugehörigen Paketmanifests
übereinstimmen. Für npm muss unter **Trusted Publisher** das Repository und
der Workflow `publish.yml` für `@minimaschine/core-ng` konfiguriert und die
direkte Veröffentlichung erlaubt sein; für
den Marketplace sind die entsprechenden Veröffentlichungsrechte erforderlich.
Ein Release-Tag `vX.Y.Z` löst keine Veröffentlichung mehr aus.

## CLI-Befehle

`assembly-instructions` gibt die Assemblerbefehle gruppiert als Markdown-Tabellen
aus. Mit `--json` (oder `-j`) erfolgt die Ausgabe als Array von Gruppen mit
`name` und `instructions`; jeder Befehl enthält `name`, gegebenenfalls `operand`
und `description`. Die Sprache ist standardmäßig Deutsch (`--de`), mit `--en`
Englisch. Die Sprachoptionen können nicht kombiniert werden und gelten nur für
`assembly-instructions`. `--markdown` (oder `-m`) ist ebenfalls zulässig.

`run <file-path>` assembliert `.mia`-Dateien direkt und übersetzt `.mis`-Dateien
(Minisprache) beziehungsweise `.pseudo`-Dateien zuerst in Assembler. Die
Ausführung erfolgt mit der detaillierten CPU bis `HALT`, zum ersten Laufzeitfehler
oder bis zur Zeitgrenze von fünf Sekunden. Standardmäßig wird der Zustand nach
jedem Maschinenbefehl ausgegeben; `--microstep` zeigt stattdessen alle
Mikroschritte mit Bus- und ALU-Werten. `--extended` aktiviert den erweiterten
Modus für Übersetzer, Assembler und CPU. Ohne diese Option gilt der einfache
Modus. Bei Datei-, Übersetzungs-, Assembler- und Laufzeitfehlern sowie bei
Zeitüberschreitung gibt der Befehl einen Fehler auf stderr und einen Exit-Code
ungleich null zurück. Die Zeitgrenze umfasst auch die Trace-Ausgabe und wird
nach jedem Maschinenbefehl geprüft.

Für die lokale Entwicklung lässt sich die Kommandozeile mit `pnpm run build` und
anschließend `pnpm --dir packages/cli link` einbinden. Nach Änderungen an den Quellen muss
`pnpm run build` erneut ausgeführt werden.

## Dokumentation bauen

Für den Dokumentations-Build werden Node.js, pnpm, Python ab Version 3.11,
[uv](https://docs.astral.sh/uv/) und [just](https://just.systems/) benötigt.
Nach dem Auschecken des Projekts:

```sh
pnpm install --frozen-lockfile
uv sync --locked
just doc_zensical_build
```

`just doc_zensical_build` erzeugt die Website mit Zensical in `site/` und
integriert die TypeDoc-API-Dokumentation unter `site/type-doc/`. Mit `just docs`
lässt sich der Zensical-Entwicklungsserver starten. Die Markdown-Quellen liegen
in `docs/`; die Zensical-Abhängigkeit ist in `uv.lock` festgelegt.

`pnpm run doc` erzeugt separat mit TypeDoc eine gemeinsame HTML-Dokumentation
der TypeScript-Produktionsquellen aller Workspace-Pakete in `type-doc/`.
TypeDoc und sein Plugin werden mit TypeScript 6 über `pnpm dlx` aufgerufen,
da TypeDoc derzeit noch kein TypeScript 7 unterstützt. Der erste Aufruf
benötigt Zugriff auf die Paketregistrierung.
`just doc_typedoc` öffnet sie
anschließend über `xdg-open` im Browser und benötigt dafür `just` sowie eine
grafische Umgebung. Testdateien sind ausgeschlossen. Die Dokumentation enthält auch
private und interne Mitglieder dokumentierter Exporte; nicht exportierte
Deklarationen werden erfasst, soweit dokumentierte Typen auf sie verweisen.
EBNF- und Minisprache-Codebeispiele erscheinen dort ohne Syntaxhervorhebung.
Das generierte TypeDoc-Verzeichnis wird bei jedem Aufruf bereinigt. Weder
`type-doc/` noch `site/` werden ins VSIX aufgenommen.

Der GitHub-Actions-Workflow baut die Website bei jedem Push auf einen Branch
und kann auch manuell gestartet werden. Nur Builds auf `main` werden
veröffentlicht. Dazu muss in den Repository-Einstellungen unter **Pages** als
Quelle **GitHub Actions** ausgewählt sein.
