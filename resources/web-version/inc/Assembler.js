// Minimaschine, copyright (c) 2026 Albert Wiedemann
// V4.0.1 Fehler in HexZahl
//

class Scanner {
  constructor(quelle) {
    this.eof = 0
    this.illegal = 1
    this.bezeichner = 2
    this.zahl = 3
    this.doppelpunkt = 4
    this.trennung = 5
    this.plus = 6
    this.minus = 7
    this.raute = 8
    this.klammerauf = 9
    this.klammerzu = 10
    this.at = 11
    this.quelle = quelle
    this.pos = 0
    this.posStart = 0
    this.zeile = 1
    this.ch = '\u0000'
    this.zahlenwert = 0
    this.name = ''
    this.NächstesZeichen()
  }

  NächstesZeichen() {
    if (this.pos < this.quelle.length) {
      this.ch = this.quelle.charAt(this.pos++)
    } else {
      this.ch = ''
    }
  }

  Bezeichner() {
    let start = this.pos - 1
    let länge = 0
    let chUp = this.ch.toUpperCase()
    while (
      ('A' <= chUp && chUp <= 'Z') ||
      ('0' <= this.ch && this.ch <= '9') ||
      chUp == 'Ä' ||
      chUp == 'Ö' ||
      chUp == 'Ü' ||
      this.ch == 'ß' ||
      this.ch == '_' ||
      this.ch == '$'
    ) {
      this.NächstesZeichen()
      chUp = this.ch.toUpperCase()
      länge += 1
    }
    this.name = this.quelle.substring(start, start + länge)
  }

  Zahl() {
    this.zahlenwert = 0
    while ('0' <= this.ch && this.ch <= '9') {
      this.zahlenwert = this.zahlenwert * 10 + Number.parseInt(this.ch)
      this.NächstesZeichen()
    }
  }

  HexZahl() {
    this.zahlenwert = 0
    if (
      ('0' <= this.ch && this.ch <= '9') ||
      ('A' <= this.ch && this.ch <= 'F') ||
      ('a' <= this.ch && this.ch <= 'f')
    ) {
      while (
        ('0' <= this.ch && this.ch <= '9') ||
        ('A' <= this.ch && this.ch <= 'F') ||
        ('a' <= this.ch && this.ch <= 'f')
      ) {
        this.zahlenwert = this.zahlenwert * 16 + Number.parseInt(this.ch, 16) //V4.0.1
        this.NächstesZeichen()
      }
      return true
    } else {
      return false
    }
  }

  NächstesToken() {
    while (this.ch == ' ' || this.ch == '\t') {
      this.NächstesZeichen()
    }
    if (this.ch == '#') {
      this.NächstesZeichen()
      while (this.ch != '\r' && this.ch != '\n' && this.ch != '') {
        this.NächstesZeichen()
      }
    }
    if (this.ch == '') {
      this.NächstesZeichen()
      return this.eof
    } else if (this.ch == ':') {
      this.NächstesZeichen()
      return this.doppelpunkt
    } else if (this.ch == '(') {
      this.NächstesZeichen()
      return this.klammerauf
    } else if (this.ch == ')') {
      this.NächstesZeichen()
      return this.klammerzu
    } else if (this.ch == '@') {
      this.NächstesZeichen()
      return this.at
    } else if (this.ch == '\r') {
      this.NächstesZeichen()
      if (this.ch == '\n') {
        this.NächstesZeichen()
      }
      this.posStart = this.pos
      this.zeile = this.zeile + 1
      return this.trennung
    } else if (this.ch == '\n') {
      this.NächstesZeichen()
      this.posStart = this.pos
      this.zeile = this.zeile + 1
      return this.trennung
    } else if (this.ch == '+') {
      this.NächstesZeichen()
      return this.plus
    } else if (this.ch == '-') {
      this.NächstesZeichen()
      return this.minus
    } else if (this.ch == '$') {
      this.NächstesZeichen()
      return this.raute
    } else if ('1' <= this.ch && this.ch <= '9') {
      this.Zahl()
      return this.zahl
    } else if ('0' == this.ch) {
      this.NächstesZeichen()
      if (this.ch.toLowerCase() == 'x') {
        this.NächstesZeichen()
        if (!this.HexZahl()) {
          return this.illegal
        }
      } else {
        this.Zahl()
      }
      return this.zahl
    } else if (
      ('a' <= this.ch && this.ch <= 'z') ||
      ('A' <= this.ch && this.ch <= 'Z') ||
      this.ch == '_' ||
      this.ch == '$' ||
      this.chtoUpperCase() == 'Ä' ||
      this.chtoUpperCase() == 'Ö' ||
      this.chtoUpperCase() == 'Ü' ||
      this.ch == 'ß'
    ) {
      this.Bezeichner()
      return this.bezeichner
    }
    this.NächstesZeichen()
    return this.illegal
  }

  BezeichnerGeben() {
    return this.name
  }

  ZahlGeben() {
    return this.zahlenwert
  }

  PositionGeben() {
    return this.pos
  }

  ZeileGeben() {
    return this.zeile
  }

  PositionInZeileGeben() {
    return this.pos - this.posStart
  }
}

class Parser {
  constructor(sc, sp, f, erweitert) {
    this.scanner = sc
    this.speicher = sp
    this.fehler = f
    this.erweitert = erweitert
    this.pc = 0
    this.marken = new Map()
    this.fixierungen = new Map()
    this.aktToken = this.scanner.NächstesToken()
  }

  Überspringen() {
    while (
      this.aktToken != this.scanner.eof &&
      this.aktToken != this.scanner.trennung
    ) {
      this.aktToken = this.scanner.NächstesToken()
    }
  }

  Parse() {
    let name = ''
    let opcode = 0
    let adrmodus = 0
    let adresse = 0
    let vz = 0
    let posBefehl = 0
    while (this.aktToken != this.scanner.eof) {
      while (this.aktToken == this.scanner.trennung) {
        this.aktToken = this.scanner.NächstesToken()
      }
      if (this.aktToken == this.scanner.bezeichner) {
        name = this.scanner.BezeichnerGeben()
        posBefehl = this.scanner.PositionGeben()
        this.aktToken = this.scanner.NächstesToken()
        if (this.aktToken == this.scanner.doppelpunkt) {
          if (this.marken.has(name)) {
            this.fehler.FehlerEintragen(
              'Marke doppelt vereinbart',
              this.scanner.ZeileGeben(),
              this.scanner.PositionInZeileGeben()
            )
          } else if (this.erweitert && (name == 'SP' || name == 'sp')) {
            this.fehler.FehlerEintragen(
              'unzulässiger Name für Marke: ' + name,
              this.scanner.ZeileGeben(),
              this.scanner.PositionInZeileGeben()
            )
          } else {
            this.marken.set(name, this.pc)
          }
          this.aktToken = this.scanner.NächstesToken()
          if (this.aktToken == this.scanner.bezeichner) {
            name = this.scanner.BezeichnerGeben()
            posBefehl = this.scanner.PositionGeben()
            this.aktToken = this.scanner.NächstesToken()
          } else if (
            this.aktToken == this.scanner.eof ||
            this.aktToken == this.scanner.trennung
          ) {
            continue
          } else {
            this.fehler.FehlerEintragen(
              'Bezeichner erwartet',
              this.scanner.ZeileGeben(),
              this.scanner.PositionInZeileGeben()
            )
          }
        }
        if (assemblerbefehle.BezeichnerTesten(name)) {
          opcode = assemblerbefehle.OpcodeGeben(name)
          adrmodus = CpuAdrArten.keineadr
          if (opcode < 0) // Datenablagebefehl
          {
            vz = 1
            if (this.aktToken == this.scanner.minus) {
              vz = -1
              this.aktToken = this.scanner.NächstesToken()
            } else if (this.aktToken == this.scanner.plus) {
              this.aktToken = this.scanner.NächstesToken()
            }
            if (this.aktToken == this.scanner.zahl) {
              this.speicher.WortSetzen(this.pc, vz * this.scanner.ZahlGeben())
              this.pc += 1
              this.aktToken = this.scanner.NächstesToken()
            } else if (this.aktToken == this.scanner.bezeichner && vz == 1) {
              name = this.scanner.BezeichnerGeben()
              if (this.marken.has(name)) {
                this.speicher.WortSetzen(this.pc, this.marken.get(name))
              } else {
                this.fixierungen.set(this.pc, name)
              }
              this.pc += 1
              this.aktToken = this.scanner.NächstesToken()
            } else {
              this.speicher.WortSetzen(pc, 0)
              this.pc += 1
              this.fehler.FehlerEintragen(
                'Zahl erwartet',
                this.scanner.ZeileGeben(),
                this.scanner.PositionInZeileGeben()
              )
            }
          } else if (opcode >= 300) // Immediate-Alternativen
          {
            adresse = 0
            adrmodus = CpuAdrArten.immedadr
            opcode -= 300
            vz = 1
            if (this.aktToken == this.scanner.bezeichner) {
              name = this.scanner.BezeichnerGeben()
              if (this.marken.has(name)) {
                adresse = this.marken.get(name)
              } else {
                this.fixierungen.set(this.pc + 1, name)
              }
              this.aktToken = this.scanner.NächstesToken()
            } else {
              if (this.aktToken == this.scanner.minus) {
                vz = -1
                this.aktToken = this.scanner.NächstesToken()
              } else if (this.aktToken == this.scanner.plus) {
                this.aktToken = this.scanner.NächstesToken()
              }
              if (this.aktToken == this.scanner.zahl) {
                adresse = vz * this.scanner.ZahlGeben()
                this.aktToken = this.scanner.NächstesToken()
              } else {
                this.fehler.FehlerEintragen(
                  'Zahl erwartet',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
              }
            }
            this.speicher.WortSetzen(this.pc, adrmodus * 256 + opcode)
            this.pc += 1
            this.speicher.WortSetzen(this.pc, adresse)
            this.pc += 1
          } else {
            this.adresse = 0
            adrmodus = CpuAdrArten.keineadr
            if (this.aktToken == this.scanner.klammerauf) {
              this.aktToken = this.scanner.NächstesToken()
              adrmodus = CpuAdrArten.indadr
              if (this.aktToken == this.scanner.bezeichner) {
                name = this.scanner.BezeichnerGeben()
                if (this.erweitert && (name == 'SP' || name == 'sp')) {
                  adrmodus = CpuAdrArten.offsetadr
                  this.adresse = 0
                } else {
                  if (this.marken.has(name)) {
                    this.adresse = this.marken.get(name)
                  } else {
                    this.fixierungen.set(this.pc + 1, name)
                  }
                }
                this.aktToken = this.scanner.NächstesToken()
              } else if (this.aktToken == this.scanner.zahl) {
                this.adresse = this.scanner.ZahlGeben()
                this.aktToken = this.scanner.NächstesToken()
              } else {
                this.fehler.FehlerEintragen(
                  'Zahl oder Bezeichner erwartet',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
              }
              if (this.aktToken == this.scanner.klammerzu) {
                this.aktToken = this.scanner.NächstesToken()
              } else {
                this.fehler.FehlerEintragen(
                  "')' erwartet",
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
              }
            } else if (this.aktToken == this.scanner.bezeichner) {
              adrmodus = CpuAdrArten.absadr
              name = this.scanner.BezeichnerGeben()
              if (this.marken.has(name)) {
                this.adresse = this.marken.get(name)
              } else {
                this.fixierungen.set(this.pc + 1, name)
              }
              this.aktToken = this.scanner.NächstesToken()
            } else if (this.aktToken == this.scanner.zahl) {
              adrmodus = CpuAdrArten.absadr
              this.adresse = this.scanner.ZahlGeben()
              this.aktToken = this.scanner.NächstesToken()
              if (this.erweitert && this.aktToken == this.scanner.klammerauf) {
                adrmodus = CpuAdrArten.offsetadr
                this.aktToken = this.scanner.NächstesToken()
                if (this.aktToken == this.scanner.bezeichner) {
                  if (!(
                    this.scanner.BezeichnerGeben() == 'SP' ||
                    this.scanner.BezeichnerGeben() == 'sp'
                  )) {
                    this.fehler.FehlerEintragen(
                      "'SP' erwartet",
                      this.scanner.ZeileGeben(),
                      this.scanner.PositionInZeileGeben()
                    )
                  }
                  this.aktToken = this.scanner.NächstesToken()
                } else if (this.aktToken == this.scanner.zahl) {
                  this.fehler.FehlerEintragen(
                    "'SP' erwartet",
                    this.scanner.ZeileGeben(),
                    this.scanner.PositionInZeileGeben()
                  )
                  this.aktToken = this.scanner.NächstesToken()
                } else {
                  this.fehler.FehlerEintragen(
                    "'SP' erwartet",
                    this.scanner.ZeileGeben(),
                    this.scanner.PositionInZeileGeben()
                  )
                }
                if (this.aktToken == this.scanner.klammerzu) {
                  this.aktToken = this.scanner.NächstesToken()
                } else {
                  this.fehler.FehlerEintragen(
                    "')' erwartet",
                    this.scanner.ZeileGeben(),
                    this.scanner.PositionInZeileGeben()
                  )
                }
              }
            } else if (this.aktToken == this.scanner.raute) {
              adrmodus = CpuAdrArten.immedadr
              this.aktToken = this.scanner.NächstesToken()
              vz = 1
              if (this.aktToken == this.scanner.bezeichner) {
                name = this.scanner.BezeichnerGeben()
                if (this.marken.has(name)) {
                  this.adresse = this.marken.get(name)
                } else {
                  this.fixierungen.set(this.pc + 1, name)
                }
                this.aktToken = this.scanner.NächstesToken()
              } else {
                if (this.aktToken == this.scanner.minus) {
                  vz = -1
                  this.aktToken = this.scanner.NächstesToken()
                } else if (this.aktToken == this.scanner.plus) {
                  this.aktToken = this.scanner.NächstesToken()
                }
                if (this.aktToken == this.scanner.zahl) {
                  this.adresse = vz * this.scanner.ZahlGeben()
                  this.aktToken = this.scanner.NächstesToken()
                  if (
                    this.erweitert &&
                    this.aktToken == this.scanner.klammerauf
                  ) {
                    adrmodus = CpuAdrArten.offsetimmedadr
                    this.aktToken = this.scanner.NächstesToken()
                    if (this.aktToken == this.scanner.bezeichner) {
                      if (!(
                        this.scanner.BezeichnerGeben() == 'SP' ||
                        this.scanner.BezeichnerGeben() == 'sp'
                      )) {
                        this.fehler.FehlerEintragen(
                          "'SP' erwartet",
                          this.scanner.ZeileGeben(),
                          this.scanner.PositionInZeileGeben()
                        )
                      }
                      this.aktToken = this.scanner.NächstesToken()
                    } else {
                      this.fehler.FehlerEintragen(
                        "'SP' erwartet",
                        this.scanner.ZeileGeben(),
                        this.scanner.PositionInZeileGeben()
                      )
                    }
                    if (this.aktToken == this.scanner.klammerzu) {
                      this.aktToken = this.scanner.NächstesToken()
                    } else {
                      this.fehler.FehlerEintragen(
                        "')' erwartet",
                        this.scanner.ZeileGeben(),
                        this.scanner.PositionInZeileGeben()
                      )
                    }
                  }
                } else {
                  this.fehler.FehlerEintragen(
                    'Zahl erwartet',
                    this.scanner.ZeileGeben(),
                    this.scanner.PositionInZeileGeben()
                  )
                }
              }
            } else if (this.erweitert && this.aktToken == this.scanner.at) {
              adrmodus = CpuAdrArten.offsetindadr
              this.aktToken = this.scanner.NächstesToken()
              if (this.aktToken == this.scanner.zahl) {
                this.adresse = this.scanner.ZahlGeben()
                this.aktToken = this.scanner.NächstesToken()
              } else if (this.aktToken == this.scanner.bezeichner) {
                this.fehler.FehlerEintragen(
                  'Zahl erwartet',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
                this.aktToken = this.scanner.NächstesToken()
              }
              if (this.aktToken == this.scanner.klammerauf) {
                this.aktToken = this.scanner.NächstesToken()
                if (this.aktToken == this.scanner.bezeichner) {
                  if (!(
                    this.scanner.BezeichnerGeben() == 'SP' ||
                    this.scanner.BezeichnerGeben() == 'sp'
                  )) {
                    this.fehler.FehlerEintragen(
                      "'SP' erwartet",
                      this.scanner.ZeileGeben(),
                      this.scanner.PositionInZeileGeben()
                    )
                  }
                  this.aktToken = this.scanner.NächstesToken()
                } else if (this.aktToken == this.scanner.zahl) {
                  this.fehler.FehlerEintragen(
                    "'SP' erwartet",
                    this.scanner.ZeileGeben(),
                    this.scanner.PositionInZeileGeben()
                  )
                  this.aktToken = this.scanner.NächstesToken()
                } else {
                  this.fehler.FehlerEintragen(
                    "'SP' erwartet",
                    this.scanner.ZeileGeben(),
                    this.scanner.PositionInZeileGeben()
                  )
                }
                if (this.aktToken == this.scanner.klammerzu) {
                  this.aktToken = this.scanner.NächstesToken()
                } else {
                  this.fehler.FehlerEintragen(
                    "')' erwartet",
                    this.scanner.ZeileGeben(),
                    this.scanner.PositionInZeileGeben()
                  )
                }
              } else {
                this.fehler.FehlerEintragen(
                  "'(' erwartet",
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
              }
            }
            this.speicher.WortSetzen(this.pc, adrmodus * 256 + opcode)
            this.pc += 1
            this.speicher.WortSetzen(this.pc, this.adresse)
            this.pc += 1
          }
          switch (opcode) {
            case CpuBefehle.halt:
            case CpuBefehle.reset:
            case CpuBefehle.not:
            case CpuBefehle.loadc:
              if (adrmodus != CpuAdrArten.keineadr) {
                this.fehler.FehlerEintragen(
                  'Unzulässige Adressteile',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
              }
              break
            case CpuBefehle.add:
            case CpuBefehle.sub:
            case CpuBefehle.mul:
            case CpuBefehle.div:
            case CpuBefehle.mod:
            case CpuBefehle.cmp:
            case CpuBefehle.divu:
            case CpuBefehle.modu:
            case CpuBefehle.mulh:
            case CpuBefehle.mulhu:
            case CpuBefehle.load:
              if (adrmodus == CpuAdrArten.keineadr) {
                this.fehler.FehlerEintragen(
                  'Fehlender Adressteil',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
              }
              break
            case CpuBefehle.store:
              if (adrmodus == CpuAdrArten.keineadr) {
                this.fehler.FehlerEintragen(
                  'Fehlender Adressteil',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
              } else if (adrmodus == CpuAdrArten.immedadr) {
                this.fehler.FehlerEintragen(
                  'Unzulässige Adressart',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
              }
              break
            case CpuBefehle.jgt:
            case CpuBefehle.jge:
            case CpuBefehle.jlt:
            case CpuBefehle.jle:
            case CpuBefehle.jeq:
            case CpuBefehle.jne:
            case CpuBefehle.jmp:
            case CpuBefehle.jhi:
            case CpuBefehle.jhs:
            case CpuBefehle.jlo:
            case CpuBefehle.jls:
              if (adrmodus == CpuAdrArten.keineadr) {
                this.fehler.FehlerEintragen(
                  'Fehlender Adressteil',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
              } else if (
                adrmodus != CpuAdrArten.absadr &&
                adrmodus != CpuAdrArten.indadr &&
                (!this.erweitert || adrmodus != CpuAdrArten.offsetindadr)
              ) {
                this.fehler.FehlerEintragen(
                  'Unzulässige Adressart',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
              }
              break
            case CpuBefehle.push:
            case CpuBefehle.pop:
            case CpuBefehle.rts:
              if (adrmodus != CpuAdrArten.keineadr) {
                this.fehler.FehlerEintragen(
                  'Unzulässige Adressteile',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
              }
              if (!this.erweitert) {
                this.fehler.FehlerEintragen(
                  'Erweiterte Befehle nicht zulässig',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
              }
              break
            case CpuBefehle.rsv:
            case CpuBefehle.rel:
              if (adrmodus != CpuAdrArten.immedadr) {
                this.fehler.FehlerEintragen(
                  'Unzulässige Adressteile',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
              }
              break
            case CpuBefehle.jsr:
              if (adrmodus == CpuAdrArten.keineadr) {
                this.fehler.FehlerEintragen(
                  'Fehlender Adressteil',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
              } else if (adrmodus == CpuAdrArten.immedadr) {
                this.fehler.FehlerEintragen(
                  'Unzulässige Adressart',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
              }
              if (!this.erweitert) {
                this.fehler.FehlerEintragen(
                  'Erweiterte Befehle nicht zulässig',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionInZeileGeben()
                )
              }
              break
          }
          if (
            this.aktToken != this.scanner.eof &&
            this.aktToken != this.scanner.trennung
          ) {
            this.fehler.FehlerEintragen(
              'Überflüssige Adressteile',
              this.scanner.ZeileGeben(),
              this.scanner.PositionInZeileGeben()
            )
          }
        } else {
          this.fehler.FehlerEintragen(
            'Kein gültiger Befehl: ' + name,
            posBefehl
          )
          this.Überspringen()
        }
      } else if (this.aktToken != this.scanner.eof) {
        this.fehler.FehlerEintragen(
          'Bezeichner erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionInZeileGeben()
        )
        this.Überspringen()
      }
    }
    if (this.pc > 65536) {
      this.fehler.FehlerEintragen(
        'Programm zu lang',
        this.scanner.ZeileGeben(),
        this.scanner.PositionInZeileGeben()
      )
    }

    for (const pc of this.fixierungen.keys()) {
      const name = this.fixierungen.get(pc)
      if (this.marken.has(name)) {
        this.speicher.WortSetzen(pc, this.marken.get(name))
      } else {
        this.fehler.FehlerEintragen(
          'Marke nicht definiert: ' + name,
          this.scanner.ZeileGeben(),
          this.scanner.PositionInZeileGeben()
        )
      }
    }
    if (this.fehler.FehlerAufgetreten()) {
      if (this.pc > 65536) {
        this.pc = 65534
        this.speicher.WortSetzen(65534, -1)
        this.speicher.WortSetzen(65535, -1)
      }
      for (let i = 0; i < this.pc; i++) {
        this.speicher.WortSetzen(i, 0)
      }
    }
    this.speicher.WortSetzen(0, this.speicher.WortOhneVorzeichenGeben(0))
  }
}
