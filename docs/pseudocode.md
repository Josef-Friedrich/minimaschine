# 4. Pseudocode[^pseudocode]

[^pseudocode]:
    Diese Beschreibung der Pseudocode-Sprache wurde aus der
    [Originalseite](https://schule.awiedemann.de/manualmini/pseudocode.html) als
    Markdown übernommen.

### 4.1 Pseudocode ist eine Hochsprache

Pseudocode wird ohne exakte Festlegung der Strukturelemente oft als informelle
Beschreibung algorithmischer Strukturen empfunden. Pseudocode ist aber eine
exakt definierbare und in den Cornelsen-Büchern auch exakt definierte Sprache.

Neben den typischen Algorithmuselementen — ein- und zweiseitige bedingte
Anweisung, Wiederholung mit Ein- bzw. Ausgangsbedingung sowie Zählwiederholung —
sind auch die Mehrfachauswahl sowie die Wiederholung über alle Elemente eines
Feldes implementiert. Die Terme umfassen alle mathematischen Operatoren
(Addition, Subtraktion, Multiplikation, Division sowie Rest der Division),
Vergleiche und die logischen Operationen UND, ODER und NICHT. Die
Operatorhierarchie entspricht den im Unterricht verwendeten Sprachen.

Aufgrund der einfachen Zielmaschine sind Einschränkungen notwendig. Es gibt
keine Unterstützung für Kommazahlen, da diese von der Minimaschine nicht
unterstützt werden. Aus dem gleichen Grund sind Unterprogramme (Methoden oder
Prozeduren) nur verfügbar, wenn die Minimaschine im erweiterten Modus ausgeführt
wird. Klassen und Objekte werden nicht angeboten.

Ergebnisse von Algorithmen müssen wie bei der Assemblerprogrammierung im
Speicher abgelegt werden. Die Vorbesetzung von Variablen erfolgt direkt zu
Beginn eines Programms.

### 4.2 Programmaufbau

Jedes Programm besteht prinzipiell aus drei Teilen: Kopf, Variablenvereinbarung
und Rumpf.

```text
programm Ggt
        // Variablenvereinbarungen
        var z1, z2: GANZZAHL
        // Startwerte
        z1 = 24
        z2 = 18
        // eigentliche Berechnung
        wiederhole solange z1 != z2
        falls z1 >= z2 dann
        z1 = z1 - z2
        sonst
        z2 = z2 - z1
        endefalls
        endewiederhole
        endeprogramm
```

Der Programmkopf besteht aus dem Schlüsselwort `programm` und einem Programmnamen.

Die Variablenvereinbarung wird durch das Schlüsselwort `var` eingeleitet
(alternativ ist auch `attribut` erlaubt), gefolgt von einer durch Komma
getrennten Liste von Variablennamen und, durch `:` getrennt, der Typangabe. Es
können mehrere Zeilen mit Variablenvereinbarungen angegeben werden. Als
Typangabe sind `GANZZAHL`, `WAHRHEITSWERT` und Feldvereinbarungen erlaubt.

Der mit `endeprogramm` abgeschlossene Rumpf enthält den Algorithmus. Alle
Anweisungen werden mit Zeilenwechseln getrennt. Für Terme werden die üblichen
Rechenzeichen verwendet (`+`, `-`, `*`, `/`); das Zeichen `%` berechnet den Rest
der ganzzahligen Division. Zuweisungen werden als `=` notiert.

Für Vergleiche werden die üblichen Symbole verwendet (`==`, `!=`, `<`, `<=`, `>`
und `>=`). Für die logische Verknüpfung von Wahrheitswerten werden die
Operatoren `und`, `oder` und `nicht` verwendet.

Kommentare können beliebig am Ende einer Zeile eingestreut werden. Kommentare
beginnen mit der Zeichenfolge `//` und enden mit dem Zeilenwechsel.

Felder werden durch eine eckige Klammer mit Angabe der Feldlänge hinter dem
Variablennamen vereinbart. Der Zugriff auf die Feldelemente erfolgt ebenfalls
durch eckige Klammern; der Index läuft von 0 bis Länge minus 1. Eine
Indexkontrolle findet nicht statt.

### 4.3 Syntax des Pseudocodes ohne Erweiterungen

Die vollständige Syntax des Pseudocodes in EBNF:

```ebnf
Programm =
    "programm" Zeile { Variablenvereinbarung } Block "endeprogramm" Zeile .
Variablenvereinbarung =
    [ ( "attribut" | "var" ) Name { "," Name } ":" Typ ] Zeile .
Typ =
    Name | "FELD" "<" Name ">" "[" Zahl "]" .
Block =
    Anweisung { Anweisung } .
Anweisung =
    [ Zuweisung | BedingteAnweisung | MehrfachAuswahl | WiederholungEingang | WiederholungEnde | WiederholungZaehl | WiederholungAlle | Zeile ] .
Zuweisung =
    Name [ "[" Ausdruck "]" ] "=" Ausdruck Zeile .
Ausdruck =
    AusdruckUnd { "oder" AusdruckUnd } .
AusdruckUnd =
    AusdruckVergleich { "und" AusdruckVergleich } .
AusdruckVergleich =
    AusdruckStrich Vergleich AusdruckStrich .
Vergleich =
    "==" | "!=" | "<" | ">" | "<=" | ">=" .
AusdruckStrich =
    AusdruckPunkt { ( "+" | "-" ) AusdruckPunkt } .
AusdruckPunkt =
    Faktor { ( "*" | "/" | "%" ) Faktor } .
Faktor =
    ( "+" | "-" | "nicht" ) Faktor | Name [ "[" Ausdruck "]" ] | Zahl | "(" Ausdruck ")" .
BedingteAnweisung =
    "falls" Ausdruck "dann" Zeile Block { "sonstfalls" Ausdruck "dann" Zeile Block } [ "sonst" Zeile Block ] "endefalls" Zeile .
MehrfachAuswahl =
    "unterscheide" Ausdruck Zeile { "fall" Zahl { "," Zahl } ":" Zeile Block } [ "sonst" ":" Zeile Block ] "endeunterscheide" .
WiederholungEingang =
    "wiederhole" "solange" Ausdruck Zeile Block "endewiederhole" Zeile .
WiederholungEnde =
    "wiederhole" Zeile Block "bis" Ausdruck Zeile .
WiederholungZaehl =
    "zähle" Name "von" Ausdruck "bis" Ausdruck [ "schritt" [ "+" | "-" ] Zahl ] Zeile Block "endezähle" Zeile .
WiederholungAlle =
    "für" ( "alle" | "jedes" ) Name "in" Name Zeile Block "endefür" Zeile .
Name =
    Zeichen { Zeichen | Ziffer | "_" } .
Zahl =
    Ziffer { Ziffer } .
Ziffer =
    "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" .
Zeichen =
    "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "J" | "K" | "L" | "M" | "N" | "O" | "P" |
    "Q" | "R" | "S" | "T" | "U" | "V" | "W" | "X" | "Y" | "Z" | "Ä" | "Ö" | "Ü" |
    "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k" | "l" | "m" | "n" | "o" | "p" |
    "q" | "r" | "s" | "t" | "u" | "v" | "w" | "x" | "y" | "z" | "ä" | "ö" | "ü" | "ß" .
Zeile =
    [ Kommentar ] "\n" .
Kommentar =
    "//" { Alle Zeichen außer \n } .
```

### 4.4 Der erweiterte Pseudocode

Bei Aktivierung der Erweiterungen wird der Pseudocode um Unterprogramme
erweitert. Prozeduren werden nach den Variablen und vor dem Programmrumpf
vereinbart. Sie können auf die globalen Variablen zugreifen sowie lokale
Variablen und Parameter vereinbaren. Es gibt reguläre Prozeduren ohne
Rückgabewert und Funktionsprozeduren mit einem Rückgabewert. Der Aufruf
regulärer Prozeduren ist eine Anweisung; Funktionsprozeduren werden in Termen
verwendet.

Prozedurvereinbarungen beginnen mit dem Schlüsselwort `methode` und enden mit
dem Schlüsselwort `endemethode`. Bei Funktionsprozeduren wird der Typ des
Rückgabewerts nach der Parameterliste mit `:` getrennt angegeben.

### 4.5 Syntax des Pseudocodes mit Erweiterungen

Die vollständige Syntax des Pseudocodes einschließlich der Erweiterungen in
EBNF. Die Erweiterungen sind zur besseren Übersicht fett hervorgehoben:

```ebnf
Programm =
    "programm" Zeile { Variablenvereinbarung | Prozedurvereinbarung } Block "endeprogramm" Zeile .
Variablenvereinbarung =
    [ ( "attribut" | "var" ) Name { "," Name } ":" Typ ] Zeile .
Prozedurvereinbarung =
    "methode" Name "(" [ Parameterliste ] ")" [ "->" Typ ] Zeile { Variablenvereinbarung } Block "endemethode" Zeile .
Parameterliste =
    Parameter { "," Parameter } .
Parameter =
    Name ":" Typ .
Typ =
    Name | "FELD" "<" Name ">" "[" Zahl "]" .
Block =
    Anweisung { Anweisung } .
Anweisung =
    [ Zuweisung | BedingteAnweisung | MehrfachAuswahl | RückkehrAnweisung | ProzedurAufrufAnweisung |
    WiederholungEingang | WiederholungEnde | WiederholungZaehl | WiederholungAlle | Zeile ] .
Zuweisung =
    Name [ "[" Ausdruck "]" ] "=" Ausdruck Zeile .
Ausdruck =
    AusdruckUnd { "oder" AusdruckUnd } .
AusdruckUnd =
    AusdruckVergleich { "und" AusdruckVergleich } .
AusdruckVergleich =
    AusdruckStrich Vergleich AusdruckStrich .
Vergleich =
    "==" | "!=" | "<" | ">" | "<=" | ">=" .
AusdruckStrich =
    AusdruckPunkt { ( "+" | "-" ) AusdruckPunkt } .
AusdruckPunkt =
    Faktor { ( "*" | "/" | "%" ) Faktor } .
Faktor =
    ( "+" | "-" | "nicht" ) Faktor | Name [ "[" Ausdruck "]" ] | Zahl | ProzedurAufruf | "(" Ausdruck ")" .
BedingteAnweisung =
    "falls" Ausdruck "dann" Zeile Block { "sonstfalls" Ausdruck "dann" Zeile Block } [ "sonst" Zeile Block ] "endefalls" Zeile .
MehrfachAuswahl =
    "unterscheide" Ausdruck Zeile { "fall" Zahl { "," Zahl } ":" Zeile Block } [ "sonst" ":" Zeile Block ] "endeunterscheide" .
WiederholungEingang =
    "wiederhole" "solange" Ausdruck Zeile Block "endewiederhole" Zeile .
WiederholungEnde =
    "wiederhole" Zeile Block "bis" Ausdruck Zeile .
WiederholungZaehl =
    "zähle" Name "von" Ausdruck "bis" Ausdruck [ "schritt" [ "+" | "-" ] Zahl ] Zeile Block "endezähle" Zeile .
WiederholungAlle =
    "für" ( "alle" | "jedes" ) Name "in" Name Zeile Block "endefür" Zeile .
RückkehrAnweisung =
    "return" [ Ausdruck ] Zeile .
ProzedurAufrufAnweisung =
    ProzedurAufruf Zeile .
ProzedurAufruf =
    Name "(" [ Ausdruck { "," Ausdruck } ] ")" .
Name =
    Zeichen { Zeichen | Ziffer | "_" } .
Zahl =
    Ziffer { Ziffer } .
Ziffer =
    "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" .
Zeichen =
    "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "J" | "K" | "L" | "M" | "N" | "O" | "P" |
    "Q" | "R" | "S" | "T" | "U" | "V" | "W" | "X" | "Y" | "Z" | "Ä" | "Ö" | "Ü" |
    "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k" | "l" | "m" | "n" | "o" | "p" |
    "q" | "r" | "s" | "t" | "u" | "v" | "w" | "x" | "y" | "z" | "ä" | "ö" | "ü" | "ß" .
Zeile =
    [ Kommentar ] "\n" .
Kommentar =
    "//" { Alle Zeichen außer \n } .
```
