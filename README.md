[![version](https://vsmarketplacebadges.dev/version-short/JosefFriedrich.minimaschine.svg)](https://marketplace.visualstudio.com/items?itemName=JosefFriedrich.minimaschine)

Falls die Erweiterung nicht gefunden wird, folgendes in die Erweiterungssuche
eingeben: `@id:JosefFriedrich.minimaschine`

# Minimaschine für Visual Studio Code

Die Erweiterung führt die Minimaschine lokal in VS Code aus. Der VS-Code-Editor
ersetzt den Editor der Website; Quelltexte werden als `.mia`-Dateien bearbeitet.
Assemblerbefehle werden nach Befehlsgruppen hervorgehoben; die Farben richten
sich nach dem aktiven VS-Code-Theme.

## Verwendung

Eine `.mia`- oder `.pseudo`-Datei im Editor öffnen und einen Befehl über die
Befehlspalette oder die Symbole in der Editor-Titelleiste ausführen. Für
`.mia`-Dateien stehen dort die beiden Assemblierbefehle zur Verfügung, für
`.pseudo`-Dateien der Übersetzungsbefehl. Der aktuelle Editorinhalt einschließlich
ungespeicherter Änderungen wird verwendet.

- **Minimaschine: neue Assembler-Datei** und **Minimaschine: neue
  Pseudocode-Datei** legen eine Datei unter dem eingegebenen Pfad an und öffnen
  sie. Die passende Endung `.mia` beziehungsweise `.pseudo` wird bei Bedarf
  angehängt, fehlende Ordner werden erstellt. Bereits vorhandene Dateien werden
  ohne Überschreiben geöffnet. Relative Pfade beziehen sich auf den ersten
  Arbeitsordner; ohne Arbeitsordner ist ein absoluter Pfad erforderlich.
- **Minimaschine: Assemblieren** löscht den Speicher, assembliert den Text und
  setzt die CPU zurück.
- **Minimaschine: Assemblieren und Speicher behalten** assembliert ohne
  vorheriges Löschen und setzt die CPU zurück.
- **Minimaschine: Übersetzen** übersetzt Pseudocode in eine gleichnamige
  `.mia`-Datei. Vor dem Überschreiben einer vorhandenen Datei wird nachgefragt.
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

## 3. Die Assemblersprache

Diese Anleitung wurde aus der [Originalseite der Assemblersprache](https://schule.awiedemann.de/manualmini/assembler.html) als Markdown übernommen.

### 3.1 Aufbau der Assemblersprache

Als typischer Vertreter einer einfachen Registermaschine hat die Minimaschine einen
Akkumulator, der bei Rechenoperationen vor der jeweiligen Operation den ersten Operanden
und nach Ausführung der Operation das
Ergebnis beinhaltet. Bei Speicheroperationen ist er Ziel oder Quelle. Entsprechend ist
die Maschine als Ein-Adress-Maschine konzipiert, d. h. die Befehle haben einen Adressteil
(in der Regel Speicheradresse oder direkt verwendete Zahl); bei speziellen Befehlen wird der Adressteil nicht benutzt.
Der Assembler erlaubt sowohl absolute Adressierung, d. h. Angabe betroffener Speicherzellen
als konkrete Zahlenwerte, als auch symbolische Adressierung. Dabei wird als Adressteil
eine Marke (Bezeichner) angegeben; diese Marke ist an anderer Stelle (Programm oder
Daten) vereinbart. Der Assembler berechnet dann die Adresse automatisch.

Die Adressierungsarten im Detail:

- Direkte Adressierung der Form `<Adresse>`: der Adressteil bezeichent die Adresse der anzusprechenden Speicherzelle
- Indirekte Adressierung der Form `(<Adresse>)`: der Adressteil bezeichent eine Speicherzelle, in der die Adresse der anzusprechenden Speicherzelle steht
- Immediate-Adressierung der Form `$<Adresse>`: der Adressteil ist der Operand; die Immediate-Pseudobefehle mit der Endung "I" haben die gleiche Wirkung

Durch das Einschalten der Erweiterungen werden neben dem Stackpointerregister und zusätzlichen
Befehlen auch weitere Adressierungsarten um Zugriff auf auf dem Stack gespeicherte Werte ermöglicht.

- Offset-Adressierung der Form `<Adresse>`(SP): die Summe aus Adresse und Stackpointerwert bezeichent die Adresse der anzusprechenden Speicherzelle
- Offset-Indirekt-Adressierung der Form `@<Adresse>(SP)`: die Summe aus Adresse und Stackpointerwert bezeichnet eine Speicherzelle, in der die Adresse der anzusprechenden Speicherzelle steht
- Immediate-Offset-Adressierung der Form `$<Adresse>`(SP): der Adressteil, d. h. die Summe aus Stackpointerwert und Adresse, ist der Operand

### 3.2 Programmaufbau

Assemblerprogramme haben einen sehr einfach strukturierten Aufbau. Ein Assemblerprogramm
besteht aus einer Folge von Befehlszeilen. Jede Befehlszeile besteht aus einer
optionalen Marke, dem Befehl und einem optionalen (vom Befehl abhängenden)
Adressteil. Leere Zeilen oder Zeilen, die nur eine Marke enthalten, sind ebenfalls möglich.

Das Zeichen "#" leitet einen Kommentar ein. Kommentare gehen grundsätzlich
bis zum Ende der Zeile.

```text
# Algorithmus, um ein Produkt mittels wiederholter Addition zu berechen.
    LOADI   0
    STORE   Produkt        # Ergebnis vorbesetzen
Start:                     # Start der Wiederholung
    LOAD    Faktor1
    JMPNP   Ende           # Beenden, wenn der Zähler kleiner als 0 geworden ist
    SUBI    1              # Zähler erniedrigen
    STORE   Faktor1
    LOAD    Produkt
    ADD     Faktor2
    STORE   Produkt        # Ergebnis erhöhen
    JMP     Start
Ende:
    HALT                   # Maschine anhalten
# Datenteil
Faktor1:    WORD    5      # Der erste Faktor dient als Zähler für die Wiederholung der Addition
Faktor2:    WORD    4      # Der zweite Faktor wird fortwährend addiert
Produkt:    WORD    0      # Platz für das Ergebnis
```

### 3.3 Syntax der Assemblersprache

In EBNF lässt sich die Syntax der Assemblersprache kurz zusammenfassen. Die Erweiterungen sind _kursiv_ dargestellt.

```text
Programm            = {Zeile} .
Zeile               = [Markenvereinbarung] [Befehl] .
Markenvereinbarung  = Marke ":" .
Marke               = ( "A" .. "Z" | "a" .. "z" | "Ä" | "Ö" | "Ü" | "ä" | "ö" | "ü" | "ß" ) { "A" .. "Z" | "a" .. "z" | "Ä" | "Ö" | "Ü" | "ä" | "ö" | "ü" | "ß" | "0" .. "9" | "_" | "$" } .
Befehl              = Operation [ Adresse | "(" Adresse ")" | $Adresse | Adresse(SP) | @Adresse(SP) | $Adresse(SP) ].
Operation           = OperationGroß | OperationKlein .
OperationGroß       = "HOLD" | "HALT" | "RESET" | "NOOP" | "LOAD" | "LOADC" | "STORE" |
                      "ADD" | "SUB" | "MUL" | "DIV" | "DIVU" | "MOD" | "MODU" | "CMP" | "MULH" | "MULHU" |
                      "AND" | "OR" | "XOR" | "NOT" | "SHL" | "SHR" | "SHRA" |
                      "JMPP" | "JMPNN" | "JMPN" | "JMPNP" | "JMPZ" | "JMPNZ" | "JMPV" | "JMPC" | "JMP" |
                      "JGT" | "JGE" | "JLT" | "JLE" | "JEQ" | "JNE" | "JHI" | "JHS" | "JLO" | "JLS" |
                      "ADDI" | "SUBI" | "MULI" | "DIVI" | "DIVUI" | "MODI" | "MODUI" | "CMPI" | "MULHI" | "MULHUI" | "LOADI" |
                      "ANDI" | "ORI" | "XORI" | "SHLI" | "SHRI" | "SHRAI" |
                      "JSR" | "RTS" | "PUSH" | "POP" | "RSV" | "REL" | "CALL" | "RETURN" |
                      "WORD" .
OperationKlein      = "hold" | "halt" | "reset" | "noop" |  "load" | "loadc" | "store" |
                      "add" | "sub" | "mul" | "div" | "divu" | "mod" | "modu" | "cmp" | "mulh" | "mulhu" |
                      "and" | "or | "xor | "not | "shl | "shr | "shra" |
                      "jmpp" | "jmpnn" | "jmpn | "jmpnp" | "jmpz" | "jmpnz" | "jmpv" | "jmpc" | "jmp |
                      "jgt" | "jge" | "jlt" | "jle" | "jeq" | "jne" | "jhi" | "jhs" | "jlo" | "jls" |
                      "addi" | "subi" | "muli" | "divi" | "divui" | "modi" | "modui" | "cmpi" | "mulhi" | "mulhui" | "loadi" |
                      "andi" | "ori" | "xori" | "shli" | "shri" | "shrai" |
                      "jsr" | "rts" | "push" | "pop" | "rsv" | "rel" | "call" | "return" |
                      "word" .
Adresse             = Marke | Zahl | HexZahl .
HexZahl             = "0" ("x" | "X" ) ( "0" .. "9" | "A" .. "F" | "a" .. "f" ) { "0" .. "9" | "A" .. "F" | "a" .. "f" } .
Zahl                = ( "0" .. "9" ) { "0" .. "9" } .
```

Die Erweiterungen in der Syntax sind `Adresse(SP)`, `@Adresse(SP)`, `$Adresse(SP)` sowie die Befehle `JSR`, `RTS`, `PUSH`, `POP`, `RSV`, `REL`, `CALL` und `RETURN`.

Die mit "#" eingeleiteten Kommentare treten im Syntaxdiagramm nicht auf, da sie entsprechend
den Leerzeichen, Tabulatoren oder Zeilenwechseln bereits bei der Zerlegung des Quelltextes in Terminalsymbole
abgearbeitet werden.

### 3.4 Befehlsübersicht

Die folgende Tabelle beschreibt die Befehle der Minimaschine geordnet nach Funktionsgruppen. Wiedergegeben sind
nur die großgeschriebenen Varianten der Befehlsmnemonics.

#### Speicherbefehle

| Befehl          | Bedeutung                                                                                               |
| --------------- | ------------------------------------------------------------------------------------------------------- |
| `LOAD adresse`  | Lädt den Wert von der angegebenen Adresse in den Akkumulator.                                           |
| `LOADI zahl`    | Lädt die angegebene Zahl in den Akkumulator, negative Werte sind möglich, Adressen sind nicht zulässig. |
| `STORE adresse` | Speichert den Wert im Akkumulator an der angegebenen Adresse.                                           |

#### Arithmetikbefehle

| Befehl          | Bedeutung                                                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `ADD adresse`   | Addiert den Wert von der angegebenen Adresse zum Akkumulator.                                                                   |
| `SUB adresse`   | Subtrahiert den Wert der angegebenen Adresse vom Akkumulator.                                                                   |
| `MUL adresse`   | Multipliziert den Wert von der angegebenen Adresse zum Akkumulator.                                                             |
| `DIV adresse`   | Dividiert den Wert im Akkumulator durch den Wert der angegebenen Adresse.                                                       |
| `MOD adresse`   | Dividiert den Wert im Akkumulator durch den Wert der angegebenen Adresse und speichert den Rest im Akkumulator.                 |
| `DIVU adresse`  | Dividiert den Wert im Akkumulator durch den Wert der angegebenen Adresse vorzeichenlos.                                         |
| `MODU adresse`  | Dividiert den Wert im Akkumulator durch den Wert der angegebenen Adresse vorzeichenlos und speichert den Rest im Akkumulator.   |
| `MULH adresse`  | Multipliziert den Wert von der angegebenen Adresse zum Akkumulator und speicher die oberen 16 Bit im Akkumulator.               |
| `MULHU adresse` | Multipliziert den Wert von der angegebenen Adresse zum Akkumulator vorzeichenlos und speicher die oberen 16 Bit im Akkumulator. |
| `CMP adresse`   | Vergleicht den Wert der angegebenen Adresse mit dem Akkumulator und setzt Null- und Negativflag entsprechend.                   |
| `ADDI zahl`     | Addiert den angegebenen Wert zum Akkumulator.                                                                                   |
| `SUBI zahl`     | Subtrahiert den angegebenen Wert vom Akkumulator.                                                                               |
| `MULI zahl`     | Multipliziert den angegebenen Wert zum Akkumulator.                                                                             |
| `DIVI zahl`     | Dividiert den Wert im Akkumulator durch den angegebenen Wert.                                                                   |
| `MODI zahl`     | Dividiert den Wert im Akkumulator durch den angegebenen Wert und speichert den Rest im Akkumulator.                             |
| `DIVUI zahl`    | Dividiert den Wert im Akkumulator durch den angegebenen Wert vorzeichenlos.                                                     |
| `MODUI zahl`    | Dividiert den Wert im Akkumulator durch den angegebenen Wert vorzeichenlos und speichert den Rest im Akkumulator.               |
| `MULHI zahl`    | Multipliziert den angegebenen Wert zum Akkumulator und speicher die oberen 16 Bit im Akkumulator.                               |
| `MULHUI zahl`   | Multipliziert den angegebenen Wert zum Akkumulator vorzeichenlos und speicher die oberen 16 Bit im Akkumulator.                 |
| `CMPI zahl`     | Vergleicht den angegebenen Wert mit dem Akkumulator und setzt Null- und Negativflag entsprechend.                               |

#### Bitmanipulationsbefehle

| Befehl         | Bedeutung                                                                                                                                                                                                      |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AND adresse`  | Bitweise logische Und-Verknüpfung des Werts der angegebenen Adresse mit dem Akkumulator.                                                                                                                       |
| `OR adresse`   | Bitweise logische Oder-Verknüpfung des Werts der angegebenen Adresse mit dem Akkumulator.                                                                                                                      |
| `XOR adresse`  | Bitweise logische Exklusiv-Oder-Verknüpfung des Werts der angegebenen Adresse mit dem Akkumulator.                                                                                                             |
| `NOT`          | Bitweise logische Invertierung des Werts im Akkumulator.                                                                                                                                                       |
| `SHL adresse`  | Die Bitfolge im Akkumulator wird um die unter der angegebenen Adresse gespeicherte Anzahl Bits nach links geschoben. Frei werdende Bits werden mit 0-Werten belegt.                                            |
| `SHR adresse`  | Die Bitfolge im Akkumulator wird um die unter der angegebenen Adresse gespeicherte Anzahl Bits nach rechts geschoben. Frei werdende Bits werden mit 0-Werten belegt.                                           |
| `SHRA adresse` | Die Bitfolge im Akkumulator wird um die unter der angegebenen Adresse gespeicherte Anzahl Bits nach rechts geschoben. Frei werdende Bits werden mit dem ursprünglich vordersten Bit belegt (Vorzeichenerhalt). |
| `ANDI zahl`    | Bitweise logische Und-Verknüpfung der angegebenen Zahl mit dem Akkumulator.                                                                                                                                    |
| `ORI zahl`     | Bitweise logische Oder-Verknüpfung der angegebenen Zahl mit dem Akkumulator.                                                                                                                                   |
| `XORI zahl`    | Bitweise logische Exklusiv-Oder-Verknüpfung der angegebenen Zahl mit dem Akkumulator.                                                                                                                          |
| `SHLI zahl`    | Die Bitfolge im Akkumulator wird um die angegebene Anzahl Bits nach links geschoben. Frei werdende Bits werden mit 0-Werten belegt.                                                                            |
| `SHRI zahl`    | Die Bitfolge im Akkumulator wird um die angegebene Anzahl Bits nach rechts geschoben. Frei werdende Bits werden mit 0-Werten belegt.                                                                           |
| `SHRAI zahl`   | Die Bitfolge im Akkumulator wird um die angegebene Anzahl Bits nach rechts geschoben. Frei werdende Bits werden mit dem ursprünglich vordersten Bit belegt (Vorzeichenerhalt).                                 |

#### Sprungbefehle

| Befehl          | Bedeutung                                                                                                                                      |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `JMPP adresse`  | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation positiv (> 0) war, d. h. weder N noch Z-Flag sind gesetzt.             |
| `JMPNN adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht negativ (≥ 0) war, d. h. das N-Flag ist nicht gesetzt.           |
| `JMPN adresse`  | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation negativ (< 0) war, d. h. das N-Flag ist gesetzt.                       |
| `JMPNP adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht positiv (≤ 0) war, d. h. das N-Flag oder das Z-Flag ist gesetzt. |
| `JMPZ adresse`  | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation null (= 0) war, d. h. das Z-Flag ist gesetzt.                          |
| `JMPNZ adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht null (≠ 0) war, d. h. das Z-Flag ist nicht gesetzt.              |
| `JMPV adresse`  | Springt zur angegebenen Adresse, wenn die letzte Operation einen vorzeichenbehafteten Überlauf verursacht hat, d. h. das V-Flag ist gesetzt.   |
| `JMPC adresse`  | Springt zur angegebenen Adresse, wenn die letzte Operation einen vorzeichenlosen Überlauf verursacht hat, d. h. das C-Flag ist gesetzt.        |
| `JMP adresse`   | Springt zur angegebenen Adresse.                                                                                                               |

#### Alternative Notation der Sprungbefehle

| Befehl        | Bedeutung                                                                                                                                      |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `JGT adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation positiv (> 0) war, d. h. weder N noch Z-Flag sind gesetzt.             |
| `JGE adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht negativ (≥ 0) war, d. h. das N-Flag ist nicht gesetzt.           |
| `JLT adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation negativ (< 0) war, d. h. das N-Flag ist gesetzt.                       |
| `JLE adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht positiv (≤ 0) war, d. h. das N-Flag oder das Z-Flag ist gesetzt. |
| `JEQ adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation null (= 0) war, d. h. das Z-Flag ist gesetzt.                          |
| `JNE adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht null (≠ 0) war, d. h. das Z-Flag ist nicht gesetzt.              |
| `JOV adresse` | Springt zur angegebenen Adresse, wenn die letzte Operation einen vorzeichenbehafteten Überlauf verursacht hat, d. h. das V-Flag ist gesetzt.   |
| `JOC adresse` | Springt zur angegebenen Adresse, wenn die letzte Operation einen vorzeichenlosen Überlauf verursacht hat, d. h. das C-Flag ist gesetzt.        |

#### Bedingte Sprungbefehle für vorzeichenlose Arithmetik

| Befehl        | Bedeutung                                                                                                                                      |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `JHI adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation positiv (> 0) war, d. h. weder C noch Z-Flag sind gesetzt.             |
| `JHS adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht negativ (≥ 0) war, d. h. das C-Flag ist nicht gesetzt.           |
| `JLO adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation negativ (< 0) war, d. h. das C-Flag ist gesetzt.                       |
| `JLS adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht positiv (≤ 0) war, d. h. das C-Flag oder das Z-Flag ist gesetzt. |

#### Sonstige Befehle

| Befehl  | Bedeutung                                                                                                    |
| ------- | ------------------------------------------------------------------------------------------------------------ |
| `HALT`  | Hält den Prozessor an. Dieser Befehl hat keine Adresse.                                                      |
| `HOLD`  | Synonym für HALT.                                                                                            |
| `RESET` | Setzt den Prozessor auf den Startzustand zurück. Dieser Befehl hat keine Adresse.                            |
| `NOOP`  | Tut einfach nichts (NO OPeration). Dieser Befehl hat keine Adresse.                                          |
| `LOADC` | Lädt den Wert des Carry-Flags in den Akkumulator (1 für WAHR, 0 für FALSE). Dieser Befehl hat keine Adresse. |

#### Erweiterungsbefehle für den Stackpointer

| Befehl   | Bedeutung                                                                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JSR`    | Springt zu der angegebenen Adresse und speichert den Folge-PC auf dem Stack (Unterprogrammaufruf). Der Stackpointer wird dazu um 1 erniedrigt.          |
| `RTS`    | Springt zu der Adresse in der Speicherzelle, auf die der Stackpointer zeigt (Unterprogramm-Rücksprung). Der Stackpointer wird anschließend um 1 erhöht. |
| `PUSH`   | Erniedrigt den Stackpointer um 1 und speichert den Akkumulatorwert an der nun durch den Stackpointer gegebenen Adresse.                                 |
| `POP`    | Lädt den Inhalt der durch den Stackpointer gegebenen Adresse in den Akkumulator und erhöht den Stackpointer um 1.                                       |
| `RSV`    | Erniedrigt den Stackpointer um den im Adressteil gegebenen Wert (Platz reservieren).                                                                    |
| `REL`    | Erhöht den Stackpointer um den im Adressteil gegebenen Wert (Platz freigeben).                                                                          |
| `CALL`   | Alternative Notation zu JSR.                                                                                                                            |
| `RETURN` | Alternative Notation zu RTS.                                                                                                                            |

#### Speicherorganisation

| Befehl      | Bedeutung                                                                         |
| ----------- | --------------------------------------------------------------------------------- |
| `WORD zahl` | Besetzt eine Speicherzelle mit der angegebenen Zahl, negative Werte sind möglich. |

## Installation und Entwicklung

Ein vorhandenes VSIX-Paket über **Erweiterungen: Aus VSIX installieren**
installieren. Zum lokalen Ausprobieren das Projekt in VS Code öffnen und mit F5
den Erweiterungsentwicklungs-Host starten. Ein VSIX lässt sich bei installiertem
Node.js mit `npx @vscode/vsce package` erstellen.

Die Erweiterung benötigt VS Code ab Version 1.101. `npm run build` kompiliert
die TypeScript-Quellen außer den Testdateien und Testhelfern als ES-Module nach
`dist/` und bereinigt dieses Verzeichnis zuvor. `npm test` führt alle Tests mit Vitest aus;
`npm run test:unit` und `npm run test:integration` führen die jeweiligen
Testgruppen separat aus. Die Integrationstests starten einen VS-Code-Erweiterungs-
Host und benötigen eine grafische Umgebung. Die Testquellen liegen neben dem
getesteten Code in `src/`; der Einstiegspunkt für den Erweiterungshost wird nach
`.test-dist/` kompiliert. `npm run check` prüft auch die Tests auf Typfehler.
Das VSIX wird über `vscode:prepublish` vor dem Paketieren gebaut.
