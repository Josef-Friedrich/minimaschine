// Minimaschine, copyright (c) 2026 Albert Wiedemann
//

class FehlerVerwaltung {
  constructor() {
    this.meldungen = []
    this.zeilen = []
    this.positionen = []
  }

  FehlerEintragen(meldung, zeile, position) {
    this.meldungen.push(meldung)
    this.zeilen.push(zeile)
    this.positionen.push(position)
  }

  FehlerAufgetreten() {
    return this.meldungen.length != 0
  }

  FehlertextMelden() {
    return this.meldungen[0]
  }

  FehlerzeileMelden() {
    return this.zeilen[0]
  }

  FehlerpositionMelden() {
    return this.positionen[0]
  }
}
