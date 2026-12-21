/**
 * @module
 *
 * Scans and parses Minimaschine assembly source into machine instructions,
 * reporting errors with their source locations.
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/Assembler.js
 */

import { assemblerbefehle, CpuAdrArten, CpuBefehle } from './cpu-konstanten.js'
import type { FehlerVerwaltung } from './fehler-verwaltung.js'
import type { Memory } from './memory.js'

/**
 * Converts assembly source text into tokens and tracks source positions.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Scanner.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L5|Original Javascript source code}
 */
export class Scanner {
  /**
   * Numeric code for the end-of-input token.
   */
  declare eof: number
  /**
   * Numeric code for an illegal or unrecognized character.
   */
  declare illegal: number
  /**
   * Numeric code for an identifier token.
   */
  declare bezeichner: number
  /**
   * Numeric code for a number token.
   */
  declare zahl: number
  /**
   * Numeric code for a colon token.
   */
  declare doppelpunkt: number
  /**
   * Numeric code for a line-separation token.
   */
  declare trennung: number
  /**
   * Numeric code for a plus token.
   */
  declare plus: number
  /**
   * Numeric code for a minus token.
   */
  declare minus: number
  /**
   * Numeric code for a hash token.
   */
  declare raute: number
  /**
   * Numeric code for an opening-parenthesis token.
   */
  declare klammerauf: number
  /**
   * Numeric code for a closing-parenthesis token.
   */
  declare klammerzu: number
  /**
   * Numeric code for an at-sign token.
   */
  declare at: number
  /**
   * Assembly source text being scanned.
   */
  declare quelle: string
  /**
   * Absolute zero-based position of the next character.
   */
  declare pos: number
  /**
   * Absolute source position at the start of the current line.
   */
  declare posStart: number
  /**
   * One-based line number of the current source position.
   */
  declare zeile: number
  /**
   * Character at the scanner's current source position.
   */
  declare ch: string
  /**
   * Numeric value of the most recently scanned number.
   */
  declare zahlenwert: number
  /**
   * Text of the most recently scanned identifier.
   */
  declare name: string

  /**
   * Initializes a scanner for the provided source text.
   *
   * @param quelle - Assembly source text to scan.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Scanner.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L6|Original Javascript source code}
   */
  constructor(quelle: string) {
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

  /**
   * Advances the scanner by one character, or marks the end of input.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Scanner.java#L28|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L29|Original Javascript source code}
   */
  NächstesZeichen(): void {
    if (this.pos < this.quelle.length) {
      this.ch = this.quelle.charAt(this.pos++)
    } else {
      this.ch = ''
    }
  }

  /**
   * Reads the identifier that starts at the current character.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Scanner.java#L36|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L37|Original Javascript source code}
   */
  Bezeichner(): void {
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

  /**
   * Reads a decimal integer into the scanner's current numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Scanner.java#L58|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L58|Original Javascript source code}
   */
  Zahl(): void {
    this.zahlenwert = 0
    while ('0' <= this.ch && this.ch <= '9') {
      this.zahlenwert = this.zahlenwert * 10 + Number.parseInt(this.ch)
      this.NächstesZeichen()
    }
  }

  /**
   * Reads a hexadecimal integer and reports whether a digit was present.
   *
   * @returns `true` if at least one hexadecimal digit was read; otherwise
   *   `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Scanner.java#L67|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L66|Original Javascript source code}
   */
  HexZahl(): boolean {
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

  /**
   * Skips whitespace and returns the next assembly token.
   *
   * @returns The numeric token code recognized at the current source position.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Scanner.java#L81|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L87|Original Javascript source code}
   */
  NächstesToken(): number {
    while (this.ch == ' ' || this.ch == '\t') {
      this.NächstesZeichen()
    }
    if (this.ch == '#') {
      this.NächstesZeichen()
      while (
        (this.ch as string) != '\r' &&
        (this.ch as string) != '\n' &&
        (this.ch as string) != ''
      ) {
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
      if ((this.ch as string) == '\n') {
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
      this.ch.toUpperCase() == 'Ä' ||
      this.ch.toUpperCase() == 'Ö' ||
      this.ch.toUpperCase() == 'Ü' ||
      this.ch == 'ß'
    ) {
      this.Bezeichner()
      return this.bezeichner
    }
    this.NächstesZeichen()
    return this.illegal
  }

  /**
   * Returns the most recently scanned identifier.
   *
   * @returns The identifier text from the most recent identifier token.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Scanner.java#L181|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L165|Original Javascript source code}
   */
  BezeichnerGeben(): string {
    return this.name
  }

  /**
   * Returns the numeric value of the most recently scanned number.
   *
   * @returns The numeric value of the most recent decimal or hexadecimal
   *   number.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Scanner.java#L185|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L169|Original Javascript source code}
   */
  ZahlGeben(): number {
    return this.zahlenwert
  }

  /**
   * Returns the current absolute source position.
   *
   * @returns The zero-based position of the next character in the source text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Scanner.java#L189|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L173|Original Javascript source code}
   */
  PositionGeben(): number {
    return this.pos
  }

  /**
   * Returns the current one-based source line.
   *
   * @returns The one-based line number of the scanner's current source
   *   position.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L177|Original Javascript source code}
   */
  ZeileGeben(): number {
    return this.zeile
  }

  /**
   * Returns the current source position relative to the current line.
   *
   * @returns The scanner position relative to the start of the current line.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L181|Original Javascript source code}
   */
  PositionInZeileGeben(): number {
    return this.pos - this.posStart
  }
}

/**
 * Parses assembler statements and writes their machine code to memory.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Parser.java#L6|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L186|Original Javascript source code}
 */
export class Parser {
  /**
   * Scanner that supplies tokens and source positions.
   */
  declare scanner: Scanner
  /**
   * Memory that receives assembled machine code.
   */
  declare speicher: Memory
  /**
   * Error manager that records parser diagnostics.
   */
  declare fehler: FehlerVerwaltung
  /**
   * Whether extended instructions and addressing modes are enabled.
   */
  declare erweitert: boolean
  /**
   * Program counter for the next memory word to assemble.
   */
  declare pc: number
  /**
   * Mapping from label names to their memory addresses.
   */
  declare marken: Map<string, number>
  /**
   * Pending label references keyed by the address to patch.
   */
  declare fixierungen: Map<number, string>
  /**
   * Token currently being parsed.
   */
  declare aktToken: number
  /**
   * Address operand for the instruction currently being assembled.
   */
  declare adresse: number

  /**
   * Creates an assembler parser with its scanner, memory, and error sink.
   *
   * @param sc - Scanner that provides assembly tokens and source positions.
   * @param sp - Memory to which the assembled machine code is written.
   * @param f - Error manager used to record parsing errors.
   * @param erweitert - Whether extended instruction and addressing modes are
   *   enabled.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Parser.java#L17|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L187|Original Javascript source code}
   */
  constructor(
    sc: Scanner,
    sp: Memory,
    f: FehlerVerwaltung,
    erweitert: boolean
  ) {
    this.scanner = sc
    this.speicher = sp
    this.fehler = f
    this.erweitert = erweitert
    this.pc = 0
    this.marken = new Map()
    this.fixierungen = new Map()
    this.aktToken = this.scanner.NächstesToken()
  }

  /**
   * Skips tokens through the end of the current source line.
   */
  Überspringen(): void {
    while (
      this.aktToken != this.scanner.eof &&
      this.aktToken != this.scanner.trennung
    ) {
      this.aktToken = this.scanner.NächstesToken()
    }
  }

  /**
   * Parses the complete source, resolves labels, and records parse errors.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Parser.java#L29|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L207|Original Javascript source code}
   */
  Parse(): void {
    let name = ''
    let opcode = 0
    let adrmodus = 0
    let adresse = 0
    let vz = 0
    let zeileBefehl = 0
    let posBefehl = 0
    while (this.aktToken != this.scanner.eof) {
      while (this.aktToken == this.scanner.trennung) {
        this.aktToken = this.scanner.NächstesToken()
      }
      if (this.aktToken == this.scanner.bezeichner) {
        name = this.scanner.BezeichnerGeben()
        zeileBefehl = this.scanner.ZeileGeben()
        posBefehl = this.scanner.PositionInZeileGeben()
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
            zeileBefehl = this.scanner.ZeileGeben()
            posBefehl = this.scanner.PositionInZeileGeben()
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
          const gefundenerOpcode = assemblerbefehle.OpcodeGeben(name)
          if (gefundenerOpcode === undefined) {
            throw new Error(
              `Opcode für ${name} fehlt trotz bekanntem Bezeichner`
            )
          }
          opcode = gefundenerOpcode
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
              this.speicher.setWord(this.pc, vz * this.scanner.ZahlGeben())
              this.pc += 1
              this.aktToken = this.scanner.NächstesToken()
            } else if (this.aktToken == this.scanner.bezeichner && vz == 1) {
              name = this.scanner.BezeichnerGeben()
              if (this.marken.has(name)) {
                this.speicher.setWord(this.pc, this.marken.get(name)!)
              } else {
                this.fixierungen.set(this.pc, name)
              }
              this.pc += 1
              this.aktToken = this.scanner.NächstesToken()
            } else {
              this.speicher.setWord(this.pc, 0)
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
                adresse = this.marken.get(name)!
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
            this.speicher.setWord(this.pc, adrmodus * 256 + opcode)
            this.pc += 1
            this.speicher.setWord(this.pc, adresse)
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
                    this.adresse = this.marken.get(name)!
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
                this.adresse = this.marken.get(name)!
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
                  this.adresse = this.marken.get(name)!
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
            this.speicher.setWord(this.pc, adrmodus * 256 + opcode)
            this.pc += 1
            this.speicher.setWord(this.pc, this.adresse)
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
            zeileBefehl,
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
      const name = this.fixierungen.get(pc)!
      if (this.marken.has(name)) {
        this.speicher.setWord(pc, this.marken.get(name)!)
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
        this.speicher.setWord(65534, -1)
        this.speicher.setWord(65535, -1)
      }
      for (let i = 0; i < this.pc; i++) {
        this.speicher.setWord(i, 0)
      }
    }
    this.speicher.setWord(0, this.speicher.getUnsignedWord(0))
  }
}
