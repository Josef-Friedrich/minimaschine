import type { FehlerVerwaltung } from './fehler-verwaltung.js'

/**
 * Builds the generated assembler text line by line.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AssemblerText.java#L3|Original Java source code}
 */
class AssemblerText {
  private ausgabe = ''

  /**
   * Adds a label, instruction, and optional address to the assembler output.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AssemblerText.java|Original Java source code}
   */
  BefehlEintragen(
    marke: string | null,
    befehl: string | null,
    adresse: string | null
  ): void {
    let eingerückt = false
    let text: string
    if (marke !== null) {
      if (marke.startsWith('#')) {
        text = marke
        eingerückt = true
      } else {
        text = `${marke}:`
      }
    } else {
      text = ''
    }

    if (!eingerückt) {
      text += '\t'
    }
    if (befehl !== null) {
      text += befehl
      if (adresse !== null) {
        text += `\t${adresse}`
      }
    }
    this.ausgabe += `${text}\n`
  }

  /**
   * Returns the complete generated assembler text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AssemblerText.java|Original Java source code}
   */
  AssemblerGeben(): string {
    return this.ausgabe
  }
}

/**
 * Represents an expression attribute that can load or operate on a value.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Attribut.java#L3|Original Java source code}
 */
abstract class Attribut {
  abstract Laden(ausgabe: AssemblerText): void
  abstract Operation(ausgabe: AssemblerText, befehl: string): void
}

/**
 * Represents a value that is already in the machine accumulator.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributGeladen.java#L3|Original Java source code}
 */
class AttributGeladen extends Attribut {
  Laden(_ausgabe: AssemblerText): void {}

  Operation(ausgabe: AssemblerText, befehl: string): void {
    ausgabe.BefehlEintragen(null, `${befehl}ill`, null)
  }
}

/**
 * Represents an integer constant expression attribute.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributKonstant.java#L3|Original Java source code}
 */
class AttributKonstant extends Attribut {
  constructor(private wert: number) {
    super()
  }

  Laden(ausgabe: AssemblerText): void {
    ausgabe.BefehlEintragen(null, 'LOADI', `${this.wert}`)
  }

  Operation(ausgabe: AssemblerText, befehl: string): void {
    ausgabe.BefehlEintragen(null, `${befehl}I`, `${this.wert}`)
  }
}

/**
 * Represents an expression attribute backed by a named variable.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AttributVariable.java#L3|Original Java source code}
 */
class AttributVariable extends Attribut {
  constructor(private name: string) {
    super()
  }

  Laden(ausgabe: AssemblerText): void {
    ausgabe.BefehlEintragen(null, 'LOAD', this.name)
  }

  Operation(ausgabe: AssemblerText, befehl: string): void {
    ausgabe.BefehlEintragen(null, befehl, this.name)
  }
}

/**
 * Base representation of a named identifier.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Bezeichner.java#L3|Original Java source code}
 */
class Bezeichner {
  constructor(private name: string) {}

  NamenGeben(): string {
    return this.name
  }
}

/**
 * Describes a variable, optionally as an array with a fixed length.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Variable.java#L3|Original Java source code}
 */
class Variable extends Bezeichner {
  private länge: number

  constructor(name: string)
  constructor(name: string, länge: number)
  constructor(name: string, länge = -1) {
    super(name)
    this.länge = länge
  }

  IstFeld(): boolean {
    return this.länge > -1
  }

  FeldlängeGeben(): number {
    return this.länge
  }
}

/**
 * Represents a variable with global storage.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/GlobaleVariable.java#L3|Original Java source code}
 */
class GlobaleVariable extends Variable {
  constructor(name: string)
  constructor(name: string, länge: number)
  constructor(name: string, länge?: number) {
    if (länge === undefined) {
      super(name)
    } else {
      super(name, länge)
    }
  }
}

/**
 * Represents a variable stored relative to a procedure stack frame.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/LokaleVariable.java#L3|Original Java source code}
 */
class LokaleVariable extends Variable {
  protected offset: number

  constructor(name: string, offset: number)
  constructor(name: string, länge: number, offset: number)
  constructor(name: string, zweiterWert: number, offset?: number) {
    if (offset === undefined) {
      super(name)
      this.offset = zweiterWert
    } else {
      super(name, zweiterWert)
      this.offset = offset
    }
  }

  OffsetGeben(): number {
    return this.offset
  }
}

/**
 * Represents a procedure or function parameter.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parameter.java#L3|Original Java source code}
 */
class Parameter extends LokaleVariable {
  private istVarParamter: boolean

  constructor(name: string, istVarParamter: boolean)
  constructor(name: string, länge: number, istVarParamter: boolean)
  constructor(
    name: string,
    längeOderVarParameter: number | boolean,
    istVarParamter?: boolean
  ) {
    if (typeof längeOderVarParameter === 'boolean') {
      super(name, 0)
      this.istVarParamter = längeOderVarParameter
    } else {
      super(name, längeOderVarParameter, 0)
      this.istVarParamter = istVarParamter ?? false
    }
  }

  IstVarParam(): boolean {
    return this.istVarParamter
  }

  OffsetSetzen(offset: number): void {
    this.offset = offset
  }
}

/**
 * Represents a procedure or function and its formal parameters.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Prozedur.java#L5|Original Java source code}
 */
class Prozedur extends Bezeichner {
  private parameter: Parameter[] = []
  private parameterLänge = 0

  constructor(
    name: string,
    private istFunktion: boolean
  ) {
    super(name)
  }

  IstFunktion(): boolean {
    return this.istFunktion
  }

  ParameterAnfügen(parameter: Parameter): void {
    this.parameter.push(parameter)
    this.parameterLänge +=
      !parameter.IstVarParam() && parameter.IstFeld()
        ? parameter.FeldlängeGeben()
        : 1
  }

  ParameterGeben(): Parameter[] {
    return this.parameter
  }

  ParameterLängeGeben(): number {
    return this.parameterLänge
  }
}

/**
 * Tracks the procedure stack offset during assembly.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/StackVerwaltung.java#L3|Original Java source code}
 */
class StackVerwaltung {
  private offset = 0

  Dekrementieren(): void
  Dekrementieren(anzahl: number): void
  Dekrementieren(anzahl = 1): void {
    this.offset -= anzahl
  }

  Inkrementieren(): void
  Inkrementieren(anzahl: number): void
  Inkrementieren(anzahl = 1): void {
    this.offset += anzahl
  }

  OffsetGeben(): number {
    return this.offset
  }

  OffsetFürNeueVariableGeben(anzahl: number): number {
    this.offset -= anzahl
    return this.offset
  }
}

/**
 * Base representation of a value storage location used during expression
 * parsing.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Ablage.java#L3|Original Java source code}
 */
abstract class Ablage {
  protected constructor(
    protected stack: StackVerwaltung | null,
    protected feldlänge: number
  ) {}

  IstFeld(): boolean {
    return this.feldlänge >= 0
  }

  FeldlängeGeben(): number {
    return this.feldlänge
  }

  abstract Laden(ausgabe: AssemblerText): void
  abstract Operation(ausgabe: AssemblerText, befehl: string): void
  abstract AdresseLaden(ausgabe: AssemblerText, addieren: boolean): void

  AblageFreigeben(_ausgabe: AssemblerText): void {}

  static HilfsplatzAnlagen(
    ausgabe: AssemblerText,
    stack: StackVerwaltung,
    indirekt: boolean
  ): Ablage {
    ausgabe.BefehlEintragen(null, 'PUSH', null)
    return new AblageStackHilf(stack, indirekt, -1)
  }

  static AblageFürVariableGeben(
    variable: Variable,
    stack: StackVerwaltung
  ): Ablage {
    if (variable instanceof Parameter) {
      return new AblageStack(
        stack,
        variable.OffsetGeben(),
        variable.IstVarParam(),
        variable.FeldlängeGeben()
      )
    }
    if (variable instanceof LokaleVariable) {
      return new AblageStack(
        stack,
        variable.OffsetGeben(),
        false,
        variable.FeldlängeGeben()
      )
    }
    return new AblageGlobal(variable.NamenGeben(), variable.FeldlängeGeben())
  }
}

/**
 * Represents a value currently held in the machine accumulator.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGeladen.java#L3|Original Java source code}
 */
class AblageGeladen extends Ablage {
  constructor() {
    super(null, -1)
  }

  Laden(_ausgabe: AssemblerText): void {}

  Operation(ausgabe: AssemblerText, befehl: string): void {
    ausgabe.BefehlEintragen(null, `${befehl}ill`, null)
  }

  AdresseLaden(ausgabe: AssemblerText, _addieren: boolean): void {
    ausgabe.BefehlEintragen(null, 'ill', null)
  }
}

/**
 * Represents a value stored in global memory.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageGlobal.java#L3|Original Java source code}
 */
class AblageGlobal extends Ablage {
  constructor(
    private name: string,
    feldlänge: number
  ) {
    super(null, feldlänge)
  }

  Laden(ausgabe: AssemblerText): void {
    ausgabe.BefehlEintragen(null, 'LOAD', this.name)
  }

  Operation(ausgabe: AssemblerText, befehl: string): void {
    ausgabe.BefehlEintragen(null, befehl, this.name)
  }

  AdresseLaden(ausgabe: AssemblerText, addieren: boolean): void {
    ausgabe.BefehlEintragen(null, addieren ? 'ADD' : 'LOAD', `$${this.name}`)
  }
}

/**
 * Represents an integer constant storage location.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageKonstante.java#L3|Original Java source code}
 */
class AblageKonstante extends Ablage {
  constructor(private wert: number) {
    super(null, -1)
  }

  Laden(ausgabe: AssemblerText): void {
    ausgabe.BefehlEintragen(null, 'LOADI', `${this.wert}`)
  }

  Operation(ausgabe: AssemblerText, befehl: string): void {
    ausgabe.BefehlEintragen(null, `${befehl}I`, `${this.wert}`)
  }

  AdresseLaden(ausgabe: AssemblerText, _addieren: boolean): void {
    ausgabe.BefehlEintragen(null, 'ILL', '')
  }
}

/**
 * Represents a value stored relative to the stack pointer.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStack.java#L3|Original Java source code}
 */
class AblageStack extends Ablage {
  constructor(
    stack: StackVerwaltung,
    protected offset: number,
    private indirekt: boolean,
    feldlänge: number
  ) {
    super(stack, feldlänge)
  }

  private AdressteilGeben(): string {
    const stack = this.stack
    if (stack === null) {
      throw new Error('Stack-Verwaltung fehlt')
    }
    return `${this.indirekt ? '@' : ''}${this.offset - stack.OffsetGeben()}(SP)`
  }

  Laden(ausgabe: AssemblerText): void {
    ausgabe.BefehlEintragen(null, 'LOAD', this.AdressteilGeben())
  }

  Operation(ausgabe: AssemblerText, befehl: string): void {
    ausgabe.BefehlEintragen(null, befehl, this.AdressteilGeben())
  }

  AdresseLaden(ausgabe: AssemblerText, addieren: boolean): void {
    const stack = this.stack
    if (stack === null) {
      throw new Error('Stack-Verwaltung fehlt')
    }
    ausgabe.BefehlEintragen(
      null,
      addieren ? 'ADD' : 'LOAD',
      `${this.indirekt ? '' : '$'}${this.offset - stack.OffsetGeben()}(SP)`
    )
  }
}

/**
 * Represents temporary stack storage allocated for expression evaluation.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/AblageStackHilf.java#L3|Original Java source code}
 */
class AblageStackHilf extends AblageStack {
  constructor(stack: StackVerwaltung, indirekt: boolean, feldlänge: number) {
    super(stack, stack.OffsetFürNeueVariableGeben(1), indirekt, feldlänge)
  }

  AblageFreigeben(ausgabe: AssemblerText): void {
    ausgabe.BefehlEintragen(null, 'REL', '$1')
    const stack = this.stack
    if (stack === null) {
      throw new Error('Stack-Verwaltung fehlt')
    }
    stack.Inkrementieren()
  }
}

/**
 * Holds reserved keyword names and their scanner token values.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/TextToken.java#L5|Original Java source code}
 */
class TextToken {
  private static dasObjekt = new TextToken()
  private tokentabelle = new Map<string, number>([
    ['PROGRAM', 10],
    ['BEGIN', 11],
    ['END', 12],
    ['VAR', 13],
    ['IF', 14],
    ['THEN', 15],
    ['ELSE', 16],
    ['WHILE', 17],
    ['DO', 18],
    ['REPEAT', 19],
    ['UNTIL', 20],
    ['FOR', 21],
    ['TO', 22],
    ['BY', 23],
    ['PROCEDURE', 102],
    ['FUNCTION', 103],
    ['RETURN', 104]
  ])

  private constructor() {}

  static TokenlisteGeben(): TextToken {
    return TextToken.dasObjekt
  }

  BezeichnerTesten(name: string, erweitert: boolean): boolean {
    const wert = this.tokentabelle.get(name)
    return wert !== undefined && (erweitert || wert < 102)
  }

  TokenwertGeben(name: string): number {
    const wert = this.tokentabelle.get(name)
    if (wert === undefined) {
      throw new Error(`Unbekanntes Schlüsselwort: ${name}`)
    }
    return wert
  }
}

/**
 * Lexically scans Minimaschine source text into tokens.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java#L3|Original Java source code}
 */
class Scanner {
  static readonly eof = 0
  static readonly illegal = 1
  static readonly bezeichner = 2
  static readonly zahl = 3
  static readonly program_token = 10
  static readonly begin_token = 11
  static readonly end_token = 12
  static readonly var_token = 13
  static readonly if_token = 14
  static readonly then_token = 15
  static readonly else_token = 16
  static readonly while_token = 17
  static readonly do_token = 18
  static readonly repeat_token = 19
  static readonly until_token = 20
  static readonly for_token = 21
  static readonly to_token = 22
  static readonly by_token = 23
  static readonly strichpunkt = 30
  static readonly punkt = 31
  static readonly komma = 32
  static readonly zuweisung = 33
  static readonly plus = 34
  static readonly minus = 35
  static readonly mal = 36
  static readonly geteilt = 37
  static readonly rest = 38
  static readonly gleich = 39
  static readonly ungleich = 40
  static readonly kleiner = 41
  static readonly kleinergleich = 42
  static readonly größer = 43
  static readonly größergleich = 44
  static readonly klammerauf = 45
  static readonly klammerzu = 46
  static readonly eckigeauf = 100
  static readonly eckigezu = 101
  static readonly proc_token = 102
  static readonly func_token = 103
  static readonly return_token = 104

  private pos = 0
  private zeile = 1
  private ch = '\0'
  private zahlenwert = 0
  private name = ''

  constructor(
    private quelle: string,
    private erweitert: boolean,
    private ausgabe: AssemblerText
  ) {
    this.NächstesZeichen()
  }

  private NächstesZeichen(): void {
    if (this.pos < this.quelle.length) {
      this.ch = this.quelle[this.pos++]
      if (this.ch === '\n') {
        this.zeile++
        this.ausgabe.BefehlEintragen(`#Zeile ${this.zeile}`, null, null)
      }
    } else {
      this.ch = '\0'
    }
  }

  private Bezeichner(): number {
    const start = this.pos - 1
    let länge = 0
    while (
      ('a' <= this.ch && this.ch <= 'z') ||
      ('A' <= this.ch && this.ch <= 'Z') ||
      ('0' <= this.ch && this.ch <= '9') ||
      this.ch === '_' ||
      this.ch === '$'
    ) {
      länge++
      this.NächstesZeichen()
    }
    this.name = this.quelle.substring(start, start + länge)
    const token = TextToken.TokenlisteGeben()
    return token.BezeichnerTesten(this.name, this.erweitert)
      ? token.TokenwertGeben(this.name)
      : Scanner.bezeichner
  }

  private Kommentar(): void {
    while (this.ch !== '\0') {
      this.NächstesZeichen()
      if ((this.ch as string) === '*') {
        this.NächstesZeichen()
        if ((this.ch as string) === ')') {
          this.NächstesZeichen()
          return
        }
      }
    }
  }

  private Zahl(): void {
    this.zahlenwert = 0
    while ('0' <= this.ch && this.ch <= '9') {
      this.zahlenwert = this.zahlenwert * 10 + Number.parseInt(this.ch, 10)
      this.NächstesZeichen()
    }
  }

  /**
   * Scans and returns the next source token.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java|Original Java source code}
   */
  NächstesToken(): number {
    while (
      this.ch === ' ' ||
      this.ch === '\t' ||
      this.ch === '\r' ||
      this.ch === '\n'
    ) {
      this.NächstesZeichen()
    }
    if (this.ch === '\0') {
      this.NächstesZeichen()
      return Scanner.eof
    }
    if (this.ch === ';') {
      this.NächstesZeichen()
      return Scanner.strichpunkt
    }
    if (this.ch === '.') {
      this.NächstesZeichen()
      return Scanner.punkt
    }
    if (this.ch === ',') {
      this.NächstesZeichen()
      return Scanner.komma
    }
    if (this.ch === ':') {
      this.NächstesZeichen()
      if ((this.ch as string) === '=') {
        this.NächstesZeichen()
        return Scanner.zuweisung
      }
      return Scanner.illegal
    }
    if (this.ch === '+') {
      this.NächstesZeichen()
      return Scanner.plus
    }
    if (this.ch === '-') {
      this.NächstesZeichen()
      return Scanner.minus
    }
    if (this.ch === '*') {
      this.NächstesZeichen()
      return Scanner.mal
    }
    if (this.ch === '/') {
      this.NächstesZeichen()
      return Scanner.geteilt
    }
    if (this.ch === '%') {
      this.NächstesZeichen()
      return Scanner.rest
    }
    if ((this.ch as string) === '=') {
      this.NächstesZeichen()
      return Scanner.gleich
    }
    if (this.ch === '<') {
      this.NächstesZeichen()
      if ((this.ch as string) === '=') {
        this.NächstesZeichen()
        return Scanner.kleinergleich
      }
      if ((this.ch as string) === '>') {
        this.NächstesZeichen()
        return Scanner.ungleich
      }
      return Scanner.kleiner
    }
    if (this.ch === '>') {
      this.NächstesZeichen()
      if ((this.ch as string) === '=') {
        this.NächstesZeichen()
        return Scanner.größergleich
      }
      return Scanner.größer
    }
    if (this.ch === '(') {
      this.NächstesZeichen()
      if ((this.ch as string) === '*') {
        this.Kommentar()
        return this.NächstesToken()
      }
      return Scanner.klammerauf
    }
    if (this.ch === ')') {
      this.NächstesZeichen()
      return Scanner.klammerzu
    }
    if (this.ch === '[') {
      this.NächstesZeichen()
      return this.erweitert ? Scanner.eckigeauf : Scanner.illegal
    }
    if (this.ch === ']') {
      this.NächstesZeichen()
      return this.erweitert ? Scanner.eckigezu : Scanner.illegal
    }
    if ('0' <= this.ch && this.ch <= '9') {
      this.Zahl()
      return Scanner.zahl
    }
    if (
      ('a' <= this.ch && this.ch <= 'z') ||
      ('A' <= this.ch && this.ch <= 'Z') ||
      this.ch === '_' ||
      this.ch === '$'
    ) {
      return this.Bezeichner()
    }
    return Scanner.illegal
  }

  /**
   * Returns the identifier or keyword text of the current token.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java|Original Java source code}
   */
  BezeichnerGeben(): string {
    return this.name
  }

  /**
   * Returns the numeric value of the current number token.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java|Original Java source code}
   */
  ZahlGeben(): number {
    return this.zahlenwert
  }

  /**
   * Returns the current source position.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java|Original Java source code}
   */
  PositionGeben(): number {
    return this.pos
  }

  /**
   * Returns the current source line number.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Scanner.java|Original Java source code}
   */
  ZeileGeben(): number {
    return this.zeile
  }
}

/**
 * Common infrastructure for parsing the simple and extended Mini language.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/Parser.java#L5|Original Java source code}
 */
abstract class Parser {
  protected scanner: Scanner
  protected aktToken: number
  protected programmname = ''
  protected ausgabe = new AssemblerText()

  constructor(
    quelle: string,
    protected fehler: FehlerVerwaltung,
    erweitert: boolean
  ) {
    this.scanner = new Scanner(quelle, erweitert, this.ausgabe)
    this.aktToken = this.scanner.NächstesToken()
  }

  abstract Parse(): string

  protected FehlerEintragen(meldung: string): void {
    this.fehler.FehlerEintragen(
      meldung,
      this.scanner.ZeileGeben(),
      this.scanner.PositionGeben()
    )
  }

  protected BlockendeTesten(): boolean {
    return (
      this.aktToken === Scanner.end_token ||
      this.aktToken === Scanner.else_token ||
      this.aktToken === Scanner.until_token
    )
  }

  protected SkipBisStrichpunkt(): void {
    while (
      this.aktToken !== Scanner.strichpunkt &&
      this.aktToken !== Scanner.eof
    ) {
      this.aktToken = this.scanner.NächstesToken()
    }
  }
}

/**
 * Parses the basic Mini language and generates assembler code.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java#L6|Original Java source code}
 */
export class ParserEinfach extends Parser {
  private variable = new Set<string>()
  private akthilfsplatz = 0
  private maxhilfsplatz = 0
  private markenNummer = 0

  constructor(quelle: string, fehler: FehlerVerwaltung) {
    super(quelle, fehler, false)
  }

  /**
   * Parses the complete source and returns generated assembler text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserEinfach.java|Original Java source code}
   */
  Parse(): string {
    this.Program()
    this.VariableAusgeben()
    return this.ausgabe.AssemblerGeben()
  }

  private Program(): void {
    if (this.aktToken === Scanner.program_token) {
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken === Scanner.bezeichner) {
        this.programmname = this.scanner.BezeichnerGeben()
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen('Bezeichner erwartet')
      }

      if (this.aktToken === Scanner.strichpunkt) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen("';' erwartet")
      }

      if (this.aktToken === Scanner.var_token) {
        this.Variablenvereinbarung()
      }

      if (this.aktToken === Scanner.begin_token) {
        this.aktToken = this.scanner.NächstesToken()
        this.Block()
        if (this.aktToken === Scanner.end_token) {
          this.aktToken = this.scanner.NächstesToken()
          if (this.aktToken === Scanner.bezeichner) {
            if (this.programmname !== this.scanner.BezeichnerGeben()) {
              this.FehlerEintragen('Programmname erwartet')
            }
            this.aktToken = this.scanner.NächstesToken()
            if (this.aktToken === Scanner.punkt) {
              this.aktToken = this.scanner.NächstesToken()
              if (this.aktToken !== Scanner.eof) {
                this.FehlerEintragen('Unzulässige Zeichen am Programmende')
              }
            } else {
              this.FehlerEintragen("'.' erwartet")
            }
          } else {
            this.FehlerEintragen('Bezeichner erwartet')
          }
        } else {
          this.FehlerEintragen("'END' erwartet")
        }
      } else {
        this.FehlerEintragen("'BEGIN' erwartet")
      }
    } else {
      this.FehlerEintragen("'PROGRAM' erwartet")
    }
    this.ausgabe.BefehlEintragen(null, 'HOLD', null)
  }

  private Variablenvereinbarung(): void {
    this.aktToken = this.scanner.NächstesToken()
    if (this.aktToken !== Scanner.bezeichner) {
      this.FehlerEintragen('Bezeichner erwartet')
      this.SkipBisStrichpunkt()
      this.aktToken = this.scanner.NächstesToken()
      return
    }

    do {
      const name = this.scanner.BezeichnerGeben()
      if (this.variable.has(name)) {
        this.FehlerEintragen('Bezeichner schon vereinbart')
      } else {
        this.variable.add(name)
      }
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken === Scanner.komma) {
        this.aktToken = this.scanner.NächstesToken()
      }
    } while (this.aktToken === Scanner.bezeichner)

    if (this.aktToken === Scanner.strichpunkt) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("';' erwartet")
      this.SkipBisStrichpunkt()
      this.aktToken = this.scanner.NächstesToken()
    }
  }

  private Block(): void {
    while (!this.BlockendeTesten() && this.aktToken !== Scanner.eof) {
      if (this.aktToken === Scanner.bezeichner) {
        this.Zuweisung()
      } else if (this.aktToken === Scanner.if_token) {
        this.BedingteAnweisung()
      } else if (this.aktToken === Scanner.while_token) {
        this.WiederholungEingang()
      } else if (this.aktToken === Scanner.for_token) {
        this.WiederholungZaehl()
      } else if (this.aktToken === Scanner.repeat_token) {
        this.WiederholungEnde()
      }

      if (this.aktToken === Scanner.strichpunkt) {
        this.aktToken = this.scanner.NächstesToken()
      } else if (!this.BlockendeTesten()) {
        this.FehlerEintragen("';' erwartet")
        if (
          this.aktToken !== Scanner.bezeichner &&
          this.aktToken !== Scanner.if_token &&
          this.aktToken !== Scanner.while_token &&
          this.aktToken !== Scanner.for_token &&
          this.aktToken !== Scanner.repeat_token
        ) {
          this.aktToken = this.scanner.NächstesToken()
        }
      }
    }
  }

  private Zuweisung(): void {
    const name = this.scanner.BezeichnerGeben()
    this.aktToken = this.scanner.NächstesToken()
    if (this.aktToken === Scanner.zuweisung) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("':=' erwartet")
      if (
        this.aktToken === Scanner.gleich ||
        this.aktToken !== Scanner.illegal
      ) {
        this.aktToken = this.scanner.NächstesToken()
      }
    }

    const attribut = this.AusdruckStrich()
    attribut.Laden(this.ausgabe)
    this.ausgabe.BefehlEintragen(null, 'STORE', name)
  }

  private AusdruckStrich(): Attribut {
    let negativ = false
    if (this.aktToken === Scanner.plus) {
      this.aktToken = this.scanner.NächstesToken()
    } else if (this.aktToken === Scanner.minus) {
      this.aktToken = this.scanner.NächstesToken()
      negativ = true
    }

    let attribut = this.AusdruckPunkt()
    if (negativ) {
      let freigeben = 0
      if (attribut instanceof AttributGeladen) {
        this.akthilfsplatz++
        this.maxhilfsplatz = Math.max(this.akthilfsplatz, this.maxhilfsplatz)
        this.ausgabe.BefehlEintragen(null, 'STORE', `hi$${this.akthilfsplatz}`)
        attribut = new AttributVariable(`hi$${this.akthilfsplatz}`)
        freigeben = 1
      }
      this.ausgabe.BefehlEintragen(null, 'LOADI', '0')
      attribut.Operation(this.ausgabe, 'SUB')
      attribut = new AttributGeladen()
      this.akthilfsplatz -= freigeben
    }

    while (this.aktToken === Scanner.plus || this.aktToken === Scanner.minus) {
      const befehl = this.aktToken === Scanner.plus ? 'ADD' : 'SUB'
      let freigeben = 0
      if (attribut instanceof AttributGeladen) {
        this.akthilfsplatz++
        this.maxhilfsplatz = Math.max(this.akthilfsplatz, this.maxhilfsplatz)
        this.ausgabe.BefehlEintragen(null, 'STORE', `hi$${this.akthilfsplatz}`)
        attribut = new AttributVariable(`hi$${this.akthilfsplatz}`)
        freigeben = 1
      }

      this.aktToken = this.scanner.NächstesToken()
      let rechts = this.AusdruckPunkt()
      if (rechts instanceof AttributGeladen) {
        this.akthilfsplatz++
        this.maxhilfsplatz = Math.max(this.akthilfsplatz, this.maxhilfsplatz)
        this.ausgabe.BefehlEintragen(null, 'STORE', `hi$${this.akthilfsplatz}`)
        rechts = new AttributVariable(`hi$${this.akthilfsplatz}`)
        freigeben++
      }
      attribut.Laden(this.ausgabe)
      rechts.Operation(this.ausgabe, befehl)
      attribut = new AttributGeladen()
      this.akthilfsplatz -= freigeben
    }
    return attribut
  }

  private AusdruckPunkt(): Attribut {
    let attribut = this.Faktor()
    while (
      this.aktToken === Scanner.mal ||
      this.aktToken === Scanner.geteilt ||
      this.aktToken === Scanner.rest
    ) {
      const befehl =
        this.aktToken === Scanner.mal
          ? 'MUL'
          : this.aktToken === Scanner.geteilt
            ? 'DIV'
            : 'MOD'
      let freigeben = 0
      if (attribut instanceof AttributGeladen) {
        this.akthilfsplatz++
        this.maxhilfsplatz = Math.max(this.akthilfsplatz, this.maxhilfsplatz)
        this.ausgabe.BefehlEintragen(null, 'STORE', `hi$${this.akthilfsplatz}`)
        attribut = new AttributVariable(`hi$${this.akthilfsplatz}`)
        freigeben = 1
      }

      this.aktToken = this.scanner.NächstesToken()
      let rechts = this.Faktor()
      if (rechts instanceof AttributGeladen) {
        this.akthilfsplatz++
        this.maxhilfsplatz = Math.max(this.akthilfsplatz, this.maxhilfsplatz)
        this.ausgabe.BefehlEintragen(null, 'STORE', `hi$${this.akthilfsplatz}`)
        rechts = new AttributVariable(`hi$${this.akthilfsplatz}`)
        freigeben++
      }

      attribut.Laden(this.ausgabe)
      rechts.Operation(this.ausgabe, befehl)
      attribut = new AttributGeladen()
      this.akthilfsplatz -= freigeben
    }
    return attribut
  }

  private Faktor(): Attribut {
    if (this.aktToken === Scanner.bezeichner) {
      const attribut = new AttributVariable(this.scanner.BezeichnerGeben())
      this.aktToken = this.scanner.NächstesToken()
      return attribut
    }
    if (this.aktToken === Scanner.zahl) {
      const attribut = new AttributKonstant(this.scanner.ZahlGeben())
      this.aktToken = this.scanner.NächstesToken()
      return attribut
    }
    if (this.aktToken === Scanner.klammerauf) {
      this.aktToken = this.scanner.NächstesToken()
      const attribut = this.AusdruckStrich()
      if (this.aktToken === Scanner.klammerzu) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen("')' erwartet")
        if (!this.BlockendeTesten() && this.aktToken !== Scanner.strichpunkt) {
          this.aktToken = this.scanner.NächstesToken()
        }
      }
      return attribut
    }

    this.FehlerEintragen("Bezeichner, Zahl oder '(' erwartet")
    const attribut = new AttributKonstant(0)
    if (!this.BlockendeTesten()) {
      this.aktToken = this.scanner.NächstesToken()
    }
    return attribut
  }

  private Bedingung(marke: number): void {
    let attribut = this.AusdruckStrich()
    let sprung = ''
    if (this.aktToken === Scanner.gleich) {
      sprung = 'JMPNZ'
    } else if (this.aktToken === Scanner.ungleich) {
      sprung = 'JMPZ'
    } else if (this.aktToken === Scanner.kleiner) {
      sprung = 'JMPNN'
    } else if (this.aktToken === Scanner.kleinergleich) {
      sprung = 'JMPP'
    } else if (this.aktToken === Scanner.größer) {
      sprung = 'JMPNP'
    } else if (this.aktToken === Scanner.größergleich) {
      sprung = 'JMPN'
    } else {
      this.FehlerEintragen("'=', '<>', '>', '>=', '<' oder '<=' erwartet")
    }

    let freigeben = 0
    if (attribut instanceof AttributGeladen) {
      this.akthilfsplatz++
      this.maxhilfsplatz = Math.max(this.akthilfsplatz, this.maxhilfsplatz)
      this.ausgabe.BefehlEintragen(null, 'STORE', `hi$${this.akthilfsplatz}`)
      attribut = new AttributVariable(`hi$${this.akthilfsplatz}`)
      freigeben = 1
    }
    this.aktToken = this.scanner.NächstesToken()
    let rechts = this.AusdruckStrich()
    if (rechts instanceof AttributGeladen) {
      this.akthilfsplatz++
      this.maxhilfsplatz = Math.max(this.akthilfsplatz, this.maxhilfsplatz)
      this.ausgabe.BefehlEintragen(null, 'STORE', `hi$${this.akthilfsplatz}`)
      rechts = new AttributVariable(`hi$${this.akthilfsplatz}`)
      freigeben++
    }
    attribut.Laden(this.ausgabe)
    rechts.Operation(this.ausgabe, 'CMP')
    this.akthilfsplatz -= freigeben
    this.ausgabe.BefehlEintragen(null, sprung, `M$${marke}`)
  }

  private BedingteAnweisung(): void {
    const marke1 = ++this.markenNummer
    const marke2 = ++this.markenNummer
    this.aktToken = this.scanner.NächstesToken()
    this.Bedingung(marke1)
    if (this.aktToken === Scanner.then_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'THEN' erwartet")
    }
    this.Block()
    if (this.aktToken === Scanner.else_token) {
      this.aktToken = this.scanner.NächstesToken()
      this.ausgabe.BefehlEintragen(null, 'JMP', `M$${marke2}`)
      this.ausgabe.BefehlEintragen(`M$${marke1}`, null, null)
      this.Block()
      this.ausgabe.BefehlEintragen(`M$${marke2}`, null, null)
    } else {
      this.ausgabe.BefehlEintragen(`M$${marke1}`, null, null)
    }
    if (this.aktToken === Scanner.end_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'END' erwartet")
    }
  }

  private WiederholungEingang(): void {
    const marke1 = ++this.markenNummer
    const marke2 = ++this.markenNummer
    this.ausgabe.BefehlEintragen(`M$${marke1}`, null, null)
    this.aktToken = this.scanner.NächstesToken()
    this.Bedingung(marke2)
    if (this.aktToken === Scanner.do_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'DO' erwartet")
    }
    this.Block()
    this.ausgabe.BefehlEintragen(null, 'JMP', `M$${marke1}`)
    this.ausgabe.BefehlEintragen(`M$${marke2}`, null, null)
    if (this.aktToken === Scanner.end_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'END' erwartet")
    }
  }

  private WiederholungEnde(): void {
    const marke = ++this.markenNummer
    this.ausgabe.BefehlEintragen(`M$${marke}`, null, null)
    this.aktToken = this.scanner.NächstesToken()
    this.Block()
    if (this.aktToken === Scanner.until_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'UNTIL' erwartet")
    }
    this.Bedingung(marke)
  }

  private WiederholungZaehl(): void {
    const marke1 = ++this.markenNummer
    const marke2 = ++this.markenNummer
    this.akthilfsplatz++
    this.maxhilfsplatz = Math.max(this.akthilfsplatz, this.maxhilfsplatz)
    const hilfsname = `hi$${this.akthilfsplatz}`
    this.aktToken = this.scanner.NächstesToken()
    let name: string
    if (this.aktToken === Scanner.bezeichner) {
      name = this.scanner.BezeichnerGeben()
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen('Bezeichner erwartet')
      name = 'dummy'
    }
    if (this.aktToken === Scanner.zuweisung) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("':=' erwartet")
      if (
        this.aktToken === Scanner.gleich ||
        this.aktToken !== Scanner.illegal
      ) {
        this.aktToken = this.scanner.NächstesToken()
      }
    }
    let attribut = this.AusdruckStrich()
    attribut.Laden(this.ausgabe)
    this.ausgabe.BefehlEintragen(null, 'STORE', name)
    if (this.aktToken === Scanner.to_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'TO' erwartet")
    }
    attribut = this.AusdruckStrich()
    attribut.Laden(this.ausgabe)
    this.ausgabe.BefehlEintragen(null, 'STORE', hilfsname)

    let schrittweite: number
    if (this.aktToken === Scanner.by_token) {
      this.aktToken = this.scanner.NächstesToken()
      let negativ = false
      if (this.aktToken === Scanner.plus) {
        this.aktToken = this.scanner.NächstesToken()
      } else if (this.aktToken === Scanner.minus) {
        this.aktToken = this.scanner.NächstesToken()
        negativ = true
      }
      if (this.aktToken === Scanner.zahl) {
        schrittweite = this.scanner.ZahlGeben()
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen('Zahl erwartet')
        schrittweite = 1
      }
      if (negativ) {
        schrittweite = -schrittweite
      }
      if (schrittweite === 0) {
        this.FehlerEintragen('Die Schrittweite darf nicht 0 sein')
        schrittweite = 1
      }
    } else {
      schrittweite = 1
    }
    if (this.aktToken === Scanner.do_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'DO' erwartet")
    }

    this.ausgabe.BefehlEintragen(`M$${marke1}`, null, null)
    this.ausgabe.BefehlEintragen(null, 'LOAD', name)
    this.ausgabe.BefehlEintragen(null, 'CMP', hilfsname)
    this.ausgabe.BefehlEintragen(
      null,
      schrittweite > 0 ? 'JMPP' : 'JMPN',
      `M$${marke2}`
    )
    this.Block()
    this.ausgabe.BefehlEintragen(null, 'LOAD', name)
    this.ausgabe.BefehlEintragen(null, 'ADDI', `${schrittweite}`)
    this.ausgabe.BefehlEintragen(null, 'JMPV', `M$${marke2}`)
    this.ausgabe.BefehlEintragen(null, 'STORE', name)
    this.ausgabe.BefehlEintragen(null, 'JMP', `M$${marke1}`)
    this.ausgabe.BefehlEintragen(`M$${marke2}`, null, null)
    if (this.aktToken === Scanner.end_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'END' erwartet")
    }
    this.akthilfsplatz--
  }

  private VariableAusgeben(): void {
    for (const variable of this.variable) {
      this.ausgabe.BefehlEintragen(variable, 'WORD', '0')
    }
    for (let nummer = 1; nummer <= this.maxhilfsplatz; nummer++) {
      this.ausgabe.BefehlEintragen(`hi$${nummer}`, 'WORD', '0')
    }
  }
}

/**
 * Parses the extended Mini language, including arrays, procedures, functions,
 * parameters, and local variables.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java#L7|Original Java source code}
 */
export class ParserErweitert extends Parser {
  private globaleBezeichner = new Map<string, Bezeichner>()
  private lokaleBezeichner = new Map<string, Bezeichner>()
  private stack = new StackVerwaltung()
  private markenNummer = 0
  private prozedurname: string | null = null
  private istFunktion = false

  constructor(quelle: string, fehler: FehlerVerwaltung) {
    super(quelle, fehler, true)
  }

  /**
   * Parses the complete source and returns generated assembler text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MINISPRACHE/ParserErweitert.java|Original Java source code}
   */
  Parse(): string {
    this.Program()
    this.VariableAusgeben()
    return this.ausgabe.AssemblerGeben()
  }

  private BezeichnerSuchen(name: string): Bezeichner | null {
    const lokal = this.lokaleBezeichner.get(name)
    if (lokal !== undefined) {
      return lokal
    }
    const global = this.globaleBezeichner.get(name)
    if (global !== undefined) {
      return global
    }
    this.FehlerEintragen(`Bezeichner nicht gefunden: ${name}`)
    return null
  }

  private Program(): void {
    let prozedurVorhanden = false
    if (this.aktToken === Scanner.program_token) {
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken === Scanner.bezeichner) {
        this.programmname = this.scanner.BezeichnerGeben()
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen('Bezeichner erwartet')
      }

      if (this.aktToken === Scanner.strichpunkt) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen("';' erwartet")
      }

      while (this.aktToken === Scanner.var_token) {
        this.Variablenvereinbarung(null)
      }

      while (
        this.aktToken === Scanner.func_token ||
        this.aktToken === Scanner.proc_token
      ) {
        if (!prozedurVorhanden) {
          prozedurVorhanden = true
          this.ausgabe.BefehlEintragen(
            null,
            'JMP',
            `${this.programmname}$Start`
          )
        }
        this.Prozedurvereinbarung()
      }
      if (prozedurVorhanden) {
        this.ausgabe.BefehlEintragen(`${this.programmname}$Start`, null, null)
      }

      if (this.aktToken === Scanner.begin_token) {
        this.aktToken = this.scanner.NächstesToken()
        this.Block()
        if (this.aktToken === Scanner.end_token) {
          this.aktToken = this.scanner.NächstesToken()
          if (this.aktToken === Scanner.bezeichner) {
            if (this.programmname !== this.scanner.BezeichnerGeben()) {
              this.FehlerEintragen('Programmname erwartet')
            }
            this.aktToken = this.scanner.NächstesToken()
            if (this.aktToken === Scanner.punkt) {
              this.aktToken = this.scanner.NächstesToken()
              if (this.aktToken !== Scanner.eof) {
                this.FehlerEintragen('Unzulässige Zeichen am Programmende')
              }
            } else {
              this.FehlerEintragen("'.' erwartet")
            }
          } else {
            this.FehlerEintragen('Bezeichner erwartet')
          }
        } else {
          this.FehlerEintragen("'END' erwartet")
        }
      } else {
        this.FehlerEintragen("'BEGIN' erwartet")
      }
    } else {
      this.FehlerEintragen("'PROGRAM' erwartet")
    }
    this.ausgabe.BefehlEintragen(`${this.programmname}$Ende`, 'HOLD', null)
  }

  private Variablenvereinbarung(stack: StackVerwaltung | null): void {
    this.aktToken = this.scanner.NächstesToken()
    if (this.aktToken !== Scanner.bezeichner) {
      this.FehlerEintragen('Bezeichner erwartet')
      this.SkipBisStrichpunkt()
      this.aktToken = this.scanner.NächstesToken()
      return
    }

    do {
      const name = this.scanner.BezeichnerGeben()
      if (
        (stack === null && this.globaleBezeichner.has(name)) ||
        (stack !== null && this.lokaleBezeichner.has(name))
      ) {
        this.FehlerEintragen('Bezeichner schon vereinbart')
      }
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken === Scanner.eckigeauf) {
        this.aktToken = this.scanner.NächstesToken()
        if (this.aktToken === Scanner.zahl) {
          let länge = this.scanner.ZahlGeben()
          if (länge <= 0) {
            this.FehlerEintragen('Feldlänge muss größer 0 sein.')
            länge = 1
          }
          if (stack === null) {
            this.globaleBezeichner.set(name, new GlobaleVariable(name, länge))
          } else {
            this.lokaleBezeichner.set(
              name,
              new LokaleVariable(
                name,
                länge,
                stack.OffsetFürNeueVariableGeben(länge)
              )
            )
          }
          this.aktToken = this.scanner.NächstesToken()
        } else {
          this.FehlerEintragen('Zahl erwartet')
        }
        if (this.aktToken === Scanner.eckigezu) {
          this.aktToken = this.scanner.NächstesToken()
        } else {
          this.FehlerEintragen('] erwartet')
        }
      } else if (stack === null) {
        this.globaleBezeichner.set(name, new GlobaleVariable(name))
      } else {
        this.lokaleBezeichner.set(
          name,
          new LokaleVariable(name, stack.OffsetFürNeueVariableGeben(1))
        )
      }

      if (this.aktToken === Scanner.komma) {
        this.aktToken = this.scanner.NächstesToken()
      }
    } while (this.aktToken === Scanner.bezeichner)

    if (this.aktToken === Scanner.strichpunkt) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("';' erwartet")
      this.SkipBisStrichpunkt()
      this.aktToken = this.scanner.NächstesToken()
    }
  }

  private ParamterVereinbarung(prozedur: Prozedur): number {
    let istVarParamter = false
    if (this.aktToken === Scanner.var_token) {
      istVarParamter = true
      this.aktToken = this.scanner.NächstesToken()
    }

    let parameter: Parameter
    if (this.aktToken !== Scanner.bezeichner) {
      this.FehlerEintragen('Bezeichner erwartet')
      this.aktToken = this.scanner.NächstesToken()
      parameter = new Parameter('Dummy', istVarParamter)
    } else {
      const name = this.scanner.BezeichnerGeben()
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken === Scanner.eckigeauf) {
        this.aktToken = this.scanner.NächstesToken()
        let länge: number
        if (this.aktToken === Scanner.zahl) {
          länge = this.scanner.ZahlGeben()
          if (länge <= 0) {
            this.FehlerEintragen('Feldlänge muss größer 0 sein.')
            länge = 1
          }
          this.aktToken = this.scanner.NächstesToken()
        } else {
          this.FehlerEintragen('Zahl erwartet')
          länge = 1
        }
        if (this.aktToken === Scanner.eckigezu) {
          this.aktToken = this.scanner.NächstesToken()
        } else {
          this.FehlerEintragen('] erwartet')
        }
        parameter = new Parameter(name, länge, istVarParamter)
      } else {
        parameter = new Parameter(name, istVarParamter)
      }
    }

    prozedur.ParameterAnfügen(parameter)
    if (this.aktToken === Scanner.komma) {
      this.aktToken = this.scanner.NächstesToken()
      const offset = this.ParamterVereinbarung(prozedur)
      parameter.OffsetSetzen(offset + 1)
      return !istVarParamter && parameter.IstFeld()
        ? offset + parameter.FeldlängeGeben()
        : offset + 1
    }
    parameter.OffsetSetzen(1)
    return !istVarParamter && parameter.IstFeld()
      ? parameter.FeldlängeGeben()
      : 1
  }

  private Prozedurvereinbarung(): void {
    const alterStack = this.stack
    this.stack = new StackVerwaltung()
    this.istFunktion = this.aktToken === Scanner.func_token
    this.aktToken = this.scanner.NächstesToken()
    if (this.aktToken === Scanner.bezeichner) {
      this.prozedurname = this.scanner.BezeichnerGeben()
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen('Bezeichner erwartet')
      this.prozedurname = 'Dummy'
    }

    if (this.globaleBezeichner.has(this.prozedurname)) {
      this.FehlerEintragen('Bezeichner schon vereinbart')
    }
    const prozedur = new Prozedur(this.prozedurname, this.istFunktion)
    this.globaleBezeichner.set(this.prozedurname, prozedur)
    if (this.aktToken === Scanner.klammerauf) {
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken !== Scanner.klammerzu) {
        this.ParamterVereinbarung(prozedur)
      }
      if (this.aktToken === Scanner.klammerzu) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen("')' erwartet")
        this.SkipBisStrichpunkt()
      }
    } else {
      this.FehlerEintragen("'(' erwartet")
    }

    if (this.aktToken === Scanner.strichpunkt) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("';' erwartet")
    }
    for (const parameter of prozedur.ParameterGeben()) {
      this.lokaleBezeichner.set(parameter.NamenGeben(), parameter)
    }
    while (this.aktToken === Scanner.var_token) {
      this.Variablenvereinbarung(this.stack)
    }

    const lokaleLänge = -this.stack.OffsetGeben()
    if (lokaleLänge > 0) {
      this.ausgabe.BefehlEintragen(this.prozedurname, 'RSV', `$${lokaleLänge}`)
    } else {
      this.ausgabe.BefehlEintragen(this.prozedurname, null, null)
    }

    if (this.aktToken === Scanner.begin_token) {
      this.aktToken = this.scanner.NächstesToken()
      this.Block()
      if (this.aktToken === Scanner.end_token) {
        this.aktToken = this.scanner.NächstesToken()
        if (this.aktToken === Scanner.bezeichner) {
          if (this.prozedurname !== this.scanner.BezeichnerGeben()) {
            this.FehlerEintragen('Prozedurname erwartet')
          }
          this.aktToken = this.scanner.NächstesToken()
          if (this.aktToken === Scanner.strichpunkt) {
            this.aktToken = this.scanner.NächstesToken()
          } else {
            this.FehlerEintragen("';' erwartet")
          }
        } else {
          this.FehlerEintragen('Bezeichner erwartet')
        }
      } else {
        this.FehlerEintragen("'END' erwartet")
      }
    } else {
      this.FehlerEintragen("'BEGIN' erwartet")
    }

    if (lokaleLänge > 0) {
      this.ausgabe.BefehlEintragen(
        `${this.prozedurname}$Ende`,
        'REL',
        `$${lokaleLänge}`
      )
      this.ausgabe.BefehlEintragen(null, 'RTS', null)
    } else {
      this.ausgabe.BefehlEintragen(`${this.prozedurname}$Ende`, 'RTS', null)
    }
    this.stack = alterStack
    this.lokaleBezeichner.clear()
    this.prozedurname = null
  }

  private Block(): void {
    while (!this.BlockendeTesten() && this.aktToken !== Scanner.eof) {
      if (this.aktToken === Scanner.bezeichner) {
        const bezeichner = this.BezeichnerSuchen(this.scanner.BezeichnerGeben())
        this.aktToken = this.scanner.NächstesToken()
        if (this.aktToken === Scanner.klammerauf) {
          this.aktToken = this.scanner.NächstesToken()
          this.Prozeduraufruf(bezeichner)
        } else {
          this.Zuweisung(bezeichner)
        }
      } else if (this.aktToken === Scanner.if_token) {
        this.BedingteAnweisung()
      } else if (this.aktToken === Scanner.while_token) {
        this.WiederholungEingang()
      } else if (this.aktToken === Scanner.for_token) {
        this.WiederholungZaehl()
      } else if (this.aktToken === Scanner.repeat_token) {
        this.WiederholungEnde()
      } else if (this.aktToken === Scanner.return_token) {
        this.aktToken = this.scanner.NächstesToken()
        if (this.istFunktion) {
          if (this.aktToken === Scanner.strichpunkt) {
            this.FehlerEintragen('Funktionsergebnis erwartet')
          } else {
            const ablage = this.AusdruckStrich()
            ablage.Laden(this.ausgabe)
          }
        } else if (this.aktToken !== Scanner.strichpunkt) {
          this.FehlerEintragen('Ausdruck nach RETURN nicht erlaubt')
        }
        this.ausgabe.BefehlEintragen(
          null,
          'JMP',
          this.prozedurname === null
            ? `${this.programmname}$Ende`
            : `${this.prozedurname}$Ende`
        )
      }

      if (this.aktToken === Scanner.strichpunkt) {
        this.aktToken = this.scanner.NächstesToken()
      } else if (!this.BlockendeTesten()) {
        this.FehlerEintragen("';' erwartet")
        if (
          this.aktToken !== Scanner.bezeichner &&
          this.aktToken !== Scanner.if_token &&
          this.aktToken !== Scanner.while_token &&
          this.aktToken !== Scanner.for_token &&
          this.aktToken !== Scanner.repeat_token
        ) {
          this.aktToken = this.scanner.NächstesToken()
        }
      }
    }
  }

  private ParameterSetzen(prozedur: Prozedur): void {
    const parameter = prozedur.ParameterGeben()
    let parameterIndex = 0
    let aktuellerParameter = parameter[parameterIndex]

    while (true) {
      if (aktuellerParameter === undefined) {
        this.FehlerEintragen('Mehr aktuelle als formale Paramter')
      }

      const bezeichner =
        this.aktToken === Scanner.bezeichner
          ? this.BezeichnerSuchen(this.scanner.BezeichnerGeben())
          : null
      let ablage = this.AusdruckStrich()
      if (aktuellerParameter?.IstVarParam()) {
        if (
          !(ablage instanceof AblageGlobal) &&
          !(ablage instanceof AblageStack)
        ) {
          this.FehlerEintragen('Variable erwartet')
        } else if (aktuellerParameter.IstFeld() && !ablage.IstFeld()) {
          this.FehlerEintragen('Feld erwartet')
        } else if (!aktuellerParameter.IstFeld() && ablage.IstFeld()) {
          this.FehlerEintragen('Einfachen Wert erwartet')
        } else if (
          aktuellerParameter.IstFeld() &&
          ablage.IstFeld() &&
          bezeichner instanceof Variable &&
          aktuellerParameter.FeldlängeGeben() !== bezeichner.FeldlängeGeben()
        ) {
          this.FehlerEintragen('Felder haben unterschiedliche Längen')
        }
        ablage.AdresseLaden(this.ausgabe, false)
        this.ausgabe.BefehlEintragen(null, 'PUSH', null)
        this.stack.Dekrementieren()
      } else if (aktuellerParameter?.IstFeld()) {
        if (!ablage.IstFeld()) {
          this.FehlerEintragen('Einfachen Wert erwartet')
        } else if (
          bezeichner instanceof Variable &&
          aktuellerParameter.FeldlängeGeben() !== bezeichner.FeldlängeGeben()
        ) {
          this.FehlerEintragen('Felder haben unterschiedliche Längen')
        }

        this.ausgabe.BefehlEintragen(
          null,
          'RSV',
          `$${aktuellerParameter.FeldlängeGeben()}`
        )
        this.stack.Dekrementieren(aktuellerParameter.FeldlängeGeben())
        this.ausgabe.BefehlEintragen(null, 'LOAD', '$0(SP)')
        this.ausgabe.BefehlEintragen(null, 'PUSH', null)
        new AblageStackHilf(
          this.stack,
          true,
          aktuellerParameter.FeldlängeGeben()
        )
        ablage.AdresseLaden(this.ausgabe, false)
        this.ausgabe.BefehlEintragen(null, 'PUSH', null)
        new AblageStackHilf(
          this.stack,
          true,
          aktuellerParameter.FeldlängeGeben()
        )
        for (
          let index = 0;
          index < aktuellerParameter.FeldlängeGeben();
          index++
        ) {
          this.ausgabe.BefehlEintragen(null, 'LOAD', '@0(SP)')
          this.ausgabe.BefehlEintragen(null, 'STORE', '@1(SP)')
          if (index !== aktuellerParameter.FeldlängeGeben() - 1) {
            this.ausgabe.BefehlEintragen(null, 'LOAD', '1(SP)')
            this.ausgabe.BefehlEintragen(null, 'ADDI', '1')
            this.ausgabe.BefehlEintragen(null, 'STORE', '1(SP)')
            this.ausgabe.BefehlEintragen(null, 'LOAD', '0(SP)')
            this.ausgabe.BefehlEintragen(null, 'ADDI', '1')
            this.ausgabe.BefehlEintragen(null, 'STORE', '0(SP)')
          }
        }
        this.ausgabe.BefehlEintragen(null, 'REL', '$2')
        this.stack.Inkrementieren(2)
      } else {
        if (ablage.IstFeld()) {
          this.FehlerEintragen('Einfachen Wert erwartet')
        }
        ablage.Laden(this.ausgabe)
        this.ausgabe.BefehlEintragen(null, 'PUSH', null)
        this.stack.Dekrementieren()
      }

      if (this.aktToken !== Scanner.komma) {
        if (parameterIndex < parameter.length - 1) {
          this.FehlerEintragen('Mehr formale als aktuelle Paramter')
        }
        return
      }
      this.aktToken = this.scanner.NächstesToken()
      parameterIndex++
      aktuellerParameter = parameter[parameterIndex]
    }
  }

  private Prozeduraufruf(bezeichner: Bezeichner | null): void {
    let prozedur: Prozedur
    if (bezeichner === null) {
      this.FehlerEintragen('Unbekannte Variable')
      prozedur = new Prozedur('Dummy', false)
    } else if (!(bezeichner instanceof Prozedur)) {
      this.FehlerEintragen('Prozedur / Funktion erwartet')
      prozedur = new Prozedur('Dummy', false)
    } else {
      prozedur = bezeichner
    }

    if (this.aktToken === Scanner.klammerzu) {
      if (prozedur.ParameterGeben().length !== 0) {
        this.FehlerEintragen('Parameter erwartet')
      }
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.ParameterSetzen(prozedur)
      if (this.aktToken === Scanner.klammerzu) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen("')' erwartet")
      }
    }

    this.ausgabe.BefehlEintragen(null, 'JSR', prozedur.NamenGeben())
    const parameterLänge = prozedur.ParameterLängeGeben()
    if (parameterLänge !== 0) {
      this.ausgabe.BefehlEintragen(null, 'REL', `$${parameterLänge}`)
      this.stack.Inkrementieren(parameterLänge)
    }
  }

  private Zuweisung(bezeichner: Bezeichner | null): void {
    let variable: Variable
    if (bezeichner === null) {
      this.FehlerEintragen('Unbekannte Variable')
      variable = new GlobaleVariable(
        'Dummy',
        this.aktToken === Scanner.eckigeauf ? 1 : -1
      )
    } else if (!(bezeichner instanceof Variable)) {
      this.FehlerEintragen('Variable erwartet')
      variable = new GlobaleVariable(
        'Dummy',
        this.aktToken === Scanner.eckigeauf ? 1 : -1
      )
    } else {
      variable = bezeichner
    }

    let feldIndex = false
    let ziel = Ablage.AblageFürVariableGeben(variable, this.stack)
    if (this.aktToken === Scanner.eckigeauf) {
      feldIndex = true
      if (!variable.IstFeld()) {
        this.FehlerEintragen('Feldbezeichner erwartet')
      }
      this.aktToken = this.scanner.NächstesToken()
      const index = this.AusdruckStrich()
      index.Laden(this.ausgabe)
      index.AblageFreigeben(this.ausgabe)
      ziel.AdresseLaden(this.ausgabe, true)
      ziel = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, true)
      if (this.aktToken === Scanner.eckigezu) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen("']' erwartet")
      }
    }

    if (this.aktToken === Scanner.zuweisung) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("':=' erwartet")
      if (
        this.aktToken === Scanner.gleich ||
        this.aktToken !== Scanner.illegal
      ) {
        this.aktToken = this.scanner.NächstesToken()
      }
    }

    let wert = this.AusdruckStrich()
    if (!feldIndex && variable.IstFeld()) {
      if (!wert.IstFeld()) {
        this.FehlerEintragen('Feld erwartet')
      } else if (variable.FeldlängeGeben() !== wert.FeldlängeGeben()) {
        this.FehlerEintragen('Felder müssen gleiche Länge haben')
      }
      wert.AdresseLaden(this.ausgabe, false)
      wert = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, true)
      ziel.AdresseLaden(this.ausgabe, false)
      ziel = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, true)
      for (let index = 0; index < variable.FeldlängeGeben(); index++) {
        this.ausgabe.BefehlEintragen(null, 'LOAD', '@1(SP)')
        this.ausgabe.BefehlEintragen(null, 'STORE', '@0(SP)')
        if (index !== variable.FeldlängeGeben() - 1) {
          this.ausgabe.BefehlEintragen(null, 'LOAD', '1(SP)')
          this.ausgabe.BefehlEintragen(null, 'ADDI', '1')
          this.ausgabe.BefehlEintragen(null, 'STORE', '1(SP)')
          this.ausgabe.BefehlEintragen(null, 'LOAD', '0(SP)')
          this.ausgabe.BefehlEintragen(null, 'ADDI', '1')
          this.ausgabe.BefehlEintragen(null, 'STORE', '0(SP)')
        }
      }
      this.ausgabe.BefehlEintragen(null, 'REL', '$2')
      this.stack.Inkrementieren(2)
    } else {
      if (wert.IstFeld()) {
        this.FehlerEintragen('einfachen Wert erwartet')
      }
      wert.Laden(this.ausgabe)
      wert.AblageFreigeben(this.ausgabe)
      ziel.Operation(this.ausgabe, 'STORE')
      ziel.AblageFreigeben(this.ausgabe)
    }
  }

  private AusdruckStrich(): Ablage {
    let negativ = false
    if (this.aktToken === Scanner.plus) {
      this.aktToken = this.scanner.NächstesToken()
    } else if (this.aktToken === Scanner.minus) {
      this.aktToken = this.scanner.NächstesToken()
      negativ = true
    }

    let links = this.AusdruckPunkt()
    if (negativ) {
      if (links instanceof AblageGeladen) {
        links = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, false)
      }
      this.ausgabe.BefehlEintragen(null, 'LOADI', '0')
      links.Operation(this.ausgabe, 'SUB')
      links.AblageFreigeben(this.ausgabe)
      links = new AblageGeladen()
    }

    while (this.aktToken === Scanner.plus || this.aktToken === Scanner.minus) {
      const befehl = this.aktToken === Scanner.plus ? 'ADD' : 'SUB'
      if (links instanceof AblageGeladen) {
        links = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, false)
      }
      this.aktToken = this.scanner.NächstesToken()
      let rechts = this.AusdruckPunkt()
      if (rechts instanceof AblageGeladen) {
        rechts = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, false)
      }
      links.Laden(this.ausgabe)
      rechts.Operation(this.ausgabe, befehl)
      rechts.AblageFreigeben(this.ausgabe)
      links.AblageFreigeben(this.ausgabe)
      links = new AblageGeladen()
    }
    return links
  }

  private AusdruckPunkt(): Ablage {
    let links = this.Faktor()
    while (
      this.aktToken === Scanner.mal ||
      this.aktToken === Scanner.geteilt ||
      this.aktToken === Scanner.rest
    ) {
      const befehl =
        this.aktToken === Scanner.mal
          ? 'MUL'
          : this.aktToken === Scanner.geteilt
            ? 'DIV'
            : 'MOD'
      if (links instanceof AblageGeladen) {
        links = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, false)
      }
      this.aktToken = this.scanner.NächstesToken()
      let rechts = this.Faktor()
      if (rechts instanceof AblageGeladen) {
        rechts = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, false)
      }
      links.Laden(this.ausgabe)
      rechts.Operation(this.ausgabe, befehl)
      rechts.AblageFreigeben(this.ausgabe)
      links.AblageFreigeben(this.ausgabe)
      links = new AblageGeladen()
    }
    return links
  }

  private Faktor(): Ablage {
    if (this.aktToken === Scanner.bezeichner) {
      const bezeichner = this.BezeichnerSuchen(this.scanner.BezeichnerGeben())
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken === Scanner.klammerauf) {
        this.aktToken = this.scanner.NächstesToken()
        this.Prozeduraufruf(bezeichner)
        return new AblageGeladen()
      }
      let variable: Variable
      if (!(bezeichner instanceof Variable)) {
        this.FehlerEintragen('Variablenbezeichner erwartet')
        variable = new GlobaleVariable(
          'Dummy',
          this.aktToken === Scanner.eckigeauf ? 1 : -1
        )
      } else {
        variable = bezeichner
      }
      let ablage = Ablage.AblageFürVariableGeben(variable, this.stack)
      if (this.aktToken === Scanner.eckigeauf) {
        if (!variable.IstFeld()) {
          this.FehlerEintragen('Feldbezeichner erwartet')
        }
        this.aktToken = this.scanner.NächstesToken()
        const index = this.AusdruckStrich()
        index.Laden(this.ausgabe)
        index.AblageFreigeben(this.ausgabe)
        ablage.AdresseLaden(this.ausgabe, true)
        ablage = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, true)
        if (this.aktToken === Scanner.eckigezu) {
          this.aktToken = this.scanner.NächstesToken()
        } else {
          this.FehlerEintragen("']' erwartet")
        }
      }
      return ablage
    }
    if (this.aktToken === Scanner.zahl) {
      const ablage = new AblageKonstante(this.scanner.ZahlGeben())
      this.aktToken = this.scanner.NächstesToken()
      return ablage
    }
    if (this.aktToken === Scanner.klammerauf) {
      this.aktToken = this.scanner.NächstesToken()
      const ablage = this.AusdruckStrich()
      if (this.aktToken === Scanner.klammerzu) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen("')' erwartet")
        if (!this.BlockendeTesten() && this.aktToken !== Scanner.strichpunkt) {
          this.aktToken = this.scanner.NächstesToken()
        }
      }
      return ablage
    }
    this.FehlerEintragen("Bezeichner, Zahl oder '(' erwartet")
    const ablage = new AblageKonstante(0)
    if (!this.BlockendeTesten()) {
      this.aktToken = this.scanner.NächstesToken()
    }
    return ablage
  }

  private Bedingung(marke: number): void {
    let links = this.AusdruckStrich()
    let sprung = ''
    if (this.aktToken === Scanner.gleich) {
      sprung = 'JMPNZ'
    } else if (this.aktToken === Scanner.ungleich) {
      sprung = 'JMPZ'
    } else if (this.aktToken === Scanner.kleiner) {
      sprung = 'JMPNN'
    } else if (this.aktToken === Scanner.kleinergleich) {
      sprung = 'JMPP'
    } else if (this.aktToken === Scanner.größer) {
      sprung = 'JMPNP'
    } else if (this.aktToken === Scanner.größergleich) {
      sprung = 'JMPN'
    } else {
      this.FehlerEintragen("'=', '<>', '>', '>=', '<' oder '<=' erwartet")
    }

    if (links instanceof AblageGeladen) {
      links = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, false)
    }
    this.aktToken = this.scanner.NächstesToken()
    let rechts = this.AusdruckStrich()
    if (rechts instanceof AblageGeladen) {
      rechts = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, false)
    }
    links.Laden(this.ausgabe)
    rechts.Operation(this.ausgabe, 'CMP')
    rechts.AblageFreigeben(this.ausgabe)
    links.AblageFreigeben(this.ausgabe)
    this.ausgabe.BefehlEintragen(null, sprung, `M$${marke}`)
  }

  private BedingteAnweisung(): void {
    const marke1 = ++this.markenNummer
    const marke2 = ++this.markenNummer
    this.aktToken = this.scanner.NächstesToken()
    this.Bedingung(marke1)
    if (this.aktToken === Scanner.then_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'THEN' erwartet")
    }
    this.Block()
    if (this.aktToken === Scanner.else_token) {
      this.aktToken = this.scanner.NächstesToken()
      this.ausgabe.BefehlEintragen(null, 'JMP', `M$${marke2}`)
      this.ausgabe.BefehlEintragen(`M$${marke1}`, null, null)
      this.Block()
      this.ausgabe.BefehlEintragen(`M$${marke2}`, null, null)
    } else {
      this.ausgabe.BefehlEintragen(`M$${marke1}`, null, null)
    }
    if (this.aktToken === Scanner.end_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'END' erwartet")
    }
  }

  private WiederholungEingang(): void {
    const marke1 = ++this.markenNummer
    const marke2 = ++this.markenNummer
    this.ausgabe.BefehlEintragen(`M$${marke1}`, null, null)
    this.aktToken = this.scanner.NächstesToken()
    this.Bedingung(marke2)
    if (this.aktToken === Scanner.do_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'DO' erwartet")
    }
    this.Block()
    this.ausgabe.BefehlEintragen(null, 'JMP', `M$${marke1}`)
    this.ausgabe.BefehlEintragen(`M$${marke2}`, null, null)
    if (this.aktToken === Scanner.end_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'END' erwartet")
    }
  }

  private WiederholungEnde(): void {
    const marke = ++this.markenNummer
    this.ausgabe.BefehlEintragen(`M$${marke}`, null, null)
    this.aktToken = this.scanner.NächstesToken()
    this.Block()
    if (this.aktToken === Scanner.until_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'UNTIL' erwartet")
    }
    this.Bedingung(marke)
  }

  private WiederholungZaehl(): void {
    const marke1 = ++this.markenNummer
    const marke2 = ++this.markenNummer
    this.aktToken = this.scanner.NächstesToken()
    let variable: Variable
    if (this.aktToken === Scanner.bezeichner) {
      const bezeichner = this.BezeichnerSuchen(this.scanner.BezeichnerGeben())
      if (bezeichner === null) {
        this.FehlerEintragen('Unbekannte Variable')
        variable = new GlobaleVariable('Dummy')
      } else if (!(bezeichner instanceof Variable)) {
        this.FehlerEintragen('Variable erwartet')
        variable = new GlobaleVariable('Dummy')
      } else {
        variable = bezeichner
      }
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen('Bezeichner erwartet')
      variable = new GlobaleVariable('Dummy')
    }
    const ablage = Ablage.AblageFürVariableGeben(variable, this.stack)
    if (this.aktToken === Scanner.zuweisung) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("':=' erwartet")
      if (
        this.aktToken === Scanner.gleich ||
        this.aktToken === Scanner.illegal
      ) {
        this.aktToken = this.scanner.NächstesToken()
      }
    }
    let wert = this.AusdruckStrich()
    wert.Laden(this.ausgabe)
    ablage.Operation(this.ausgabe, 'STORE')
    if (this.aktToken === Scanner.to_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'TO' erwartet")
    }
    wert = this.AusdruckStrich()
    wert.Laden(this.ausgabe)
    const grenze = Ablage.HilfsplatzAnlagen(this.ausgabe, this.stack, false)

    let schrittweite: number
    if (this.aktToken === Scanner.by_token) {
      this.aktToken = this.scanner.NächstesToken()
      let negativ = false
      if (this.aktToken === Scanner.plus) {
        this.aktToken = this.scanner.NächstesToken()
      } else if (this.aktToken === Scanner.minus) {
        this.aktToken = this.scanner.NächstesToken()
        negativ = true
      }
      if (this.aktToken === Scanner.zahl) {
        schrittweite = this.scanner.ZahlGeben()
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.FehlerEintragen('Zahl erwartet')
        schrittweite = 1
      }
      if (negativ) {
        schrittweite = -schrittweite
      }
      if (schrittweite === 0) {
        this.FehlerEintragen('Die Schrittweite darf nicht 0 sein')
        schrittweite = 1
      }
    } else {
      schrittweite = 1
    }
    if (this.aktToken === Scanner.do_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'DO' erwartet")
    }

    this.ausgabe.BefehlEintragen(`M$${marke1}`, null, null)
    ablage.Laden(this.ausgabe)
    grenze.Operation(this.ausgabe, 'CMP')
    this.ausgabe.BefehlEintragen(
      null,
      schrittweite > 0 ? 'JMPP' : 'JMPN',
      `M$${marke2}`
    )
    this.Block()
    ablage.Laden(this.ausgabe)
    this.ausgabe.BefehlEintragen(null, 'ADDI', `${schrittweite}`)
    this.ausgabe.BefehlEintragen(null, 'JMPV', `M$${marke2}`)
    ablage.Operation(this.ausgabe, 'STORE')
    this.ausgabe.BefehlEintragen(null, 'JMP', `M$${marke1}`)
    this.ausgabe.BefehlEintragen(`M$${marke2}`, null, null)
    if (this.aktToken === Scanner.end_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.FehlerEintragen("'END' erwartet")
    }
    grenze.AblageFreigeben(this.ausgabe)
  }

  private VariableAusgeben(): void {
    for (const bezeichner of this.globaleBezeichner.values()) {
      if (bezeichner instanceof GlobaleVariable) {
        this.ausgabe.BefehlEintragen(bezeichner.NamenGeben(), 'WORD', '0')
        for (let index = 2; index <= bezeichner.FeldlängeGeben(); index++) {
          this.ausgabe.BefehlEintragen(null, 'WORD', '0')
        }
      }
    }
  }
}
