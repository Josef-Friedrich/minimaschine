// Minimaschine, copyright (c) 2026 Albert Wiedemann
//

class Speicheranzeige {
  constructor() {
    this.letzteÄnderung = -1
    this.art = 0
    let text = '<table>\n'
    for (let i = 0; i <= 6553; i++) {
      text = text + "<tr><td class='zelle1'>" + i + '</td>'
      for (let j = 0; j <= 9; j++) {
        text =
          text +
          "<td id='z_" +
          (i * 10 + j) +
          "' class='zelle2'>" +
          (i * 10 + j <= 65535
            ? derSpeicher.WortMitVorzeichenGeben(i * 10 + j)
            : '&nbsp') +
          '</td>'
      }
      text = text + '</tr>\n'
    }
    text = text + '\n</table>'
    document.getElementById('speicheranzeige').innerHTML = text
  }

  AnzeigewertGeben(adr) {
    switch (this.art) {
      case 0:
        return derSpeicher.WortMitVorzeichenGeben(adr)
      case 1:
        return derSpeicher.WortOhneVorzeichenGeben(adr)
      case 2:
        return (
          '0000' + derSpeicher.WortOhneVorzeichenGeben(adr).toString(16)
        ).slice(-4)
      case 3:
        if (adr % 2 == 0) {
          const op = derSpeicher.WortOhneVorzeichenGeben(adr)
          const modus = Math.trunc(op / 256)
          let text = assemblerbefehle.MnemonicGeben(op % 256)
          if (modus == CpuAdrArten.immedadr) {
            text = text + 'I'
          } else if (modus == CpuAdrArten.indadr) {
            text = text + ' @'
          }
          return text
        } else {
          return derSpeicher.WortOhneVorzeichenGeben(adr)
        }
      default:
        return ''
    }
  }

  SpeicherGeändertMelden(adr) {
    if (this.letzteÄnderung >= 0) {
      document.getElementById('z_' + this.letzteÄnderung).innerHTML =
        '<span>' + this.AnzeigewertGeben(this.letzteÄnderung) + '</span>'
      this.letzteÄnderung = -1
    }
    if (adr >= 0) {
      document.getElementById('z_' + adr).innerHTML =
        "<span style='color:red'>" + this.AnzeigewertGeben(adr) + '</span>'
      this.letzteÄnderung = adr
    }
  }

  SpeicherÄndern() {
    const adr = Number.parseInt(document.getElementById('adresse').value)
    const wert = Number.parseInt(document.getElementById('wert').value)
    if (Number.isNaN(adr)) {
      window.alert('Adresse ist keine ganze Zahl')
    } else if (Number.isNaN(wert)) {
      window.alert('Wert ist keine ganze Zahl')
    } else if (adr < 0 || adr > 65535) {
      window.alert('Adresse muss einen Wert zwischen 0 und 65535 haben')
    } else if (wert < -32768 || wert > 65535) {
      window.alert('Wert muss einen Wert zwischen -32768 und 65535 haben')
    } else {
      derSpeicher.WortSetzen(adr, wert)
    }
  }

  AnzeigeÄndern(art) {
    this.art = art
    if (art == 1) {
      cpuE.UnsigendSetzen(true)
      cpuD.UnsigendSetzen(true)
      cpuE.HexaSetzen(false)
      cpuD.HexaSetzen(false)
    } else if (art == 2) {
      cpuE.UnsigendSetzen(false)
      cpuD.UnsigendSetzen(false)
      cpuE.HexaSetzen(true)
      cpuD.HexaSetzen(true)
    } else {
      cpuE.UnsigendSetzen(false)
      cpuD.UnsigendSetzen(false)
      cpuE.HexaSetzen(false)
      cpuD.HexaSetzen(false)
    }
    let text = '<table>\n'
    for (let i = 0; i <= 6553; i++) {
      text = text + "<tr><td class='zelle1'>" + i + '</td>'
      for (let j = 0; j <= 9; j++) {
        text =
          text +
          "<td id='z_" +
          (i * 10 + j) +
          "' class='zelle2'>" +
          (i * 10 + j <= 65535 ? this.AnzeigewertGeben(i * 10 + j) : '&nbsp') +
          '</td>'
      }
      text = text + '</tr>\n'
    }
    text = text + '\n</table>'
    document.getElementById('speicheranzeige').innerHTML = text
  }
}
