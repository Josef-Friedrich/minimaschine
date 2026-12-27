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

## 1. Übersicht über die Minimaschine[^ueber]

[^ueber]:
    Diese Beschreibung der Minimaschine wurde aus der
    [Originalseite](https://schule.awiedemann.de/manualmini/ueber.html) als
    Markdown übernommen.

Die Minimaschine wurde speziell für den Einsatz als CPU-Simulator im Rahmen
des bayerischen Informatiklehrplans des G8, Jahrgangsstufe 12, entwickelt. In
Version 3.0 wurde sie gemäß den zusätzlichen Anforderungen ergänzt, die der
LehrplanPlus für die 12. bzw. 13. Jahrgangsstufe stellt.

Kern ist ein typischer Prozessor einer Registermaschine, der im
Einzelschrittmodus (jeder Befehl wird separat ausgeführt), Mikroschrittmodus
(die typischen Teile des Befehlszyklus werden separat ausgeführt) und
Abarbeitungsmodus (die Befehle werden so lange ausgeführt, bis der Befehl
`HALT` bzw. `HOLD` oder ein illegaler Befehl erreicht wurde) arbeiten kann.

Die Maschine adressiert einen Speicher von 64K 16-Bit-Worten und ist damit
eine typische 16-Bit-Maschine. Jeder Befehl besteht aus zwei Worten. Im ersten
Wort sind Opcode und Adressierungsart gespeichert, im zweiten Wort die
Adresse, die bei Befehlen ohne Adressteil mit dem Wert `0` belegt wird.
Dadurch kann jeder Befehl vollständig geladen werden, ohne ihn dekodieren zu
müssen. Sprungbefehle nutzen zur Steuerung das Flag-Register, das von allen
den Akkumulator verändernden Operationen sowie von den Befehlen `CMP` und
`CMPI` gesetzt wird. Da die Sprungbefehle absolute Adressen über den ganzen
Adressbereich haben, muss nicht zwischen kurzen und weiten Sprüngen
unterschieden werden.

Um die Arbeit mit komplexeren Programmen zu erleichtern, steht ein
symbolischer Assembler zur Verfügung. Die Befehle werden grundsätzlich als
Symbol eingegeben; die Adressteile können entweder absolut oder symbolisch
(als Marken) angegeben werden.

Um für die Kompetenzerwartung „setzen einfache Algorithmen in Assemblersprache
um und testen diese Programme mithilfe einer Registermaschinensimulation“
(INF12.LB4 EN; INF13.LB2 GN) auch zeigen zu können, dass die vollautomatische
Umsetzung von Hochsprachen selbst für diesen einfachen Prozessor möglich ist,
ist die Minimaschine um einen Compiler für Pseudocode ergänzt. Dadurch sind
automatische Übersetzungen für alle algorithmischen Grundkonzepte
einschließlich ganzzahliger und logischer Terme verfügbar.

Historisch existiert auch eine einfache Hochsprache mit Compiler für die
Minimaschine, die alle grundlegenden algorithmischen Grundkonzepte und
ganzzahlige Terme enthält.

Mit zuschaltbaren Erweiterungen, bei denen der Prozessor um ein
Stackpointer-Register, zusätzliche Befehle und komplexere Adressierungsarten
ergänzt wird, kann diese Maschine auch für Wahlkurse oder W-Seminare
eingesetzt werden, die sich mit der automatischen Übersetzung von Hochsprachen
befassen.

## 2. Bedienung der Minimaschine[^bedienung]

[^bedienung]:
    Diese Beschreibung der Bedienung wurde aus der
    [Originalseite](https://schule.awiedemann.de/manualmini/bedienung.html) als
    Markdown übernommen.

<!-- ### 2.1 Ausführbare Dateien

Von der Minimaschine existieren drei ausführbare Varianten:

| Minimaschine.jar | Ausführbare jar-Datei, die unter jedem Betriebssystem lauffähig ist.                                           |
| ---------------- | -------------------------------------------------------------------------------------------------------------- |
| Minimaschine.exe | Eine speziell für MS-Windows angepasste Variante der Minimaschine.                                             |
| Minimaschine.app | Eine speziell für macOS angepasste Variante der Minimaschine ab macOS 10.13 mit eigener Java-Laufzeitumgebung. |

Alle Varianten (außer Minimaschine.app) setzen eine Java-Laufzeitumgebung der Version 13 oder höher voraus. 

Zusätzlich zu den Desktopversionen ist eine
[Webversion](https://schule.awiedemann.de/manualmini/schule.awiedemann.de/Minimaschine)
verfügbar;\
die Unterschiede in der Bedienung im Vergleich zu den Desktopversionen sind in
Kapitel [2.9](https://schule.awiedemann.de/manualmini/bedienung.html#lab9))
beschrieben. -->

<!-- ### 2.2 Start

Gestartet wird die Maschine durch Doppelklick auf das entsprechende
Programmsymbol. Unter macOS und Windows lässt sich die Maschine auch durch
Doppelklick auf eine zugeordnete Assembler- oder Minisprachendatei starten; die
Datei wird dabei automatisch geöffnet. Nach dem Start erscheinen zwei Fenster,
die die CPU in der detaillierten Ansicht (siehe
[2.4](https://schule.awiedemann.de/manualmini/bedienung.html#lab4)) und den
Speicher (siehe
[2.6](https://schule.awiedemann.de/manualmini/bedienung.html#lab6))
repräsentieren. Gegebenenfalls wird auch bereits ein Dateifenster geöffnet. -->

<!-- ### 2.3 Die Menüzeile

Die Menüs variieren je nach ausgewähltem Fenster. Fester Bestandteil aller
Menüzeilen sind:

- Die ersten Einträge des Menüs Ablage
  - Neu: öffnen eines neuen, leeren Editorfensters zur Programmeingabe
  - öffnen: öffnen einer bestehenden Datei in einem neuen Editorfenster
- Das Bearbeiten-Menü mit seinen typischen Einträgen
- Das Werkzeuge-Menü stellt abhängig vom aktiven Fenster spezifische Aktionen
  bereit, erster Eintrag

- Große Darstellung: Stellt den Fensterinhalt für die Projektion mit dem Beamer groß dar

- Das Fenster-Menü bringt die offenen Fenster in den Vordergrund; als erster
  Menüpunkt kann dieses Manual im Browser geöffent werden

Der Menüpunkt Beenden ist abhängig vom Betriebssystem im Menü Minimaschine
(macOS) oder im Menü Ablage (andere Betriebssysteme).

Die fensterspezifischen Menüeinträge werden dort besprochen. -->

### 2.4 Das detaillierte CPU-Fenster

| ![](https://schule.awiedemann.de/manualmini/cpu_detail.png) | ![](https://schule.awiedemann.de/manualmini/cpu_detail_erw.png) |
| :---------------------------------------------------------: | :-------------------------------------------------------------: |
|                       Voreingestellt                        |                            Erweitert                            |

Dieses Fenster stellt die Grundbestandteile der CPU sowie einen relevanten
Ausschnitt aus dem Speicher dar. Weiter enthält es die Bedienelemente zum
Ausführen eines im Speicher befindlichen Programms.

Die Teile im Einzelnen von links nach rechts:

| Akkumulator     | Der Akkumulator der Maschine                                                                                                                                                                                                                                                                   |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ALU             | Das Y-förmig dargestellte Rechenwerk zeigt links oben den ersten Operanden (Akku), in der Mitte oben die Operation, rechts oben den zweiten Operanden (Speicherwert oder Wert aus dem Befehl) und unten das Ergebnis der Operation                                                             |
| Status          | Das Statusregister mit den vier Flags Z (letzte Operation hatte das Ergebnis 0), N (letzte Operation hatte ein negatives Ergebnis), V (letzte Operation hatte einen Überlauf bei vorzeichenbehafteter Arithmetik) und C (letzte Operation hatte einen Überlauf bei vorzeichenloser Arithmetik) |
| Befehlsregister | Das Befehlsregister zeigt Operationscode und Adressteil                                                                                                                                                                                                                                        |
| Programmzähler  | Der Programmzähler der Maschine                                                                                                                                                                                                                                                                |
| Speicher oben   | Der Speicherinhalt um den Wert des Programmzählers; so sind der aktuelle und der folgende Befehl uninterpretiert sichtbar                                                                                                                                                                      |
| Speicher unten  | Der Speicherinhalt um den Wert des letzten Adressteils                                                                                                                                                                                                                                         |

In der erweiterten Version kommen von links nach rechts dazu:

| Stackpointer   | Das Stackpointerregister(Kellerspeicherregister) der Maschine                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Speicher oben  | Der Speicherinhalt um den Wert des Programmzählers; so sind der aktuelle und der folgende Befehl uninterpretiert sichtbar |
| Speicher mitte | Der Speicherinhalt um den Wert des letzten Adressteils                                                                    |
| Speicher unten | Der Speicherinhalt über dem Wert des Stackpointers                                                                        |

Über den CPU-Bestandteilen ist der Datenbus dargestellt; im Mikroschrittmodus
werden hier auch die übertragenen Daten dargestellt. In der Mitte steht der
aktuelle Mikroschrittstatus. Unter den CPU-Bestandteilen ist der Adressbus
dargestellt; im Mikroschrittmodus werden hier auch die von der CPU angelegten
Adressen dargestellt. Unter dem Adressbus ist der Steuerbus symbolisiert. Hier
wird im Mikroschrittmodus die Datenflussrichtung (Schreiben / Lesen) angezeigt.

Ausgeführt werden Programme mithilfe der drei Knöpfe am unteren Rand des
Fensters.\
Mit „Ausführen” wird die Programmausführung gestartet; die Ausführung endet bei
Erreichen des Befehls HOLD oder eines illegalen Befehlscodes.\
Mit „Einzelschritt” wird genau ein Befehl ausgeführt; dieser Modus dient
insbesondere zum Demonstrieren der Befehle oder zum Testen von Programmen.\
Mit „Mikroschritt” lassen sich die einzelnen Phasen eines Befehls (Holen –
Dekodieren – Ausführen) mit ihrer Wirkung auf Register und Busse genau
betrachten.

Spezielle Menüpunkte sind im Menü Werkzeuge zu finden. Hier kann man zwischen
detaillierter und einfacher Ansicht umschalten. Mit dem Menüpunkt
„Abbruchschranke setzen“ kann man die Zeit bis zum Abbruch von Programmen
einstellen (Angabe in Sekunden). Der Menüpunkt „CPU zurücksetzen” setzt den
Programmzähler und den Akkumulator auf den Wert 0 und löscht alle Flags ohne den
Speicher zu verändern; danach kann ein Programm neu gestartet werden. Mit den
Menüpunkt „Erweitert” können die Erweiterungen an- und ausgeschaltet werden.

### 2.5 Das einfache CPU-Fenster

---

| ![](https://schule.awiedemann.de/manualmini/cpu_einfach.png) | ![](https://schule.awiedemann.de/manualmini/cpu_einfach_erw.png) |
| :----------------------------------------------------------: | :--------------------------------------------------------------: |
|                        Voreingestellt                        |                            Erweitert                             |

Dieses Fenster ist eine vereinfachte Darstellung der CPU, die nur noch die
Registerinhalte und den relevanten Teil des Speichers zeigt. Der Knopf
„Mikroschritt” ist daher in dieser Darstellung nicht angeboten.\
Alle Funktionen, Knöpfe und Menüs entsprechen ansonsten genau der Beschreibung
des detaillierten CPU-Fensters (siehe
[2.4](https://schule.awiedemann.de/manualmini/bedienung.html#lab4)).\
Im erweiterten Modus wird zusätzlich das Stackpointerregister angezeigt; der
Speicherauszug ist noch um den aktuellen Stackbereich ergänzt.

### 2.6 Das Speicher-Fenster

![](https://schule.awiedemann.de/manualmini/speicher.png)

In diesem Fenster wird der Inhalt das Speichers dargestellt. Die Darstellung der
Speicheradressen ist dezimal, auf Wunsch auch hexadezimal; jeweils zehn
Speicherzellen sind in einer Zeile angezeigt. Die Zellinhalte werden als ganze,
vorzeichenbehaftete Dezimalzahlen, als ganze, vorzeichenlose Dezimalzahlen, als
vorzeichenlose Hexadezimalzahlen oder als Opcodes interpretiert dargestellt; der
Inhalt der jeweils zuletzt geänderten Zelle wird rot angezeigt.

Bei Bedarf kann das Speicherfenster auch zum Verändern des Speichers verwendet
werden. Die Aktivierung des Editiermodus erfolgt über das Werkzeugmenü. Editiert
wird durch Klick auf die gewünschte Zelle und Eingabe des neuen Wertes. Beim
Verlassen der Zelle wird der (neue) Wert automatisch in den Speicher übernommen.

Für das Speicherfenster ist vor allem das Werkzeuge-Menü wichtig.

- Das Werkzeuge-Menü erlaubt das Bearbeiten des Speichers
  - Speicher löschen: Belegt den Speicherinhalt mit 0-Werten
  - Darstellung: Aktiviert ein Untermenü mit den Optionen "Zahl mit Vorzeichen",
    "Zahl ohne Vorzeichen", "Zahl hexadezimal" und "Opcodes anzeigen".
  - Speicher editieren: Aktiviert oder deaktiviert den Edtiermodus des
    Speicherfensters.

<!-- ### 2.7 Die Editor-Fenster

![](https://schule.awiedemann.de/manualmini/editor.png)

Die Editorfenster dienen zur Eingabe von Assembler- oder Minisprachenprogrammen.
Sie implementieren einen einfachen Editor, der die Zwischenablage unterstützt
(Kopieren, Ausschneiden und Einfügen) sowie das Widerrufen und Wiederholen von
Änderungen.

Für die Editorfenster sind Menüpunkte aus allen Menüs verfügbar.

- Das Menü Ablage
  - Neu: öffnen eines neuen, leeren Editorfensters zur Programmeingabe
  - öffnen: öffnen einer bestehenden Datei in einem neuen Editorfenster
  - Schliessen: Schließen eines offenen Fensters, bei ungesicherten Änderungen wird nachgefragt.
  - Sichern: Der Fensterinhalt wird in die zugeordnete Datei gesichert, gegebenenfalls wird die Datei angelegt.
  - Sichern unter ...: Der Fensterinhalt wird in eine neu zuzuordnende Datei gesichert.
  - Drucken ...: Der Fensterinhalt wird gedruckt.
- Das Bearbeiten-Menü mit seinen typischen Einträgen
  - Widerrufen: Nimmt die letzte Eingabe zurück.
  - Wiederholen: Wiederholt die zuletzt zurückgenommene Eingabe.
  - Einfügen: Fügt den Inhalt der Zwischenablage an der Cursorposition ein.
  - Kopieren: Kopiert den ausgewählten Bereich in die Zwischenablage.
  - Ausschneiden: Kopiert den ausgewählten Bereich in die Zwischenablage und löscht ihn im Fenster.
  - Alles auswählen: Der gesamte Fensterinhalt wird ausgewählt.
- Das Werkzeuge-Menü
  - Fonts: Auswahl des Fonts für dieses Editorfenster.
  - Assemblieren: Löscht den Speicher und assembliert den Fensterinhalt; es muss sich um eine Assemblerquelle handeln.
  - Assemblieren und Speicher behalten: Assembliert den Fensterinhalt; es muss sich um eine Assemblerquelle handeln. Der Speicher wird nicht gelöscht
  - Übersetzen: Assembliert den Fensterinhalt; es muss sich um eine Minisprachenquelle handeln.
  - Assemblertext anzeigen: Zeigt die zum Fensterinhalt gehörende Assemblerquelle an; es muss sich um eine Minisprachenquelle handeln. -->

<!-- ### 2.8 Die Assembleranzeige-Fenster

![](https://schule.awiedemann.de/manualmini/anzeige.png)

In den Assembleranzeige-Fenstern wird auf Wunsch der zu einem
Minisprachenprogramm gehörende Assemblertext angezeigt. Diese Funktion ist
speziell dafür vorgesehen, den Schülern zu zeigen, dass eine vollautomatische
Übersetzung einer Hochsprachenquelle den strukturell gleichen Assemblertext
ergibt, den Schüler „von Hand” erzeugt hätten.

Assembleranzeige-Fenster haben keine speziell zugeordneten Menüs; die
Editierfunktionen des Bearbeiten-Menüs sind verfügbar. -->

<!-- ### 2.9 Bedienungsdetails der Webversion

Da eine webbasierte Version auf die Möglichkeiten innerhalb eines
Browserfensters abgestimmt sein muss, ergeben sich zu den in den vorigen
Kapiteln beschriebenen Bedienungskonzepten notwendigerweise diverse
Unterschiede.

- Die grundlegenden Fenster (CPU-Anzeige, Speicheranzeige und Editorfenster)
  sind als Einheiten innerhalb des Browserfensters konzipiert;\
  sie werden je nach Fenstergröße automatisch nebeneinander oder untereinander (oder gemischt) angeordnet.
- Es ist nur ein Editorfenster möglich.
- Weitere Anzeigen werden über Popup-Fenster realisiert.
- Die Menüzeile entfällt; deren Funktionalitäten – insbesondere des
  Werktzeugmenüs – werden über Knöpfe unterhalb des bisherigen Fensterinhalts
  angeboten.

![](https://schule.awiedemann.de/manualmini/cpu_web.png)

Unter der CPU-Anzeige (Details siehe
[2.4](https://schule.awiedemann.de/manualmini/bedienung.html#lab4) bzw.
[2.5](https://schule.awiedemann.de/manualmini/bedienung.html#lab5)) sind außer
den bisherigen Knöpfen für "Ausführen", "Schritt", ggf. "Mikroschritt" und
"Zurücksetzen" Checkboxen für detaillierte / einfache Darstellung sowie die
erweiterte Minimaschine vorhanden. Hier kann man auch die Zeit bis zum Abbruch
von Programmen einstellen (Angabe in Sekunden).

![](https://schule.awiedemann.de/manualmini/speicher_web.png)

Unter der Inhaltsanzeige des Speichers kann die Art der Anzeige über Radioknöpfe
ausgewählt werden.\
Für die Änderung des Speicherinhalts können Adresse und neuer Inhalt in zwei
Eingabefeldern angegeben werden. Diese Funktionalität muss nicht eigens frei
geschaltet werden.

![](https://schule.awiedemann.de/manualmini/editor_web.png)

Unter dem Editorbereich sind zunächst die Werkzeugmenü-Funktionalitäten
"Assemblieren", "Assemblieren und Speicher behalten", "Übersetzen" und
"Assemblertext anzeigen" (vgl.
[2.7](https://schule.awiedemann.de/manualmini/bedienung.html#lab7)) über Knöpfe
angeboten.\
Darunter befinden sich die Knöpfe für "Öffnen" und "Sichern" von Dateien. Neben
dem Sichern-Knopf kann der Dateiname angegeben werden. Die Sicherung erfolgt in
den im Browser eingestellten Download-Ordner.\
Beim Anklicken des Öffnen-Knopfs wird eine Weitere Zeile zum Auswählen der zu
ladenden Datei angeboten:\
![](https://schule.awiedemann.de/manualmini/oeffnen_web.png)\
Die Datei kann nun ausgewählt und hochgeladen werden ("Datei auswählen") oder
die Aktion wird abgebrochen ("Abbrechen"). Der Name der zuletzt ausgewählten
Datei wird angezeigt. -->

## 3. Die Assemblersprache[^assembler]

[^assembler]:
    Diese Beschreibung der Assemblersprache wurde aus der
    [Originalseite](https://schule.awiedemann.de/manualmini/assembler.html) als
    Markdown übernommen.

### 3.1 Aufbau der Assemblersprache

Als typischer Vertreter einer einfachen Registermaschine hat die Minimaschine
einen Akkumulator, der bei Rechenoperationen vor der jeweiligen Operation den
ersten Operanden und nach Ausführung der Operation das Ergebnis beinhaltet. Bei
Speicheroperationen ist er Ziel oder Quelle. Entsprechend ist die Maschine als
Ein-Adress-Maschine konzipiert, d.h. die Befehle haben einen Adressteil (in der
Regel Speicheradresse oder direkt verwendete Zahl); bei speziellen Befehlen wird
der Adressteil nicht benutzt.

Der Assembler erlaubt sowohl absolute Adressierung, d.h. Angabe betroffener
Speicherzellen als konkrete Zahlenwerte, als auch symbolische Adressierung.
Dabei wird als Adressteil eine Marke (Bezeichner) angegeben; diese Marke ist an
anderer Stelle (Programm oder Daten) vereinbart. Der Assembler berechnet dann
die Adresse automatisch.

Die Adressierungsarten im Detail:

- Direkte Adressierung der Form `<Adresse>`: der Adressteil bezeichnet die
  Adresse der anzusprechenden Speicherzelle.
- Indirekte Adressierung der Form `(<Adresse>)`: der Adressteil bezeichnet eine
  Speicherzelle, in der die Adresse der anzusprechenden Speicherzelle steht.
- Immediate-Adressierung der Form `$<Adresse>`: der Adressteil ist der Operand;
  die Immediate-Pseudobefehle mit der Endung `I` haben die gleiche Wirkung.

Durch das Einschalten der Erweiterungen werden neben dem Stackpointerregister
und zusätzlichen Befehlen auch weitere Adressierungsarten um Zugriff auf auf dem
Stack gespeicherte Werte ermöglicht.

- Offset-Adressierung der Form `<Adresse>(SP)`: die Summe aus Adresse und
  Stackpointerwert bezeichnet die Adresse der anzusprechenden Speicherzelle.
- Offset-Indirekt-Adressierung der Form `@<Adresse>(SP)`: die Summe aus Adresse
  und Stackpointerwert bezeichnet eine Speicherzelle, in der die Adresse der
  anzusprechenden Speicherzelle steht.
- Immediate-Offset-Adressierung der Form `$<Adresse>(SP)`: der Adressteil, d.h.
  die Summe aus Stackpointerwert und Adresse, ist der Operand.

### 3.2 Programmaufbau

Assemblerprogramme haben einen sehr einfach strukturierten Aufbau. Ein
Assemblerprogramm besteht aus einer Folge von Befehlszeilen. Jede Befehlszeile
besteht aus einer optionalen Marke, dem Befehl und einem optionalen (vom Befehl
abhängenden) Adressteil. Leere Zeilen oder Zeilen, die nur eine Marke enthalten,
sind ebenfalls möglich.

Das Zeichen `#` leitet einen Kommentar ein. Kommentare gehen grundsätzlich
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

In EBNF lässt sich die Syntax der Assemblersprache kurz zusammenfassen.

```ebnf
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

Die Erweiterungen in der Syntax sind `Adresse(SP)`, `@Adresse(SP)`,
`$Adresse(SP)` sowie die Befehle `JSR`, `RTS`, `PUSH`, `POP`, `RSV`, `REL`,
`CALL` und `RETURN`.

Die obige EBNF beschreibt die Sprache vereinfacht: Der bestehende Assembler
akzeptiert beispielsweise auch `_` am Anfang eines Bezeichners. Bei
Stack-Adressierung unterstützt er nicht jede Kombination aus symbolischer
Adresse und Adressierungsart, die die EBNF nahelegt.

Für zukünftige Editorfunktionen gibt es zusätzlich den internen Parser
`src/minimaschine/assembly-ng.ts`. Er erhält den ursprünglichen Quelltext und
meldet Syntaxfehler, assembliert aber nicht und prüft weder Befehle noch Marken
oder den Maschinenmodus. Er erkennt die einfache und erweiterte Syntax gemeinsam;
die vollständige Zulässigkeitsprüfung bleibt dem bestehenden Assembler
beziehungsweise einer späteren semantischen Analyse vorbehalten.

Die mit `#` eingeleiteten Kommentare treten im Syntaxdiagramm nicht auf, da sie
entsprechend den Leerzeichen, Tabulatoren oder Zeilenwechseln bereits bei der
Zerlegung des Quelltextes in Terminalsymbole abgearbeitet werden.

### 3.4 Befehlsübersicht

Die folgende Tabelle beschreibt die Befehle der Minimaschine geordnet nach
Funktionsgruppen. Wiedergegeben sind nur die großgeschriebenen Varianten der
Befehlsmnemonics.

#### Speicherbefehle

| Befehl          | Bedeutung                                                                                               |
| --------------- | ------------------------------------------------------------------------------------------------------- |
| `LOAD adresse`  | Lädt den Wert der angegebenen Adresse in den Akkumulator.                                               |
| `LOADI zahl`    | Lädt die angegebene Zahl in den Akkumulator. Negative Werte sind möglich. Adressen sind nicht zulässig. |
| `STORE adresse` | Speichert den Wert im Akkumulator an der angegebenen Adresse.                                           |

#### Arithmetikbefehle

| Befehl          | Bedeutung                                                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `ADD adresse`   | Addiert den Wert von der angegebenen Adresse zum Akkumulator.                                                                    |
| `SUB adresse`   | Subtrahiert den Wert der angegebenen Adresse vom Akkumulator.                                                                    |
| `MUL adresse`   | Multipliziert den Wert von der angegebenen Adresse zum Akkumulator.                                                              |
| `DIV adresse`   | Dividiert den Wert im Akkumulator durch den Wert der angegebenen Adresse.                                                        |
| `MOD adresse`   | Dividiert den Wert im Akkumulator durch den Wert der angegebenen Adresse und speichert den Rest im Akkumulator.                  |
| `DIVU adresse`  | Dividiert den Wert im Akkumulator durch den Wert der angegebenen Adresse vorzeichenlos.                                          |
| `MODU adresse`  | Dividiert den Wert im Akkumulator durch den Wert der angegebenen Adresse vorzeichenlos und speichert den Rest im Akkumulator.    |
| `MULH adresse`  | Multipliziert den Wert von der angegebenen Adresse zum Akkumulator und speichert die oberen 16 Bit im Akkumulator.               |
| `MULHU adresse` | Multipliziert den Wert von der angegebenen Adresse zum Akkumulator vorzeichenlos und speichert die oberen 16 Bit im Akkumulator. |
| `CMP adresse`   | Vergleicht den Wert der angegebenen Adresse mit dem Akkumulator und setzt Null- und Negativflag entsprechend.                    |
| `ADDI zahl`     | Addiert den angegebenen Wert zum Akkumulator.                                                                                    |
| `SUBI zahl`     | Subtrahiert den angegebenen Wert vom Akkumulator.                                                                                |
| `MULI zahl`     | Multipliziert den angegebenen Wert zum Akkumulator.                                                                              |
| `DIVI zahl`     | Dividiert den Wert im Akkumulator durch den angegebenen Wert.                                                                    |
| `MODI zahl`     | Dividiert den Wert im Akkumulator durch den angegebenen Wert und speichert den Rest im Akkumulator.                              |
| `DIVUI zahl`    | Dividiert den Wert im Akkumulator durch den angegebenen Wert vorzeichenlos.                                                      |
| `MODUI zahl`    | Dividiert den Wert im Akkumulator durch den angegebenen Wert vorzeichenlos und speichert den Rest im Akkumulator.                |
| `MULHI zahl`    | Multipliziert den angegebenen Wert zum Akkumulator und speicher die oberen 16 Bit im Akkumulator.                                |
| `MULHUI zahl`   | Multipliziert den angegebenen Wert zum Akkumulator vorzeichenlos und speicher die oberen 16 Bit im Akkumulator.                  |
| `CMPI zahl`     | Vergleicht den angegebenen Wert mit dem Akkumulator und setzt Null- und Negativflag entsprechend.                                |

#### Bitmanipulationsbefehle

| Befehl         | Bedeutung                                                                                                                                                                                                      |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AND adresse`  | Bitweise logische Und-Verknüpfung des Werts der angegebenen Adresse mit dem Akkumulator.                                                                                                                       |
| `OR adresse`   | Bitweise logische Oder-Verknüpfung des Werts der angegebenen Adresse mit dem Akkumulator.                                                                                                                      |
| `XOR adresse`  | Bitweise logische Exklusiv-Oder-Verknüpfung des Werts der angegebenen Adresse mit dem Akkumulator.                                                                                                             |
| `NOT`          | Bitweise logische Invertierung des Werts im Akkumulator.                                                                                                                                                       |
| `SHL adresse`  | Die Bitfolge im Akkumulator wird um die unter der angegebenen Adresse gespeicherte Anzahl Bits nach links geschoben. Frei werdende Bits werden mit `0`-Werten belegt.                                          |
| `SHR adresse`  | Die Bitfolge im Akkumulator wird um die unter der angegebenen Adresse gespeicherte Anzahl Bits nach rechts geschoben. Frei werdende Bits werden mit `0`-Werten belegt.                                         |
| `SHRA adresse` | Die Bitfolge im Akkumulator wird um die unter der angegebenen Adresse gespeicherte Anzahl Bits nach rechts geschoben. Frei werdende Bits werden mit dem ursprünglich vordersten Bit belegt (Vorzeichenerhalt). |
| `ANDI zahl`    | Bitweise logische Und-Verknüpfung der angegebenen Zahl mit dem Akkumulator.                                                                                                                                    |
| `ORI zahl`     | Bitweise logische Oder-Verknüpfung der angegebenen Zahl mit dem Akkumulator.                                                                                                                                   |
| `XORI zahl`    | Bitweise logische Exklusiv-Oder-Verknüpfung der angegebenen Zahl mit dem Akkumulator.                                                                                                                          |
| `SHLI zahl`    | Die Bitfolge im Akkumulator wird um die angegebene Anzahl Bits nach links geschoben. Frei werdende Bits werden mit `0`-Werten belegt.                                                                          |
| `SHRI zahl`    | Die Bitfolge im Akkumulator wird um die angegebene Anzahl Bits nach rechts geschoben. Frei werdende Bits werden mit `0`-Werten belegt.                                                                         |
| `SHRAI zahl`   | Die Bitfolge im Akkumulator wird um die angegebene Anzahl Bits nach rechts geschoben. Frei werdende Bits werden mit dem ursprünglich vordersten Bit belegt (Vorzeichenerhalt).                                 |

#### Sprungbefehle

| Befehl          | Bedeutung                                                                                                                                           |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JMPP adresse`  | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation positiv (`> 0`) war, d.h. weder `N` noch `Z`-Flag sind gesetzt.             |
| `JMPNN adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht negativ (`≥ 0`) war, d.h. das `N`-Flag ist nicht gesetzt.             |
| `JMPN adresse`  | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation negativ (`< 0`) war, d.h. das `N`-Flag ist gesetzt.                         |
| `JMPNP adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht positiv (`≤ 0`) war, d.h. das `N`-Flag oder das `Z`-Flag ist gesetzt. |
| `JMPZ adresse`  | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation null (`= 0`) war, d.h. das `Z`-Flag ist gesetzt.                            |
| `JMPNZ adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht null (`≠ 0`) war, d.h. das `Z`-Flag ist nicht gesetzt.                |
| `JMPV adresse`  | Springt zur angegebenen Adresse, wenn die letzte Operation einen vorzeichenbehafteten Überlauf verursacht hat, d.h. das `V`-Flag ist gesetzt.       |
| `JMPC adresse`  | Springt zur angegebenen Adresse, wenn die letzte Operation einen vorzeichenlosen Überlauf verursacht hat, d.h. das `C`-Flag ist gesetzt.            |
| `JMP adresse`   | Springt zur angegebenen Adresse.                                                                                                                    |

#### Alternative Notation der Sprungbefehle

| Befehl        | Bedeutung                                                                                                                                           |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JGT adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation positiv (`> 0`) war, d.h. weder `N` noch `Z`-Flag sind gesetzt.             |
| `JGE adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht negativ (`≥ 0`) war, d.h. das `N`-Flag ist nicht gesetzt.             |
| `JLT adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation negativ (`< 0`) war, d.h. das `N`-Flag ist gesetzt.                         |
| `JLE adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht positiv (`≤ 0`) war, d.h. das `N`-Flag oder das `Z`-Flag ist gesetzt. |
| `JEQ adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation null (`= 0`) war, d.h. das `Z`-Flag ist gesetzt.                            |
| `JNE adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht null (`≠ 0`) war, d.h. das `Z`-Flag ist nicht gesetzt.                |
| `JOV adresse` | Springt zur angegebenen Adresse, wenn die letzte Operation einen vorzeichenbehafteten Überlauf verursacht hat, d.h. das `V`-Flag ist gesetzt.       |
| `JOC adresse` | Springt zur angegebenen Adresse, wenn die letzte Operation einen vorzeichenlosen Überlauf verursacht hat, d.h. das `C`-Flag ist gesetzt.            |

#### Bedingte Sprungbefehle für vorzeichenlose Arithmetik

| Befehl        | Bedeutung                                                                                                                                           |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JHI adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation positiv (`> 0`) war, d.h. weder C noch `Z`-Flag sind gesetzt.               |
| `JHS adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht negativ (`≥ 0`) war, d.h. das `C`-Flag ist nicht gesetzt.             |
| `JLO adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation negativ (`< 0`) war, d.h. das `C`-Flag ist gesetzt.                         |
| `JLS adresse` | Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht positiv (`≤ 0`) war, d.h. das `C`-Flag oder das `Z`-Flag ist gesetzt. |

#### Sonstige Befehle

| Befehl  | Bedeutung                                                                                                        |
| ------- | ---------------------------------------------------------------------------------------------------------------- |
| `HALT`  | Hält den Prozessor an. Dieser Befehl hat keine Adresse.                                                          |
| `HOLD`  | Synonym für `HALT`.                                                                                              |
| `RESET` | Setzt den Prozessor auf den Startzustand zurück. Dieser Befehl hat keine Adresse.                                |
| `NOOP`  | Tut einfach nichts (NO OPeration). Dieser Befehl hat keine Adresse.                                              |
| `LOADC` | Lädt den Wert des Carry-Flags in den Akkumulator (`1` für WAHR, `0` für FALSE). Dieser Befehl hat keine Adresse. |

#### Erweiterungsbefehle für den Stackpointer

| Befehl   | Bedeutung                                                                                                                                                 |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JSR`    | Springt zu der angegebenen Adresse und speichert den Folge-`PC` auf dem Stack (Unterprogrammaufruf). Der Stackpointer wird dazu um `1` erniedrigt.        |
| `RTS`    | Springt zu der Adresse in der Speicherzelle, auf die der Stackpointer zeigt (Unterprogramm-Rücksprung). Der Stackpointer wird anschließend um `1` erhöht. |
| `PUSH`   | Erniedrigt den Stackpointer um `1` und speichert den Akkumulatorwert an der nun durch den Stackpointer gegebenen Adresse.                                 |
| `POP`    | Lädt den Inhalt der durch den Stackpointer gegebenen Adresse in den Akkumulator und erhöht den Stackpointer um `1`.                                       |
| `RSV`    | Erniedrigt den Stackpointer um den im Adressteil gegebenen Wert (Platz reservieren).                                                                      |
| `REL`    | Erhöht den Stackpointer um den im Adressteil gegebenen Wert (Platz freigeben).                                                                            |
| `CALL`   | Alternative Notation zu `JSR`.                                                                                                                            |
| `RETURN` | Alternative Notation zu `RTS`.                                                                                                                            |

#### Speicherorganisation

| Befehl      | Bedeutung                                                                         |
| ----------- | --------------------------------------------------------------------------------- |
| `WORD zahl` | Besetzt eine Speicherzelle mit der angegebenen Zahl, negative Werte sind möglich. |

## 4. Pseudocode[^pseudocode]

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

## 5. Die Minisprache[^minisprache]

[^minisprache]:
    Diese Beschreibung der Minisprache wurde aus der
    [Originalseite](https://schule.awiedemann.de/manualmini/minisprache.html) als
    Markdown übernommen.

Die Minisprache ist von der Syntax her den späteren Wirth-Sprachen
(Modula-2, Oberon) nachempfunden. Alle Strukturen sind selbstklammernd, und
Variablen werden vor Beginn des Algorithmus vereinbart. Sie unterstützt
Ein- und zweiseitige bedingte Anweisungen, Wiederholungen mit Ein- bzw.
Ausgangsbedingung sowie Zählwiederholungen.

Aufgrund der einfachen Zielmaschine gibt es keine Unterprogramme und keine
Unterstützung für Kommazahlen. Da auch auf logische Werte verzichtet wird,
beschränken sich die Variablen auf ganze Zahlen, sodass kein Typenkonzept
eingeführt werden musste.

Ergebnisse von Algorithmen müssen wie bei der Assemblerprogrammierung im
Speicher abgelegt werden. Variablen werden zu Beginn eines Programms direkt
vorbesetzt.

### 5.1 Programmaufbau

Jedes Programm besteht prinzipiell aus drei Teilen: Kopf,
Variablenvereinbarung und Rumpf.

```minisprache
PROGRAM Ggt;
(* Berechnet den GGT zweier Zahlen *)
VAR
    z1, z2;
BEGIN
    (* Startwerte *)
    z1 := 24;
    z2 := 18;
    (* eigentliche Berechnung *)
    WHILE z1 <> z2
    DO
        IF z1 >= z2
        THEN
            z1 := z1 - z2
        ELSE
            z2 := z2 - z1
        END
    END
END Ggt.
```

Der Programmkopf besteht aus dem Schlüsselwort `PROGRAM` und einem
Programmnamen, der am Ende wiederholt wird.

Die Variablenvereinbarung wird durch das Schlüsselwort `VAR` eingeleitet,
gefolgt von einer durch Komma getrennten Liste von Variablennamen.

Der durch `BEGIN` und `END name` eingeschlossene Rumpf enthält den
Algorithmus. Alle Anweisungen werden mit `;` getrennt. Für Terme werden die
üblichen Rechenzeichen (`+`, `-`, `*`, `/`) verwendet. Das Zeichen `%`
berechnet den Rest der ganzzahligen Division. Zuweisungen werden als `:=`
notiert.

Zwischen den Terminalsymbolen können Kommentare eingestreut werden.
Kommentare beginnen mit `(*` und enden mit `*)`; sie können über mehrere
Zeilen gehen. Kommentare dürfen nicht geschachtelt werden.

```ebnf
Programm =
    Kopf [ Variablenvereinbarung ] Rumpf .
Kopf =
    "PROGRAM" Bezeichner ";" .
Rumpf =
    "BEGIN" Anweisungsfolge "END" Bezeichner "." .
Variablenvereinbarung =
    "VAR" Variable { "," Variable } ";" .
Variable =
    Bezeichner .
Anweisungsfolge =
    Anweisung { ";" Anweisung } .
Anweisung =
    [ Zuweisung | BedingteAnweisung | WiederholungMitEingangsbedingung |
    WiederholungMitAusgangsbedingung | ZaehlWiederholung
    ] .
Zuweisung =
    Bezeichner ":=" Ausdruck .
BedingteAnweisung =
    "IF" Bedingung "THEN" Anweisungsfolge
    [ "ELSE" Anweisungsfolge ] "END" .
WiederholungMitEingangsbedingung =
    "WHILE" Bedingung "DO" Anweisungsfolge "END" .
WiederholungMitAusgangsbedingung =
    "REPEAT" Anweisungsfolge "UNTIL" Bedingung .
ZaehlWiederholung =
    "FOR" Bezeichner ":=" Ausdruck "TO" Ausdruck
    [ "BY" [ "+" | "-" ] Zahl ] "DO" Anweisungsfolge "END" .
Bedingung =
    Ausdruck ( "=" | "<>" | ">" | ">=" | "<" | "<=" ) Ausdruck .
Ausdruck =
    [ "+" | "-" ] Term { ( "+" | "-" ) Term } .
Term =
    Faktor { ( "*" | "/" | "%" ) Faktor } .
Faktor =
    Bezeichner | Zahl | "(" Ausdruck ")" |  .
Bezeichner =
    "A" .. "Z" | "a" .. "z" { "A" .. "Z" | "a" .. "z" | "0" .. "9" | "_" | "$" } .
Zahl =
    "0" .. "9" { "0" .. "9" } .
```

### 5.2 Die erweiterte Minisprache

Bei Aktivierung der Erweiterungen wird die Minisprache um Felder und
Unterprogramme erweitert.

Felder werden durch eine eckige Klammer mit Angabe der Feldlänge hinter dem
Variablennamen vereinbart. Der Zugriff auf die Feldelemente erfolgt ebenfalls
durch eckige Klammern; der Index läuft von `0` bis Länge minus `1`. Eine
Indexkontrolle findet nicht statt.

Prozeduren werden nach den Variablen und vor dem Programmrumpf vereinbart.
Sie können auf die globalen Variablen zugreifen sowie lokale Variablen und
Parameter vereinbaren. Es werden reguläre Prozeduren ohne Rückgabewert
(Schlüsselwort `PROCEDURE`) und Funktionsprozeduren mit einer ganzen Zahl als
Rückgabewert (Schlüsselwort `FUNCTION`) unterschieden. Der Aufruf regulärer
Prozeduren ist eine Anweisung; Funktionsprozeduren werden in Termen verwendet.

Die vollständige Syntax der Minisprache in EBNF:

```ebnf
Programm =
    Kopf [ Variablenvereinbarung ] { Prozedurvereinbarung } Rumpf .
Kopf =
    "PROGRAM" Bezeichner ";" .
Rumpf =
    "BEGIN" Anweisungsfolge "END" Bezeichner "." .
Variablenvereinbarung =
    "VAR" Variable { "," Variable } ";" .
Variable =
    Bezeichner [ "[" Zahl "]" ] .
Prozedurvereinbarung =
    ( "PROCEDURE" | "FUNCTION" ) Bezeichner "(" [ Parameterliste ] ")" [ Variablenvereinbarung ]
    "BEGIN" Anweisungsfolge "END" Bezeichner ";" .
Parameterliste =
    Parameter { "," Parameter } .
Parameter =
    [ "VAR" ] Bezeichner [ "[" Zahl "]" ] .
Anweisungsfolge =
    Anweisung { ";" Anweisung } .
Anweisung =
    [ Zuweisung | BedingteAnweisung | WiederholungMitEingangsbedingung |
    WiederholungMitAusgangsbedingung | ZaehlWiederholung
    | Prozeduraufruf | ReturnAnweisung ] .
Zuweisung =
    Bezeichner [ "[" Ausdruck "]" ] ":=" Ausdruck .
BedingteAnweisung =
    "IF" Bedingung "THEN" Anweisungsfolge
    [ "ELSE" Anweisungsfolge ] "END" .
WiederholungMitEingangsbedingung =
    "WHILE" Bedingung "DO" Anweisungsfolge "END" .
WiederholungMitAusgangsbedingung =
    "REPEAT" Anweisungsfolge "UNTIL" Bedingung .
ZaehlWiederholung =
    "FOR" Bezeichner ":=" Ausdruck "TO" Ausdruck
    [ "BY" [ "+" | "-" ] Zahl ] "DO" Anweisungsfolge "END" .
Prozeduraufruf =
    Bezeichner "(" [ Ausdruck { "," Ausdruck } ] ")" .
ReturnAnweisung =
    "RETURN" [ Ausdruck ] .
Bedingung =
    Ausdruck ( "=" | "<>" | ">" | ">=" | "<" | "<=" ) Ausdruck .
Ausdruck =
    [ "+" | "-" ] Term { ( "+" | "-" ) Term } .
Term =
    Faktor { ( "*" | "/" | "%" ) Faktor } .
Faktor =
    Bezeichner [ "[" Ausdruck "]" ] | Zahl | "(" Ausdruck ")" | Funktionsaufruf .
Funktionsaufruf =
    Bezeichner "(" [ Ausdruck { "," Ausdruck } ] ")" .
Bezeichner =
    "A" .. "Z" | "a" .. "z" { "A" .. "Z" | "a" .. "z" | "0" .. "9" | "_" | "$" } .
Zahl =
    "0" .. "9" { "0" .. "9" } .
```

Die Kommentare treten im Syntaxdiagramm nicht auf, da sie bereits bei der
Zerlegung des Quelltextes in Terminalsymbole wie Leerzeichen, Tabulatoren oder
Zeilenwechsel abgearbeitet werden.

## Installation und Entwicklung

Ein vorhandenes VSIX-Paket über **Erweiterungen: Aus VSIX installieren**
installieren. Zum lokalen Ausprobieren das Projekt in VS Code öffnen und mit F5
den Erweiterungsentwicklungs-Host starten. Ein VSIX lässt sich bei installiertem
Node.js mit `pnpm dlx @vscode/vsce package` erstellen.
Die enthaltenen Dateien werden für VSIX über `.vscodeignore` und für npm über
`.npmignore` festgelegt.

Die Erweiterung benötigt VS Code ab Version 1.101. `pnpm run build` kompiliert
die TypeScript-Quellen außer den Testdateien und Testhelfern als ES-Module nach
`dist/` und bereinigt dieses Verzeichnis zuvor. `pnpm test` führt alle Tests mit
Vitest aus; `pnpm run test:unit` und `pnpm run test:integration` führen die
jeweiligen Testgruppen separat aus. Die Integrationstests verwenden
`vitest-plugin-vscode`, starten einen VS-Code-Erweiterungs-Host und benötigen
eine grafische Umgebung (unter Linux beispielsweise Xvfb). Die Webview-Tests verwenden ein
isoliertes VS-Code-Profil und öffnen während des Testlaufs eine lokale
Chromium-Debugging-Schnittstelle, auf die auch andere lokale Benutzer zugreifen
können. Sie sollten daher nicht auf nicht vertrauenswürdigen gemeinsam genutzten
Systemen ausgeführt werden.
Die Testquellen liegen neben dem getesteten Code in `src/`; der Einstiegspunkt
für den Erweiterungshost wird nach `.test-dist/` kompiliert.
`pnpm run check` prüft auch die Tests auf Typfehler.
Das VSIX wird über `vscode:prepublish` vor dem Paketieren gebaut.

Das Paket ist über npm als Bibliothek und Kommandozeilenwerkzeug verfügbar:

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
direkt aus JavaScript oder TypeScript verwenden:

```js
import { ErrorManager, Memory, Parser, Scanner } from 'minimaschine'

const memory = new Memory()
const errors = new ErrorManager()
new Parser(new Scanner('LOADI 42\nHALT'), memory, errors, false).parse()

if (errors.hasErrors()) {
  throw new Error(errors.getErrorMessage())
}
```

`pnpm pack` baut das Paket lokal zum Prüfen automatisch. `machine-instructions`
gibt das Objekt der Maschinenbefehle aus. Mit `--markdown` (oder `-m`) wird es
als Markdown-Tabelle, mit `--json` (oder `-j`) als JSON ausgegeben. Die Optionen
können nicht kombiniert werden; `minimaschine --help` zeigt die verfügbare
Hilfe.

Ein passender Release-Tag `vX.Y.Z` veröffentlicht das Paket über GitHub Actions
auch auf npm. Dafür muss auf npmjs.com unter **Trusted Publisher** dieses
Repository und der Workflow `publish.yml` eingetragen sein.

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
anschließend `pnpm link` einbinden. Nach Änderungen an den Quellen muss
`pnpm run build` erneut ausgeführt werden.

`pnpm run doc` erzeugt mit TypeDoc eine HTML-Dokumentation der
TypeScript-Produktionsquellen in `docs/`. `just doc` öffnet sie anschließend
über `xdg-open` im Browser und benötigt dafür `just` sowie eine grafische
Umgebung. Testdateien sind ausgeschlossen. Die Dokumentation enthält auch
private und interne Mitglieder dokumentierter Exporte; nicht exportierte
Deklarationen werden erfasst, soweit dokumentierte Typen auf sie verweisen.
EBNF- und Minisprache-Codebeispiele erscheinen dort ohne Syntaxhervorhebung.
Das generierte Verzeichnis wird bei jedem Aufruf bereinigt und nicht ins VSIX
aufgenommen.

## Formatter

Example

<!-- After /home/jf/repos/vsce/minimaschine/examples/wiedemann/fakultaet.mia -->

```
            LOADI 6
            PUSH
            JSR   factorial
            REL   $1
            STORE result
            HOLD

factorial:
            LOAD  1(SP)
            JNE   recursion
            LOADI 1
            RTS

recursion:
            SUBI  1
            PUSH
            JSR   factorial
            REL   $1
            MUL   1(SP)
            RTS
result:
            WORD  0
```

```jsonc
{
  // whitespace
  "trimTrailingWhitespace": true,
  "useTabs": false,
  "whiteSpaceAfterCommentSign": true,
  "singleBlankLines": true,
  "trimFinalNewlines": true,
  // operators
  "indentOperators": true,
  "alignOperatorsOnLabels": true,
  "uppercaseOpertors": true,
  // operands
  "alignOperands": true,
  // labels
  "labelsOnSeparateLine": false,
  "forceBlankLineBeforeLabel": false
}
```

### `alignOperands`

#### `alignOperands: true`

```
LOADI 6
PUSH
JSR   factorial
REL   $1
STORE result
```

#### `alignOperands: false`

```
LOADI 6
PUSH
JSR factorial
REL $1
STORE result
```

### `trimTrailingWhitespace`

#### `trimTrailingWhitespace: false`

```
LOADI·6·
PUSH··
JSR→factorial→
```

#### `trimTrailingWhitespace: true`

```
LOADI·6
PUSH
JSR→factorial
```
