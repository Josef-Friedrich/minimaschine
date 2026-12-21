/**
 * @module
 *
 * Scans and parses Minimaschine assembly source into machine instructions,
 * reporting errors with their source locations.
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/Assembler.js
 */

import {
  assemblerInstructions,
  CpuAddressingModes,
  CpuInstructions
} from './cpu-konstanten.js'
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
  declare identifier: number
  /**
   * Numeric code for a number token.
   */
  declare number: number
  /**
   * Numeric code for a colon token.
   */
  declare colon: number
  /**
   * Numeric code for a line-break token.
   */
  declare lineBreak: number
  /**
   * Numeric code for a plus token.
   */
  declare plus: number
  /**
   * Numeric code for a minus token.
   */
  declare minus: number
  /**
   * Numeric code for a dollar-sign token.
   */
  declare dollarSign: number
  /**
   * Numeric code for an opening-parenthesis token.
   */
  declare openParen: number
  /**
   * Numeric code for a closing-parenthesis token.
   */
  declare closeParen: number
  /**
   * Numeric code for an at-sign token.
   */
  declare at: number
  /**
   * Assembly source text being scanned.
   */
  declare source: string
  /**
   * Absolute zero-based position of the next character.
   */
  declare position: number
  /**
   * Absolute source position at the start of the current line.
   */
  declare lineStart: number
  /**
   * One-based line number of the current source position.
   */
  declare line: number
  /**
   * Character at the scanner's current source position.
   */
  declare currentCharacter: string
  /**
   * Numeric value of the most recently scanned number.
   */
  declare numberValue: number
  /**
   * Text of the most recently scanned identifier.
   */
  declare name: string

  /**
   * Initializes a scanner for the provided source text.
   *
   * @param source - Assembly source text to scan.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Scanner.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L6|Original Javascript source code}
   */
  constructor(source: string) {
    this.eof = 0
    this.illegal = 1
    this.identifier = 2
    this.number = 3
    this.colon = 4
    this.lineBreak = 5
    this.plus = 6
    this.minus = 7
    this.dollarSign = 8
    this.openParen = 9
    this.closeParen = 10
    this.at = 11
    this.source = source
    this.position = 0
    this.lineStart = 0
    this.line = 1
    this.currentCharacter = '\u0000'
    this.numberValue = 0
    this.name = ''
    this.advanceCharacter()
  }

  /**
   * Advances the scanner by one character, or marks the end of input.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Scanner.java#L28|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L29|Original Javascript source code}
   */
  advanceCharacter(): void {
    if (this.position < this.source.length) {
      this.currentCharacter = this.source.charAt(this.position++)
    } else {
      this.currentCharacter = ''
    }
  }

  /**
   * Reads the identifier that starts at the current character.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Scanner.java#L36|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L37|Original Javascript source code}
   */
  readIdentifier(): void {
    let start = this.position - 1
    let length = 0
    let chUp = this.currentCharacter.toUpperCase()
    while (
      ('A' <= chUp && chUp <= 'Z') ||
      ('0' <= this.currentCharacter && this.currentCharacter <= '9') ||
      chUp == 'Ä' ||
      chUp == 'Ö' ||
      chUp == 'Ü' ||
      this.currentCharacter == 'ß' ||
      this.currentCharacter == '_' ||
      this.currentCharacter == '$'
    ) {
      this.advanceCharacter()
      chUp = this.currentCharacter.toUpperCase()
      length += 1
    }
    this.name = this.source.substring(start, start + length)
  }

  /**
   * Reads a decimal integer into the scanner's current numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Scanner.java#L58|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L58|Original Javascript source code}
   */
  readNumber(): void {
    this.numberValue = 0
    while ('0' <= this.currentCharacter && this.currentCharacter <= '9') {
      this.numberValue =
        this.numberValue * 10 + Number.parseInt(this.currentCharacter)
      this.advanceCharacter()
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
  readHexNumber(): boolean {
    this.numberValue = 0
    if (
      ('0' <= this.currentCharacter && this.currentCharacter <= '9') ||
      ('A' <= this.currentCharacter && this.currentCharacter <= 'F') ||
      ('a' <= this.currentCharacter && this.currentCharacter <= 'f')
    ) {
      while (
        ('0' <= this.currentCharacter && this.currentCharacter <= '9') ||
        ('A' <= this.currentCharacter && this.currentCharacter <= 'F') ||
        ('a' <= this.currentCharacter && this.currentCharacter <= 'f')
      ) {
        this.numberValue =
          this.numberValue * 16 + Number.parseInt(this.currentCharacter, 16) //V4.0.1
        this.advanceCharacter()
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
  nextToken(): number {
    while (this.currentCharacter == ' ' || this.currentCharacter == '\t') {
      this.advanceCharacter()
    }
    if (this.currentCharacter == '#') {
      this.advanceCharacter()
      while (
        (this.currentCharacter as string) != '\r' &&
        (this.currentCharacter as string) != '\n' &&
        (this.currentCharacter as string) != ''
      ) {
        this.advanceCharacter()
      }
    }
    if (this.currentCharacter == '') {
      this.advanceCharacter()
      return this.eof
    } else if (this.currentCharacter == ':') {
      this.advanceCharacter()
      return this.colon
    } else if (this.currentCharacter == '(') {
      this.advanceCharacter()
      return this.openParen
    } else if (this.currentCharacter == ')') {
      this.advanceCharacter()
      return this.closeParen
    } else if (this.currentCharacter == '@') {
      this.advanceCharacter()
      return this.at
    } else if (this.currentCharacter == '\r') {
      this.advanceCharacter()
      if ((this.currentCharacter as string) == '\n') {
        this.advanceCharacter()
      }
      this.lineStart = this.position
      this.line = this.line + 1
      return this.lineBreak
    } else if (this.currentCharacter == '\n') {
      this.advanceCharacter()
      this.lineStart = this.position
      this.line = this.line + 1
      return this.lineBreak
    } else if (this.currentCharacter == '+') {
      this.advanceCharacter()
      return this.plus
    } else if (this.currentCharacter == '-') {
      this.advanceCharacter()
      return this.minus
    } else if (this.currentCharacter == '$') {
      this.advanceCharacter()
      return this.dollarSign
    } else if ('1' <= this.currentCharacter && this.currentCharacter <= '9') {
      this.readNumber()
      return this.number
    } else if ('0' == this.currentCharacter) {
      this.advanceCharacter()
      if (this.currentCharacter.toLowerCase() == 'x') {
        this.advanceCharacter()
        if (!this.readHexNumber()) {
          return this.illegal
        }
      } else {
        this.readNumber()
      }
      return this.number
    } else if (
      ('a' <= this.currentCharacter && this.currentCharacter <= 'z') ||
      ('A' <= this.currentCharacter && this.currentCharacter <= 'Z') ||
      this.currentCharacter == '_' ||
      this.currentCharacter == '$' ||
      this.currentCharacter.toUpperCase() == 'Ä' ||
      this.currentCharacter.toUpperCase() == 'Ö' ||
      this.currentCharacter.toUpperCase() == 'Ü' ||
      this.currentCharacter == 'ß'
    ) {
      this.readIdentifier()
      return this.identifier
    }
    this.advanceCharacter()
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
  getIdentifier(): string {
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
  getNumber(): number {
    return this.numberValue
  }

  /**
   * Returns the current absolute source position.
   *
   * @returns The zero-based position of the next character in the source text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Scanner.java#L189|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L173|Original Javascript source code}
   */
  getPosition(): number {
    return this.position
  }

  /**
   * Returns the current one-based source line.
   *
   * @returns The one-based line number of the scanner's current source
   *   position.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L177|Original Javascript source code}
   */
  getLine(): number {
    return this.line
  }

  /**
   * Returns the current source position relative to the current line.
   *
   * @returns The scanner position relative to the start of the current line.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L181|Original Javascript source code}
   */
  getPositionInLine(): number {
    return this.position - this.lineStart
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
  declare memory: Memory
  /**
   * Error manager that records parser diagnostics.
   */
  declare errors: FehlerVerwaltung
  /**
   * Whether extended instructions and addressing modes are enabled.
   */
  declare extended: boolean
  /**
   * Program counter for the next memory word to assemble.
   */
  declare programCounter: number
  /**
   * Mapping from label names to their memory addresses.
   */
  declare labels: Map<string, number>
  /**
   * Pending label references keyed by the address to patch.
   */
  declare fixups: Map<number, string>
  /**
   * Token currently being parsed.
   */
  declare currentToken: number
  /**
   * Address operand for the instruction currently being assembled.
   */
  declare address: number

  /**
   * Creates an assembler parser with its scanner, memory, and error sink.
   *
   * @param scanner - Scanner that provides assembly tokens and source
   *   positions.
   * @param memory - Memory to which the assembled machine code is written.
   * @param errors - Error manager used to record parsing errors.
   * @param extended - Whether extended instruction and addressing modes are
   *   enabled.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Parser.java#L17|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L187|Original Javascript source code}
   */
  constructor(
    scanner: Scanner,
    memory: Memory,
    errors: FehlerVerwaltung,
    extended: boolean
  ) {
    this.scanner = scanner
    this.memory = memory
    this.errors = errors
    this.extended = extended
    this.programCounter = 0
    this.labels = new Map()
    this.fixups = new Map()
    this.currentToken = this.scanner.nextToken()
  }

  /**
   * Skips tokens through the end of the current source line.
   */
  skipLine(): void {
    while (
      this.currentToken != this.scanner.eof &&
      this.currentToken != this.scanner.lineBreak
    ) {
      this.currentToken = this.scanner.nextToken()
    }
  }

  /**
   * Parses the complete source, resolves labels, and records parse errors.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Parser.java#L29|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Assembler.js#L207|Original Javascript source code}
   */
  parse(): void {
    let name = ''
    let opcode = 0
    let addressingMode = 0
    let address = 0
    let sign = 0
    let instructionLine = 0
    let instructionPosition = 0
    while (this.currentToken != this.scanner.eof) {
      while (this.currentToken == this.scanner.lineBreak) {
        this.currentToken = this.scanner.nextToken()
      }
      if (this.currentToken == this.scanner.identifier) {
        name = this.scanner.getIdentifier()
        instructionLine = this.scanner.getLine()
        instructionPosition = this.scanner.getPositionInLine()
        this.currentToken = this.scanner.nextToken()
        if (this.currentToken == this.scanner.colon) {
          if (this.labels.has(name)) {
            this.errors.FehlerEintragen(
              'Marke doppelt vereinbart',
              this.scanner.getLine(),
              this.scanner.getPositionInLine()
            )
          } else if (this.extended && (name == 'SP' || name == 'sp')) {
            this.errors.FehlerEintragen(
              'unzulässiger Name für Marke: ' + name,
              this.scanner.getLine(),
              this.scanner.getPositionInLine()
            )
          } else {
            this.labels.set(name, this.programCounter)
          }
          this.currentToken = this.scanner.nextToken()
          if (this.currentToken == this.scanner.identifier) {
            name = this.scanner.getIdentifier()
            instructionLine = this.scanner.getLine()
            instructionPosition = this.scanner.getPositionInLine()
            this.currentToken = this.scanner.nextToken()
          } else if (
            this.currentToken == this.scanner.eof ||
            this.currentToken == this.scanner.lineBreak
          ) {
            continue
          } else {
            this.errors.FehlerEintragen(
              'Bezeichner erwartet',
              this.scanner.getLine(),
              this.scanner.getPositionInLine()
            )
          }
        }
        if (assemblerInstructions.hasMnemonic(name)) {
          const foundOpcode = assemblerInstructions.getOpcode(name)
          if (foundOpcode === undefined) {
            throw new Error(
              `Opcode für ${name} fehlt trotz bekanntem Bezeichner`
            )
          }
          opcode = foundOpcode
          addressingMode = CpuAddressingModes.none
          if (opcode < 0) // Datenablagebefehl
          {
            sign = 1
            if (this.currentToken == this.scanner.minus) {
              sign = -1
              this.currentToken = this.scanner.nextToken()
            } else if (this.currentToken == this.scanner.plus) {
              this.currentToken = this.scanner.nextToken()
            }
            if (this.currentToken == this.scanner.number) {
              this.memory.setWord(
                this.programCounter,
                sign * this.scanner.getNumber()
              )
              this.programCounter += 1
              this.currentToken = this.scanner.nextToken()
            } else if (
              this.currentToken == this.scanner.identifier &&
              sign == 1
            ) {
              name = this.scanner.getIdentifier()
              if (this.labels.has(name)) {
                this.memory.setWord(this.programCounter, this.labels.get(name)!)
              } else {
                this.fixups.set(this.programCounter, name)
              }
              this.programCounter += 1
              this.currentToken = this.scanner.nextToken()
            } else {
              this.memory.setWord(this.programCounter, 0)
              this.programCounter += 1
              this.errors.FehlerEintragen(
                'Zahl erwartet',
                this.scanner.getLine(),
                this.scanner.getPositionInLine()
              )
            }
          } else if (opcode >= 300) // Immediate-Alternativen
          {
            address = 0
            addressingMode = CpuAddressingModes.immediate
            opcode -= 300
            sign = 1
            if (this.currentToken == this.scanner.identifier) {
              name = this.scanner.getIdentifier()
              if (this.labels.has(name)) {
                address = this.labels.get(name)!
              } else {
                this.fixups.set(this.programCounter + 1, name)
              }
              this.currentToken = this.scanner.nextToken()
            } else {
              if (this.currentToken == this.scanner.minus) {
                sign = -1
                this.currentToken = this.scanner.nextToken()
              } else if (this.currentToken == this.scanner.plus) {
                this.currentToken = this.scanner.nextToken()
              }
              if (this.currentToken == this.scanner.number) {
                address = sign * this.scanner.getNumber()
                this.currentToken = this.scanner.nextToken()
              } else {
                this.errors.FehlerEintragen(
                  'Zahl erwartet',
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
              }
            }
            this.memory.setWord(
              this.programCounter,
              addressingMode * 256 + opcode
            )
            this.programCounter += 1
            this.memory.setWord(this.programCounter, address)
            this.programCounter += 1
          } else {
            this.address = 0
            addressingMode = CpuAddressingModes.none
            if (this.currentToken == this.scanner.openParen) {
              this.currentToken = this.scanner.nextToken()
              addressingMode = CpuAddressingModes.indirect
              if (this.currentToken == this.scanner.identifier) {
                name = this.scanner.getIdentifier()
                if (this.extended && (name == 'SP' || name == 'sp')) {
                  addressingMode = CpuAddressingModes.offset
                  this.address = 0
                } else {
                  if (this.labels.has(name)) {
                    this.address = this.labels.get(name)!
                  } else {
                    this.fixups.set(this.programCounter + 1, name)
                  }
                }
                this.currentToken = this.scanner.nextToken()
              } else if (this.currentToken == this.scanner.number) {
                this.address = this.scanner.getNumber()
                this.currentToken = this.scanner.nextToken()
              } else {
                this.errors.FehlerEintragen(
                  'Zahl oder Bezeichner erwartet',
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
              }
              if (this.currentToken == this.scanner.closeParen) {
                this.currentToken = this.scanner.nextToken()
              } else {
                this.errors.FehlerEintragen(
                  "')' erwartet",
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
              }
            } else if (this.currentToken == this.scanner.identifier) {
              addressingMode = CpuAddressingModes.absolute
              name = this.scanner.getIdentifier()
              if (this.labels.has(name)) {
                this.address = this.labels.get(name)!
              } else {
                this.fixups.set(this.programCounter + 1, name)
              }
              this.currentToken = this.scanner.nextToken()
            } else if (this.currentToken == this.scanner.number) {
              addressingMode = CpuAddressingModes.absolute
              this.address = this.scanner.getNumber()
              this.currentToken = this.scanner.nextToken()
              if (
                this.extended &&
                this.currentToken == this.scanner.openParen
              ) {
                addressingMode = CpuAddressingModes.offset
                this.currentToken = this.scanner.nextToken()
                if (this.currentToken == this.scanner.identifier) {
                  if (!(
                    this.scanner.getIdentifier() == 'SP' ||
                    this.scanner.getIdentifier() == 'sp'
                  )) {
                    this.errors.FehlerEintragen(
                      "'SP' erwartet",
                      this.scanner.getLine(),
                      this.scanner.getPositionInLine()
                    )
                  }
                  this.currentToken = this.scanner.nextToken()
                } else if (this.currentToken == this.scanner.number) {
                  this.errors.FehlerEintragen(
                    "'SP' erwartet",
                    this.scanner.getLine(),
                    this.scanner.getPositionInLine()
                  )
                  this.currentToken = this.scanner.nextToken()
                } else {
                  this.errors.FehlerEintragen(
                    "'SP' erwartet",
                    this.scanner.getLine(),
                    this.scanner.getPositionInLine()
                  )
                }
                if (this.currentToken == this.scanner.closeParen) {
                  this.currentToken = this.scanner.nextToken()
                } else {
                  this.errors.FehlerEintragen(
                    "')' erwartet",
                    this.scanner.getLine(),
                    this.scanner.getPositionInLine()
                  )
                }
              }
            } else if (this.currentToken == this.scanner.dollarSign) {
              addressingMode = CpuAddressingModes.immediate
              this.currentToken = this.scanner.nextToken()
              sign = 1
              if (this.currentToken == this.scanner.identifier) {
                name = this.scanner.getIdentifier()
                if (this.labels.has(name)) {
                  this.address = this.labels.get(name)!
                } else {
                  this.fixups.set(this.programCounter + 1, name)
                }
                this.currentToken = this.scanner.nextToken()
              } else {
                if (this.currentToken == this.scanner.minus) {
                  sign = -1
                  this.currentToken = this.scanner.nextToken()
                } else if (this.currentToken == this.scanner.plus) {
                  this.currentToken = this.scanner.nextToken()
                }
                if (this.currentToken == this.scanner.number) {
                  this.address = sign * this.scanner.getNumber()
                  this.currentToken = this.scanner.nextToken()
                  if (
                    this.extended &&
                    this.currentToken == this.scanner.openParen
                  ) {
                    addressingMode = CpuAddressingModes.offsetImmediate
                    this.currentToken = this.scanner.nextToken()
                    if (this.currentToken == this.scanner.identifier) {
                      if (!(
                        this.scanner.getIdentifier() == 'SP' ||
                        this.scanner.getIdentifier() == 'sp'
                      )) {
                        this.errors.FehlerEintragen(
                          "'SP' erwartet",
                          this.scanner.getLine(),
                          this.scanner.getPositionInLine()
                        )
                      }
                      this.currentToken = this.scanner.nextToken()
                    } else {
                      this.errors.FehlerEintragen(
                        "'SP' erwartet",
                        this.scanner.getLine(),
                        this.scanner.getPositionInLine()
                      )
                    }
                    if (this.currentToken == this.scanner.closeParen) {
                      this.currentToken = this.scanner.nextToken()
                    } else {
                      this.errors.FehlerEintragen(
                        "')' erwartet",
                        this.scanner.getLine(),
                        this.scanner.getPositionInLine()
                      )
                    }
                  }
                } else {
                  this.errors.FehlerEintragen(
                    'Zahl erwartet',
                    this.scanner.getLine(),
                    this.scanner.getPositionInLine()
                  )
                }
              }
            } else if (this.extended && this.currentToken == this.scanner.at) {
              addressingMode = CpuAddressingModes.offsetIndirect
              this.currentToken = this.scanner.nextToken()
              if (this.currentToken == this.scanner.number) {
                this.address = this.scanner.getNumber()
                this.currentToken = this.scanner.nextToken()
              } else if (this.currentToken == this.scanner.identifier) {
                this.errors.FehlerEintragen(
                  'Zahl erwartet',
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
                this.currentToken = this.scanner.nextToken()
              }
              if (this.currentToken == this.scanner.openParen) {
                this.currentToken = this.scanner.nextToken()
                if (this.currentToken == this.scanner.identifier) {
                  if (!(
                    this.scanner.getIdentifier() == 'SP' ||
                    this.scanner.getIdentifier() == 'sp'
                  )) {
                    this.errors.FehlerEintragen(
                      "'SP' erwartet",
                      this.scanner.getLine(),
                      this.scanner.getPositionInLine()
                    )
                  }
                  this.currentToken = this.scanner.nextToken()
                } else if (this.currentToken == this.scanner.number) {
                  this.errors.FehlerEintragen(
                    "'SP' erwartet",
                    this.scanner.getLine(),
                    this.scanner.getPositionInLine()
                  )
                  this.currentToken = this.scanner.nextToken()
                } else {
                  this.errors.FehlerEintragen(
                    "'SP' erwartet",
                    this.scanner.getLine(),
                    this.scanner.getPositionInLine()
                  )
                }
                if (this.currentToken == this.scanner.closeParen) {
                  this.currentToken = this.scanner.nextToken()
                } else {
                  this.errors.FehlerEintragen(
                    "')' erwartet",
                    this.scanner.getLine(),
                    this.scanner.getPositionInLine()
                  )
                }
              } else {
                this.errors.FehlerEintragen(
                  "'(' erwartet",
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
              }
            }
            this.memory.setWord(
              this.programCounter,
              addressingMode * 256 + opcode
            )
            this.programCounter += 1
            this.memory.setWord(this.programCounter, this.address)
            this.programCounter += 1
          }
          switch (opcode) {
            case CpuInstructions.halt:
            case CpuInstructions.reset:
            case CpuInstructions.not:
            case CpuInstructions.loadc:
              if (addressingMode != CpuAddressingModes.none) {
                this.errors.FehlerEintragen(
                  'Unzulässige Adressteile',
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
              }
              break
            case CpuInstructions.add:
            case CpuInstructions.sub:
            case CpuInstructions.mul:
            case CpuInstructions.div:
            case CpuInstructions.mod:
            case CpuInstructions.cmp:
            case CpuInstructions.divu:
            case CpuInstructions.modu:
            case CpuInstructions.mulh:
            case CpuInstructions.mulhu:
            case CpuInstructions.load:
              if (addressingMode == CpuAddressingModes.none) {
                this.errors.FehlerEintragen(
                  'Fehlender Adressteil',
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
              }
              break
            case CpuInstructions.store:
              if (addressingMode == CpuAddressingModes.none) {
                this.errors.FehlerEintragen(
                  'Fehlender Adressteil',
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
              } else if (addressingMode == CpuAddressingModes.immediate) {
                this.errors.FehlerEintragen(
                  'Unzulässige Adressart',
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
              }
              break
            case CpuInstructions.jgt:
            case CpuInstructions.jge:
            case CpuInstructions.jlt:
            case CpuInstructions.jle:
            case CpuInstructions.jeq:
            case CpuInstructions.jne:
            case CpuInstructions.jmp:
            case CpuInstructions.jhi:
            case CpuInstructions.jhs:
            case CpuInstructions.jlo:
            case CpuInstructions.jls:
              if (addressingMode == CpuAddressingModes.none) {
                this.errors.FehlerEintragen(
                  'Fehlender Adressteil',
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
              } else if (
                addressingMode != CpuAddressingModes.absolute &&
                addressingMode != CpuAddressingModes.indirect &&
                (!this.extended ||
                  addressingMode != CpuAddressingModes.offsetIndirect)
              ) {
                this.errors.FehlerEintragen(
                  'Unzulässige Adressart',
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
              }
              break
            case CpuInstructions.push:
            case CpuInstructions.pop:
            case CpuInstructions.rts:
              if (addressingMode != CpuAddressingModes.none) {
                this.errors.FehlerEintragen(
                  'Unzulässige Adressteile',
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
              }
              if (!this.extended) {
                this.errors.FehlerEintragen(
                  'Erweiterte Befehle nicht zulässig',
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
              }
              break
            case CpuInstructions.rsv:
            case CpuInstructions.rel:
              if (addressingMode != CpuAddressingModes.immediate) {
                this.errors.FehlerEintragen(
                  'Unzulässige Adressteile',
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
              }
              break
            case CpuInstructions.jsr:
              if (addressingMode == CpuAddressingModes.none) {
                this.errors.FehlerEintragen(
                  'Fehlender Adressteil',
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
              } else if (addressingMode == CpuAddressingModes.immediate) {
                this.errors.FehlerEintragen(
                  'Unzulässige Adressart',
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
              }
              if (!this.extended) {
                this.errors.FehlerEintragen(
                  'Erweiterte Befehle nicht zulässig',
                  this.scanner.getLine(),
                  this.scanner.getPositionInLine()
                )
              }
              break
          }
          if (
            this.currentToken != this.scanner.eof &&
            this.currentToken != this.scanner.lineBreak
          ) {
            this.errors.FehlerEintragen(
              'Überflüssige Adressteile',
              this.scanner.getLine(),
              this.scanner.getPositionInLine()
            )
          }
        } else {
          this.errors.FehlerEintragen(
            'Kein gültiger Befehl: ' + name,
            instructionLine,
            instructionPosition
          )
          this.skipLine()
        }
      } else if (this.currentToken != this.scanner.eof) {
        this.errors.FehlerEintragen(
          'Bezeichner erwartet',
          this.scanner.getLine(),
          this.scanner.getPositionInLine()
        )
        this.skipLine()
      }
    }
    if (this.programCounter > 65536) {
      this.errors.FehlerEintragen(
        'Programm zu lang',
        this.scanner.getLine(),
        this.scanner.getPositionInLine()
      )
    }

    for (const programCounter of this.fixups.keys()) {
      const name = this.fixups.get(programCounter)!
      if (this.labels.has(name)) {
        this.memory.setWord(programCounter, this.labels.get(name)!)
      } else {
        this.errors.FehlerEintragen(
          'Marke nicht definiert: ' + name,
          this.scanner.getLine(),
          this.scanner.getPositionInLine()
        )
      }
    }
    if (this.errors.FehlerAufgetreten()) {
      if (this.programCounter > 65536) {
        this.programCounter = 65534
        this.memory.setWord(65534, -1)
        this.memory.setWord(65535, -1)
      }
      for (let i = 0; i < this.programCounter; i++) {
        this.memory.setWord(i, 0)
      }
    }
    this.memory.setWord(0, this.memory.getUnsignedWord(0))
  }
}
