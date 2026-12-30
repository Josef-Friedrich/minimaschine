# 2. Bedienung der Minimaschine[^bedienung]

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

| Stackpointer   | Das Stackpointerregister (Kellerspeicherregister) der Maschine                                                            |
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
Fensters.<br>
Mit „Ausführen” wird die Programmausführung gestartet; die Ausführung endet bei
Erreichen des Befehls HOLD oder eines illegalen Befehlscodes.<br>
Mit „Einzelschritt” wird genau ein Befehl ausgeführt; dieser Modus dient
insbesondere zum Demonstrieren der Befehle oder zum Testen von Programmen.<br>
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
„Mikroschritt” ist daher in dieser Darstellung nicht angeboten.<br>
Alle Funktionen, Knöpfe und Menüs entsprechen ansonsten genau der Beschreibung
des detaillierten CPU-Fensters (siehe
[2.4](https://schule.awiedemann.de/manualmini/bedienung.html#lab4)).<br>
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
