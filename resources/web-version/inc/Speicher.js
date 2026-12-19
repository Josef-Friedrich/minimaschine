// Minimaschine, copyright (c) 2026 Albert Wiedemann
//

class Speicher {
  constructor() {
    this.beobachter = []
    this.speicher = []
    this.geändert = -1
    this.SpeicherLöschen()
  }

  Registrieren(beobachter) {
    this.beobachter.push(beobachter)
  }

  Melden() {
    for (const b of this.beobachter) {
      b.SpeicherGeändertMelden(this.geändert)
    }
  }

  SpeicherLöschen() {
    for (let i = 0; i < 65536; i++) {
      this.speicher[i] = 0
    }
    this.speicher[65535] = -1
    this.speicher[65534] = -1
    this.Melden()
  }

  WortSetzen(adresse, wert) {
    if (wert > 32767) {
      wert -= 65536
    }
    if (adresse < 0) {
      adresse += 65536
    }
    this.speicher[adresse] = wert
    this.geändert = adresse
    this.Melden()
  }

  WortOhneVorzeichenGeben(adresse) {
    let wert = this.WortMitVorzeichenGeben(adresse)
    if (wert < 0) {
      wert += 65536
    }
    return wert
  }

  WortMitVorzeichenGeben(adresse) {
    if (adresse < 0) {
      adresse += 65536
    }
    return this.speicher[adresse]
  }

  static SpeicherGeben() {
    return derSpeicher
  }
}

const derSpeicher = new Speicher()
