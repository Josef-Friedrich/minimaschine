# 1. Übersicht über die Minimaschine[^ueber]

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
