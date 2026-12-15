/**
 * @module
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/Pseudocode.js
 */

import type { FehlerVerwaltung } from './fehler-verwaltung.js'

/**
 * Accumulates labels, instructions, and operands before assembly output.
 */
class Codeablage {
  declare adressteile: string[]
  declare befehle: string[]
  declare marken: string[]
  declare markennummer: number
  /**
   * Initializes empty instruction, operand, and label lists.
   */
  constructor() {
    this.marken = []
    this.befehle = []
    this.adressteile = []
    this.markennummer = 0
  }

  /**
   * Adds a label at the current output position.
   */
  MarkeEintragen(marke: any): void {
    this.MarkeUndBefehlEintragen(marke, '', '')
  }

  /**
   * Adds an instruction and its operand at the current output position.
   */
  BefehlEintragen(befehl: any, adresse: any): void {
    this.MarkeUndBefehlEintragen('', befehl, adresse)
  }

  /**
   * Adds one output line containing an optional label, instruction, and
   * operand.
   */
  MarkeUndBefehlEintragen(
    marke: string,
    befehl: string,
    adresse: string
  ): void {
    this.marken.push(marke)
    this.befehle.push(befehl)
    this.adressteile.push(adresse)
  }

  /**
   * Returns the index of the most recently emitted line.
   */
  CodepositionGeben(): number {
    return this.befehle.length - 1
  }

  /**
   * Replaces a branch at the given output position with its inverse.
   */
  SprungInvertieren(pos: any): void {
    switch (this.befehle[pos]) {
      case 'JMPNZ':
        this.befehle[pos] = 'JMPZ'
        break
      case 'JMPZ':
        this.befehle[pos] = 'JMPNZ'
        break
      case 'JMPP':
        this.befehle[pos] = 'JMPNP'
        break
      case 'JMPNN':
        this.befehle[pos] = 'JMPN'
        break
      case 'JMPN':
        this.befehle[pos] = 'JMPNN'
        break
      case 'JMPNP':
        this.befehle[pos] = 'JMPP'
        break
      case 'JMP':
        this.befehle[pos] = 'NOP'
        break
      case 'NOP':
        this.befehle[pos] = 'JMP'
        break
      default:
        //nix
        break
    }
  }

  /**
   * Replaces the operand at an existing output position.
   */
  AdressteilSetzen(pos: any, adressteil: any): void {
    this.adressteile[pos] = adressteil
  }

  /**
   * Allocates and returns the next generated label number.
   */
  MarkennummerGeben(): number {
    this.markennummer += 1
    return this.markennummer
  }

  /**
   * Serializes the accumulated output as assembler source.
   */
  AssemblerGeben(): string {
    if (this.marken.length == 0) {
      return ''
    }
    let text = ''
    for (let i = 0; i < this.marken.length; i++) {
      let zeile = this.marken[i]
      if (zeile != '' && zeile.charAt(0) != '#') {
        zeile += ':'
      }
      if (this.befehle[i] != '') {
        zeile = zeile + '\t' + this.befehle[i]
        if (this.adressteile[i] != '') {
          zeile = zeile + '\t' + this.adressteile[i]
        }
      }
      text = text + zeile + '\n'
    }
    return text
  }
}

/**
 * Tracks stack offsets and local-variable storage while generating code.
 */
class StackVerwaltung {
  declare lokaleLänge: number
  declare offset: number
  /**
   * Starts with no allocated stack storage.
   */
  constructor() {
    this.offset = 0
    this.lokaleLänge = 0
  }

  /**
   * Moves the current stack offset down by one word.
   */
  Dekrementieren(): void {
    this.offset -= 1
  }

  /**
   * Moves the current stack offset up by one word.
   */
  Inkrementieren(): void {
    this.offset += 1
  }

  /**
   * Reserves the specified number of words below the current offset.
   */
  Dekrementieren2(länge: any): void {
    this.offset -= länge
  }

  /**
   * Releases the specified number of words above the current offset.
   */
  Inkrementieren2(länge: number): void {
    this.offset += länge
  }

  /**
   * Returns the current stack-relative offset.
   */
  OffsetGeben(): number {
    return this.offset
  }

  /**
   * Reserves storage for local variables and records its size.
   */
  LokalenPlatzBelegen(länge: number): void {
    this.lokaleLänge = länge
    this.offset -= länge
  }

  /**
   * Returns the number of words reserved for local variables.
   */
  LokalenPlatzGeben(): number {
    return this.lokaleLänge
  }

  /**
   * Reserves storage for a new variable and returns its resulting offset.
   */
  OffsetFürNeueVariableGeben(länge: any): number {
    this.offset -= länge
    return this.offset
  }
}

/**
 * Numeric identifiers for the pseudocode type categories.
 */
const Typ: Record<string, number> = {}
Typ.ganzzahl = 0
Typ.wahrheitswert = 1
Typ.feld = 2
Typ.leer = 3

/**
 * Describes a source-language type and its storage requirements.
 */
abstract class TypenBeschreibung {
  /**
   * Returns the category identifier for this type.
   */
  abstract TypGeben(): number
  /**
   * Returns the number of machine words required by this type.
   */
  abstract SpeicherbedarfGeben(): number
  /**
   * Reports whether this type has the same category and shape as another.
   */
  abstract TypIstGleich(typ: TypenBeschreibung): boolean
}

/**
 * Describes the scalar integer type.
 */
class TypGanzzahl extends TypenBeschreibung {
  /**
   * @inheritdoc
   */
  TypGeben(): number {
    return Typ.ganzzahl
  }

  /**
   * @inheritdoc
   */
  SpeicherbedarfGeben(): number {
    return 1
  }

  /**
   * @inheritdoc
   */
  TypIstGleich(typ: any): boolean {
    return typ.TypGeben() == Typ.ganzzahl
  }
}

/**
 * Describes the scalar boolean type.
 */
class TypWahrheitswert extends TypenBeschreibung {
  /**
   * @inheritdoc
   */
  TypGeben(): number {
    return Typ.wahrheitswert
  }

  /**
   * @inheritdoc
   */
  SpeicherbedarfGeben(): number {
    return 1
  }

  /**
   * @inheritdoc
   */
  TypIstGleich(typ: any): boolean {
    return typ.TypGeben() == Typ.wahrheitswert
  }
}

/**
 * Describes a fixed-size array and its element type.
 */
class TypFeld extends TypenBeschreibung {
  declare anzahl: number
  declare elementTyp: TypenBeschreibung
  /**
   * Creates an array type with the specified length and element type.
   */
  constructor(anz: number, element: TypGanzzahl) {
    super()
    this.anzahl = anz
    this.elementTyp = element
  }

  /**
   * @inheritdoc
   */
  TypGeben(): number {
    return Typ.feld
  }

  /**
   * @inheritdoc
   */
  SpeicherbedarfGeben(): number {
    return this.anzahl
  }

  /**
   * Returns the type of each array element.
   */
  ElementTypGeben(): TypenBeschreibung {
    return this.elementTyp
  }

  /**
   * @inheritdoc
   */
  TypIstGleich(typ: any): boolean {
    if (typ instanceof TypFeld) {
      return (
        this.elementTyp.TypIstGleich(typ.ElementTypGeben()) &&
        this.SpeicherbedarfGeben() == typ.SpeicherbedarfGeben()
      )
    } else {
      return false
    }
  }
}

/**
 * Describes a procedure type with no result value.
 */
class TypLeer extends TypenBeschreibung {
  /**
   * @inheritdoc
   */
  TypGeben(): number {
    return Typ.leer
  }

  /**
   * @inheritdoc
   */
  SpeicherbedarfGeben(): number {
    return 0
  }

  /**
   * @inheritdoc
   */
  TypIstGleich(typ: any): boolean {
    return typ.TypGeben() == Typ.leer
  }
}

/**
 * Represents a computed value or address during simple pseudocode translation.
 */
abstract class Attribut {
  declare t: any
  declare typ: TypenBeschreibung

  /**
   * Creates a generated-value descriptor with its output sink and type.
   */
  constructor(t: any, typ: TypWahrheitswert) {
    this.t = t
    this.typ = typ
  }

  //abstract void Laden();

  //abstract void Operation(String operand);

  //abstract void AdresseLaden(boolean addieren);

  /**
   * Returns the source-language type represented by this descriptor.
   */
  TypGeben(): TypenBeschreibung {
    return this.typ
  }

  /**
   * Loads the represented value into the accumulator.
   */
  abstract Laden(): void
  /**
   * Applies an instruction using the represented value as its operand.
   */
  abstract Operation(operand: string): void
  /**
   * Loads the represented address, optionally adding it to the accumulator.
   */
  abstract AdresseLaden(addieren: boolean): void
}

/**
 * Represents a value that is already available in the accumulator.
 */
class AttributGeladen extends Attribut {
  declare t: any
  /**
   * Creates a descriptor for a value already present in the accumulator.
   */
  constructor(
    t: any,
    typ: TypFeld | TypGanzzahl | TypGanzzahl | TypWahrheitswert
  ) {
    super(t, typ)
  }

  /**
   * @inheritdoc
   */
  Laden(): void {
    // Ist schon im Akkumulator
  }

  /**
   * @inheritdoc
   */
  Operation(operand: string): void {
    //geht nicht
    this.t.BefehlEintragen(operand + 'ill', null)
  }

  /**
   * @inheritdoc
   */
  AdresseLaden(addieren: any): void {
    //geht nicht
    this.t.BefehlEintragen('ill', null)
  }
}

/**
 * Represents a compile-time constant used during code generation.
 */
class AttributKonstante extends Attribut {
  declare t: any
  declare wert: number
  /**
   * Creates a descriptor for a compile-time constant.
   */
  constructor(t: any, typ: TypFeld | TypGanzzahl | TypGanzzahl, wert: number) {
    super(t, typ)
    this.wert = wert
  }

  /**
   * @inheritdoc
   */
  Laden(): void {
    this.t.BefehlEintragen('LOADI', '' + this.wert)
  }

  /**
   * @inheritdoc
   */
  Operation(operand: any): void {
    this.t.BefehlEintragen(operand + 'I', '' + this.wert)
  }

  /**
   * @inheritdoc
   */
  AdresseLaden(addieren: any): void {
    //geht nicht
    this.t.BefehlEintragen('ill', null)
  }

  /**
   * Returns the constant's numeric value.
   */
  WertGeben(): number {
    return this.wert
  }
}

/**
 * Represents a named variable used by generated load and operation commands.
 */
class AttributVariable extends Attribut {
  declare name: string
  declare t: any
  /**
   * Creates a descriptor for a named variable.
   */
  constructor(t: any, typ: TypFeld | TypGanzzahl | TypGanzzahl, name: string) {
    super(t, typ)
    this.name = name
  }

  /**
   * @inheritdoc
   */
  Laden(): void {
    this.t.BefehlEintragen('LOAD', this.name)
  }

  /**
   * @inheritdoc
   */
  Operation(operand: string): void {
    this.t.BefehlEintragen(operand, this.name)
  }

  /**
   * @inheritdoc
   */
  AdresseLaden(addieren: boolean): void {
    if (addieren) {
      this.t.BefehlEintragen('ADDI', this.name)
    } else {
      this.t.BefehlEintragen('LOADI', this.name)
    }
  }
}

/**
 * Represents a parameter or local variable stored relative to the stack.
 */
class AttributStack extends Attribut {
  declare indirekt: boolean
  declare offset: number
  declare stack: any
  declare t: any
  /**
   * Creates a descriptor for a stack-relative value or address.
   */
  constructor(
    t: any,
    typ: TypFeld | TypGanzzahl | TypGanzzahl,
    stack: any,
    offset: number,
    indirekt: boolean
  ) {
    super(t, typ)
    this.offset = offset
    this.indirekt = indirekt
    this.stack = stack
  }

  /**
   * Returns the assembler operand for this stack-relative location.
   */
  AdressteilGeben(): string {
    return (
      (this.indirekt ? '@' : '') +
      (this.offset - this.stack.OffsetGeben()) +
      '(SP)'
    )
  }

  /**
   * @inheritdoc
   */
  Laden(): void {
    this.t.BefehlEintragen('LOAD', this.AdressteilGeben())
  }

  /**
   * @inheritdoc
   */
  Operation(operand: string): void {
    this.t.BefehlEintragen(operand, this.AdressteilGeben())
  }

  /**
   * @inheritdoc
   */
  AdresseLaden(addieren: any): void {
    this.t.BefehlEintragen(
      addieren ? 'ADD' : 'LOAD',
      (this.indirekt ? '' : '$') +
        (this.offset - this.stack.OffsetGeben()) +
        '(SP)'
    )
  }
}

/**
 * Represents a boolean expression using unresolved true and false branches.
 */
class AttributBedingung extends Attribut {
  declare codeindex: any
  declare falsch: any
  declare t: any
  declare wahr: any

  /**
   * Creates a condition descriptor with its initial unresolved branch.
   */
  constructor(t: any, codeindex: any) {
    super(t, new TypWahrheitswert())
    this.wahr = []
    this.falsch = []
    this.codeindex = codeindex
  }

  /**
   * Emits code that materializes the condition as an integer value.
   */
  Laden(): void {
    this.SprüngeFixieren(this.wahr)
    this.t.SprungInvertieren(this.codeindex)
    this.falsch.push(this.codeindex)
    this.t.BefehlEintragen('LOADI', '1')
    this.t.BefehlEintragen('JMP', 'M$')
    const index = this.t.CodepositionGeben()
    this.SprüngeFixieren(this.falsch)
    this.t.BefehlEintragen('LOADI', '0')
    const markennummer = this.t.MarkennummerGeben()
    this.t.MarkeEintragen('M$' + markennummer)
    this.t.AdressteilSetzen(index, 'M$' + markennummer)
  }

  /**
   * @inheritdoc
   */
  Operation(operand: any): void {
    //geht nicht
    this.t.BefehlEintragen(operand + 'ill', null)
  }

  /**
   * @inheritdoc
   */
  AdresseLaden(addieren: any): void {
    //geht nicht
    this.t.BefehlEintragen('ill', null)
  }

  /**
   * Resolves one branch list and returns the opposite list for later use.
   */
  SprunglisteFixierenundGeben(wahrListe: boolean): number[] {
    if (wahrListe) {
      this.SprüngeFixieren(this.wahr)
      this.t.SprungInvertieren(this.codeindex)
      this.falsch.push(this.codeindex)
      return this.falsch
    } else {
      this.SprüngeFixieren(this.falsch)
      this.wahr.push(this.codeindex)
      return this.wahr
    }
  }

  /**
   * Appends unresolved branches to the true or false branch list.
   */
  SprüngeAnfügen(wahrListe: boolean, sprünge: any): void {
    if (wahrListe) {
      this.wahr = this.wahr.concat(sprünge)
    } else {
      this.falsch = this.falsch.concat(sprünge)
    }
  }

  /**
   * Resolves every supplied branch to a newly emitted label.
   */
  SprüngeFixieren(sprünge: any): void {
    const markennummer = this.t.MarkennummerGeben()
    for (const i of sprünge) {
      this.t.AdressteilSetzen(i, 'M$' + markennummer)
    }
    this.t.MarkeEintragen('M$' + markennummer)
  }

  /**
   * Swaps true and false branches and inverts the associated jump.
   */
  SprüngeVertauschen(): void {
    const hilf = this.wahr
    this.wahr = this.falsch
    this.falsch = hilf
    this.t.SprungInvertieren(this.codeindex)
  }

  /**
   * Resolves each supplied branch to an existing generated label.
   */
  SprüngeFixierenAnMarke(sprünge: any, markennummer: any): void {
    for (const i of sprünge) {
      this.t.AdressteilSetzen(i, 'M$' + markennummer)
    }
  }

  /**
   * Converts a value descriptor into a condition with branch lists.
   */
  static BedingungErzeugen(attribut: any, c: any): AttributBedingung {
    if (attribut instanceof AttributBedingung) {
      return attribut
    } else if (attribut instanceof AttributKonstante) {
      if (attribut.WertGeben() > 0) {
        c.BefehlEintragen('JMP', 'M$')
      } else {
        c.BefehlEintragen('NOP', 'M$')
      }
      return new AttributBedingung(c, c.CodepositionGeben())
    } else {
      attribut.Laden()
      c.BefehlEintragen('JMPNZ', 'M$')
      return new AttributBedingung(c, c.CodepositionGeben())
    }
  }
}

/**
 * Numeric categories used to distinguish declared identifiers.
 */
const Bezeichnerart: Record<string, number> = {}
Bezeichnerart.konstante = 0
Bezeichnerart.variable = 1
Bezeichnerart.typ = 2
Bezeichnerart.methode = 3

/**
 * Stores a declared source identifier, its category, and its type.
 */
class Bezeichner {
  declare art: number
  declare name: string
  declare typ: TypFeld | TypGanzzahl | TypWahrheitswert
  /**
   * Creates an identifier with its category and declared type.
   */
  constructor(
    name: string,
    art: number,
    typ: TypFeld | TypGanzzahl | TypGanzzahl | TypWahrheitswert
  ) {
    this.name = name
    this.art = art
    this.typ = typ
  }

  /**
   * Returns the category assigned to this identifier.
   */
  ArtGeben(): number {
    return this.art
  }

  /**
   * Returns the identifier's source name.
   */
  NamenGeben(): string {
    return this.name
  }

  /**
   * Returns the identifier's declared type.
   */
  TypGeben(): TypFeld | TypWahrheitswert | TypGanzzahl {
    return this.typ
  }
}

/**
 * Stores a named constant and its compile-time value.
 */
class BezeichnerKonstante extends Bezeichner {
  declare wert: number
  /**
   * Creates a named constant with its declared type and value.
   */
  constructor(name: string, wert: number, typ: TypWahrheitswert) {
    super(name, Bezeichnerart.konstante, typ)
    this.wert = wert
  }

  /**
   * Returns the constant's numeric value.
   */
  WertGeben(): number {
    return this.wert
  }
}

/**
 * Stores a variable or parameter and its stack-frame offset.
 */
class BezeichnerFrame extends Bezeichner {
  declare offset: number
  /**
   * Creates a frame-relative identifier at the supplied offset.
   */
  constructor(name: any, art: number, typ: TypGanzzahl, offset: number) {
    super(name, art, typ)
    this.offset = offset
  }

  /**
   * Returns the identifier's stack-frame offset.
   */
  OffsetGeben(): number {
    return this.offset
  }

  /**
   * Shifts the identifier's offset by the given amount.
   */
  OffestErhöhen(delta: number): void {
    this.offset += delta
  }
}

/**
 * Stores a method's frame size, parameters, locals, and statements.
 */
class BezeichnerMethode extends Bezeichner {
  declare anweisungen: any
  declare bezeichner: any
  declare länge: number
  declare parameterliste: BezeichnerFrame[]
  /**
   * Stores the parsed signature, frame size, locals, and method body.
   */
  constructor(
    name: string,
    länge: number,
    typ: TypLeer,
    bezeichner: Map<any, any>,
    parameterliste: BezeichnerFrame[],
    anweisungen: any
  ) {
    super(name, Bezeichnerart.methode, typ)
    this.länge = länge
    this.bezeichner = bezeichner
    this.parameterliste = parameterliste
    this.anweisungen = anweisungen
  }

  /**
   * Returns the number of words reserved by the method frame.
   */
  FramegrößeGeben(): number {
    return this.länge
  }

  /**
   * Returns the method's local-variable symbol table.
   */
  LokaleVariableGeben(): Map<string, BezeichnerFrame> {
    return this.bezeichner
  }

  /**
   * Returns the method's formal parameters in declaration order.
   */
  ParameterlisteGeben(): BezeichnerFrame[] {
    return this.parameterliste
  }

  /**
   * Returns the parsed statements in the method body.
   */
  AnweisungenGeben(): Anweisung[] {
    return this.anweisungen
  }
}

/**
 * Token identifiers shared by the pseudocode scanner and parsers.
 */
const ScannerToken: Record<string, number> = {}
ScannerToken.eof = 0
ScannerToken.illegal = 1
ScannerToken.bezeichner = 2
ScannerToken.zahl = 3
ScannerToken.zeile = 4
ScannerToken.programm_token = 10
ScannerToken.endeprogramm_token = 11
ScannerToken.var_token = 12
ScannerToken.feld_token = 13
ScannerToken.falls_token = 20
ScannerToken.dann_token = 21
ScannerToken.sonstfalls_token = 22
ScannerToken.sonst_token = 23
ScannerToken.endefalls_token = 24
ScannerToken.wiederhole_token = 30
ScannerToken.solange_token = 31
ScannerToken.endewiederhole_token = 32
ScannerToken.bis_token = 33
ScannerToken.zähle_token = 35
ScannerToken.von_token = 36
ScannerToken.schritt_token = 37
ScannerToken.endezähle_token = 38
ScannerToken.für_token = 40
ScannerToken.alle_token = 41
ScannerToken.in_token = 42
ScannerToken.endefür_token = 43
ScannerToken.unterscheide_token = 45
ScannerToken.fall_token = 46
ScannerToken.endeunterscheide_token = 47
ScannerToken.pfeil = 48

ScannerToken.doppelpunkt = 50
ScannerToken.punkt = 51
ScannerToken.komma = 52
ScannerToken.zuweisung = 53
ScannerToken.plus = 54
ScannerToken.minus = 55
ScannerToken.mal = 56
ScannerToken.geteilt = 57
ScannerToken.rest = 58
ScannerToken.gleich = 60
ScannerToken.ungleich = 61
ScannerToken.kleiner = 62
ScannerToken.kleinergleich = 63
ScannerToken.größer = 64
ScannerToken.größergleich = 65
ScannerToken.und = 66
ScannerToken.oder = 67
ScannerToken.nicht = 68
ScannerToken.klammerauf = 70
ScannerToken.klammerzu = 71
ScannerToken.eckigeauf = 72
ScannerToken.eckigezu = 73

ScannerToken.methoden_token = 102
ScannerToken.endemethoden_token = 103
ScannerToken.return_token = 104

/**
 * Scans pseudocode text into language tokens and source positions.
 */
class ScannerPeudo {
  declare ch: any
  declare erweitert: any
  declare name: string
  declare pos: number
  declare quelle: any
  declare zahlenwert: number
  declare zeilenNummer: number
  /**
   * Initializes scanning for source text in the selected language mode.
   */
  constructor(q: any, erweitert: boolean) {
    this.quelle = q
    this.pos = 0
    this.zeilenNummer = 1
    this.erweitert = erweitert
    this.ch = ''
    this.zahlenwert = 0
    this.name = ''
    this.NächstesZeichen()
  }

  /**
   * Advances by one source character and tracks line boundaries.
   */
  NächstesZeichen(): void {
    if (this.pos < this.quelle.length) {
      this.ch = this.quelle.charAt(this.pos)
      this.pos += 1
      if (this.ch == '\n') {
        this.zeilenNummer += 1
      }
    } else {
      this.ch = ''
    }
  }

  /**
   * Reads an identifier and returns its keyword token when recognized.
   */
  Bezeichner(): number | undefined {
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
      this.ch == '_'
    ) {
      this.NächstesZeichen()
      chUp = this.ch.toUpperCase()
      länge += 1
    }
    this.name = this.quelle.slice(start, start + länge)
    if (tokenListe.BezeichnerTesten(this.name, this.erweitert)) {
      return tokenListe.TokenwertGeben(this.name)
    } else {
      return ScannerToken.bezeichner
    }
  }

  /**
   * Skips a line comment, including its terminating newline.
   */
  Kommentar(): void {
    while (this.ch != '\n' && this.ch != '') {
      this.NächstesZeichen()
    }
    this.NächstesZeichen()
  }

  /**
   * Reads a decimal integer into the scanner's current numeric value.
   */
  Zahl(): void {
    this.zahlenwert = 0
    while ('0' <= this.ch && this.ch <= '9') {
      this.zahlenwert = this.zahlenwert * 10 + Number.parseInt(this.ch)
      this.NächstesZeichen()
    }
  }

  /**
   * Returns the next token, skipping horizontal whitespace and comments.
   */
  NächstesToken(): number | undefined {
    while (this.ch == ' ' || this.ch == '\t' || this.ch == '\r') {
      this.NächstesZeichen()
    }
    if (this.ch == '') {
      this.NächstesZeichen()
      return ScannerToken.eof
    } else if (this.ch == '\n') {
      this.NächstesZeichen()
      return ScannerToken.zeile
    } else if (this.ch == ':') {
      this.NächstesZeichen()
      return ScannerToken.doppelpunkt
    } else if (this.ch == '.') {
      this.NächstesZeichen()
      return ScannerToken.punkt
    } else if (this.ch == ',') {
      this.NächstesZeichen()
      return ScannerToken.komma
    } else if (this.ch == '+') {
      this.NächstesZeichen()
      return ScannerToken.plus
    } else if (this.ch == '-') {
      this.NächstesZeichen()
      if (this.ch == '>') {
        this.NächstesZeichen()
        return ScannerToken.pfeil
      } else {
        return ScannerToken.minus
      }
    } else if (this.ch == '*') {
      this.NächstesZeichen()
      return ScannerToken.mal
    } else if (this.ch == '/') {
      this.NächstesZeichen()
      if (this.ch == '/') {
        this.Kommentar()
        return ScannerToken.zeile
      } else {
        return ScannerToken.geteilt
      }
    } else if (this.ch == '%') {
      this.NächstesZeichen()
      return ScannerToken.rest
    } else if (this.ch == '=') {
      this.NächstesZeichen()
      if (this.ch == '=') {
        this.NächstesZeichen()
        return ScannerToken.gleich
      } else {
        return ScannerToken.zuweisung
      }
    } else if (this.ch == '<') {
      this.NächstesZeichen()
      if (this.ch == '=') {
        this.NächstesZeichen()
        return ScannerToken.kleinergleich
      } else if (this.ch == '>') {
        this.NächstesZeichen()
        return ScannerToken.ungleich
      } else {
        return ScannerToken.kleiner
      }
    } else if (this.ch == '>') {
      this.NächstesZeichen()
      if (this.ch == '=') {
        this.NächstesZeichen()
        return ScannerToken.größergleich
      } else {
        return ScannerToken.größer
      }
    } else if (this.ch == '!') {
      this.NächstesZeichen()
      if (this.ch == '=') {
        this.NächstesZeichen()
        return ScannerToken.ungleich
      } else {
        return ScannerToken.illegal
      }
    } else if (this.ch == '(') {
      this.NächstesZeichen()
      return ScannerToken.klammerauf
    } else if (this.ch == ')') {
      this.NächstesZeichen()
      return ScannerToken.klammerzu
    } else if (this.ch == '[') {
      this.NächstesZeichen()
      return ScannerToken.eckigeauf
    } else if (this.ch == ']') {
      this.NächstesZeichen()
      return ScannerToken.eckigezu
    } else if ('0' <= this.ch && this.ch <= '9') {
      this.Zahl()
      return ScannerToken.zahl
    } else if (
      ('a' <= this.ch && this.ch <= 'z') ||
      ('A' <= this.ch && this.ch <= 'Z') ||
      this.ch.toUpperCase() == 'Ä' ||
      this.ch.toUpperCase() == 'Ö' ||
      this.ch.toUpperCase() == 'Ü' ||
      this.ch == 'ß'
    ) {
      return this.Bezeichner()
    }
    this.NächstesZeichen()
    return ScannerToken.illegal
  }

  /**
   * Returns the most recently scanned identifier.
   */
  BezeichnerGeben(): string {
    return this.name
  }

  /**
   * Returns the value of the most recently scanned integer.
   */
  ZahlGeben(): number {
    return this.zahlenwert
  }

  /**
   * Returns the current absolute position in the source text.
   */
  PositionGeben(): number {
    return this.pos
  }

  /**
   * Returns the current one-based source line.
   */
  ZeileGeben(): number {
    return this.zeilenNummer
  }
}

/**
 * Maps reserved pseudocode words to their scanner token identifiers.
 */
class TextToken {
  declare tokentabelle: Map<string, number>
  /**
   * Builds the reserved-word lookup table for pseudocode tokens.
   */
  constructor() {
    this.tokentabelle = new Map()
    this.tokentabelle.set('programm', ScannerToken.programm_token)
    this.tokentabelle.set('endeprogramm', ScannerToken.endeprogramm_token)
    this.tokentabelle.set('attribut', ScannerToken.var_token)
    this.tokentabelle.set('var', ScannerToken.var_token)
    this.tokentabelle.set('falls', ScannerToken.falls_token)
    this.tokentabelle.set('dann', ScannerToken.dann_token)
    this.tokentabelle.set('sonstfalls', ScannerToken.sonstfalls_token)
    this.tokentabelle.set('sonst', ScannerToken.sonst_token)
    this.tokentabelle.set('endefalls', ScannerToken.endefalls_token)
    this.tokentabelle.set('wiederhole', ScannerToken.wiederhole_token)
    this.tokentabelle.set('solange', ScannerToken.solange_token)
    this.tokentabelle.set('endewiederhole', ScannerToken.endewiederhole_token)
    this.tokentabelle.set('bis', ScannerToken.bis_token)
    this.tokentabelle.set('zähle', ScannerToken.zähle_token)
    this.tokentabelle.set('von', ScannerToken.von_token)
    this.tokentabelle.set('schritt', ScannerToken.schritt_token)
    this.tokentabelle.set('endezähle', ScannerToken.endezähle_token)
    this.tokentabelle.set('für', ScannerToken.für_token)
    this.tokentabelle.set('alle', ScannerToken.alle_token)
    this.tokentabelle.set('jedes', ScannerToken.alle_token)
    this.tokentabelle.set('in', ScannerToken.in_token)
    this.tokentabelle.set('endefür', ScannerToken.endefür_token)
    this.tokentabelle.set('unterscheide', ScannerToken.unterscheide_token)
    this.tokentabelle.set('fall', ScannerToken.fall_token)
    this.tokentabelle.set(
      'endeunterscheide',
      ScannerToken.endeunterscheide_token
    )
    this.tokentabelle.set('und', ScannerToken.und)
    this.tokentabelle.set('oder', ScannerToken.oder)
    this.tokentabelle.set('nicht', ScannerToken.nicht)
    this.tokentabelle.set('FELD', ScannerToken.feld_token)

    this.tokentabelle.set('methode', ScannerToken.methoden_token)
    this.tokentabelle.set('endemethode', ScannerToken.endemethoden_token)
    this.tokentabelle.set('return', ScannerToken.return_token)
  }

  /**
   * Checks whether a word is reserved in the selected language mode.
   */
  BezeichnerTesten(name: string, erweitert: boolean): boolean {
    const token = this.tokentabelle.get(name)
    return (
      token !== undefined && (erweitert || token < ScannerToken.methoden_token)
    )
  }

  /**
   * Returns the token value associated with a reserved word.
   */
  TokenwertGeben(name: string): number | undefined {
    return this.tokentabelle.get(name)
  }
}

/**
 * Shared lookup table for pseudocode keywords.
 */
const tokenListe = new TextToken()

/**
 * Shared scanner state and recovery helpers for pseudocode parsers.
 */
class ParserPseudo {
  declare aktToken: any
  declare ausgabe: Codeablage
  declare bezeichner: Map<string, Bezeichner | BezeichnerKonstante>
  declare fehler: any
  declare programmname: string
  declare scanner: ScannerPeudo
  /**
   * Initializes shared parser state, built-in types, and boolean constants.
   */
  constructor(text: string, f: FehlerVerwaltung, erweitert: boolean) {
    this.ausgabe = new Codeablage()
    this.scanner = new ScannerPeudo(text, erweitert)
    this.fehler = f
    this.aktToken = this.scanner.NächstesToken()
    this.programmname = ''
    this.bezeichner = new Map()
    this.bezeichner.set(
      'GANZZAHL',
      new Bezeichner('GANZZAHL', Bezeichnerart.typ, new TypGanzzahl())
    )
    this.bezeichner.set(
      'WAHRHEITSWERT',
      new Bezeichner('WAHRHEITSWERT', Bezeichnerart.typ, new TypWahrheitswert())
    )
    this.bezeichner.set(
      'WAHR',
      new BezeichnerKonstante('WAHR', 1, new TypWahrheitswert())
    )
    this.bezeichner.set(
      'FALSCH',
      new BezeichnerKonstante('FALSCH', 0, new TypWahrheitswert())
    )
  }

  //public abstract String Parse();

  /**
   * Reports whether the current token closes the active statement block.
   */
  BlockendeTesten(): boolean {
    return (
      this.aktToken == ScannerToken.sonst_token ||
      this.aktToken == ScannerToken.sonstfalls_token ||
      this.aktToken == ScannerToken.endefalls_token ||
      this.aktToken == ScannerToken.endewiederhole_token ||
      this.aktToken == ScannerToken.endezähle_token ||
      this.aktToken == ScannerToken.bis_token ||
      this.aktToken == ScannerToken.fall_token ||
      this.aktToken == ScannerToken.endeunterscheide_token ||
      this.aktToken == ScannerToken.endefür_token ||
      this.aktToken == ScannerToken.endemethoden_token ||
      this.aktToken == ScannerToken.endeprogramm_token
    )
  }

  /**
   * Discards tokens through the end of the current source line.
   */
  SkipBisZeile(): void {
    while (
      this.aktToken != ScannerToken.zeile &&
      this.aktToken != ScannerToken.eof
    ) {
      this.aktToken = this.scanner.NächstesToken()
    }
  }
}

/**
 * Parses the simple pseudocode language and emits assembler instructions.
 */
export class ParserEinfach extends ParserPseudo {
  declare BlockendeTesten: any
  declare SkipBisZeile: any
  declare aktToken: any
  declare akthilfsplatz: number
  declare ausgabe: any
  declare bezeichner: any
  declare fehler: any
  declare hilfsStack: any
  declare hilfsbezeichner: Set<string>
  declare maxhilfsplatz: number
  declare programmname: any
  declare scanner: any
  /**
   * Creates a parser for the simple pseudocode syntax.
   */
  constructor(text: any, f: any) {
    super(text, f, false)
    this.akthilfsplatz = 0
    this.maxhilfsplatz = 0
    this.hilfsbezeichner = new Set()
    this.hilfsStack = []
  }

  /**
   * Parses the simple program and returns its generated assembler.
   */
  Parse(): string {
    this.Programm()
    this.VariableAusgeben()
    return this.ausgabe.AssemblerGeben()
  }

  /**
   * Resolves a name against temporary loop variables and declared identifiers.
   */
  BezeichnerSuchen(name: string): Bezeichner | null | undefined {
    for (let i = 0; i < this.hilfsStack.length; i += 1) {
      const vollername = this.hilfsStack[i].NamenGeben()
      const index = vollername.indexOf('$')
      if (name == vollername.slice(0, index)) {
        return this.hilfsStack[i]
      }
    }
    if (this.bezeichner.has(name)) {
      return this.bezeichner.get(name)
    }
    return null
  }

  /**
   * Parses the program header, declarations, and executable block.
   */
  Programm(): void {
    if (this.aktToken == ScannerToken.programm_token) {
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken == ScannerToken.bezeichner) {
        this.programmname = this.scanner.BezeichnerGeben()
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          'Bezeichner erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          'Neue Zeile erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      while (
        this.aktToken == ScannerToken.var_token ||
        this.aktToken == ScannerToken.zeile
      ) {
        if (this.aktToken == ScannerToken.var_token) {
          this.Variablenvereinbarung()
        } else {
          this.aktToken = this.scanner.NächstesToken()
        }
      }
      if (this.aktToken != ScannerToken.endeprogramm_token) {
        this.Block()
        if (this.aktToken != ScannerToken.endeprogramm_token) {
          this.fehler.FehlerEintragen(
            "'endeprogramm' erwartet",
            this.scanner.ZeileGeben(),
            this.scanner.PositionGeben()
          )
        }
      }
      if (this.aktToken == ScannerToken.endeprogramm_token) {
        this.aktToken = this.scanner.NächstesToken()
      }
      while (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken()
      }
      if (this.aktToken != ScannerToken.eof) {
        this.fehler.FehlerEintragen(
          'unzulässige Zeichen am Programmende',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
    } else {
      this.fehler.FehlerEintragen(
        "'programm' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    this.ausgabe.BefehlEintragen('HALT', '')
  }

  /**
   * Parses variable declarations and assigns storage to declared names.
   */
  Variablenvereinbarung(): void {
    let name
    let namen = []
    let typ = new TypGanzzahl()

    this.aktToken = this.scanner.NächstesToken() //Skip var // attribut
    if (this.aktToken != ScannerToken.bezeichner) {
      this.fehler.FehlerEintragen(
        'Bezeichner erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
      this.SkipBisZeile()
      this.aktToken = this.scanner.NächstesToken() //Skip '\n'
    } else {
      do {
        name = this.scanner.BezeichnerGeben()
        if (this.bezeichner.has(name) || namen.indexOf(name) != -1) {
          this.fehler.FehlerEintragen(
            'Bezeichner schon vereinbart',
            this.scanner.ZeileGeben(),
            this.scanner.PositionGeben()
          )
        } else {
          namen.push(name)
        }
        this.aktToken = this.scanner.NächstesToken()
        if (this.aktToken == ScannerToken.komma) {
          this.aktToken = this.scanner.NächstesToken() //Skip ','
        }
      } while (this.aktToken == ScannerToken.bezeichner)
      if (this.aktToken == ScannerToken.doppelpunkt) {
        this.aktToken = this.scanner.NächstesToken() //Skip ':'
        name = this.scanner.BezeichnerGeben()
        if (this.aktToken == ScannerToken.bezeichner) {
          if (
            !this.bezeichner.has(name) ||
            this.bezeichner.get(name).ArtGeben() != Bezeichnerart.typ
          ) {
            this.fehler.FehlerEintragen(
              'Typenbezeichner erwartet',
              this.scanner.ZeileGeben(),
              this.scanner.PositionGeben()
            )
          } else {
            typ = this.bezeichner.get(name).TypGeben()
          }
          this.aktToken = this.scanner.NächstesToken() //Skip Typ
        } else if (this.aktToken == ScannerToken.feld_token) {
          this.aktToken = this.scanner.NächstesToken()
          let elementtyp = new TypGanzzahl()
          let elementAnzahl = 10 //Dummywert
          if (this.aktToken == ScannerToken.kleiner) {
            this.aktToken = this.scanner.NächstesToken()
            if (this.aktToken == ScannerToken.bezeichner) {
              name = this.scanner.BezeichnerGeben()
              if (
                !this.bezeichner.has(name) ||
                this.bezeichner.get(name).ArtGeben() != Bezeichnerart.typ
              ) {
                this.fehler.FehlerEintragen(
                  'Typenbezeichner erwartet',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionGeben()
                )
              } else {
                elementtyp = this.bezeichner.get(name).TypGeben()
              }
              this.aktToken = this.scanner.NächstesToken()
              if (this.aktToken == ScannerToken.größer) {
                this.aktToken = this.scanner.NächstesToken()
                if (this.aktToken == ScannerToken.eckigeauf) {
                  this.aktToken = this.scanner.NächstesToken()
                  if (this.aktToken == ScannerToken.zahl) {
                    let zahl = this.scanner.ZahlGeben()
                    if (zahl > 0 && zahl <= 32767) {
                      elementAnzahl = zahl
                    } else {
                      this.fehler.FehlerEintragen(
                        'Die Elementanzahl muss größer 0 und kleiner als 32768 sein.',
                        this.scanner.ZeileGeben(),
                        this.scanner.PositionGeben()
                      )
                    }
                    this.aktToken = this.scanner.NächstesToken()
                    if (this.aktToken == ScannerToken.eckigezu) {
                      this.aktToken = this.scanner.NächstesToken()
                    } else {
                      this.fehler.FehlerEintragen(
                        "']' erwartet",
                        this.scanner.ZeileGeben(),
                        this.scanner.PositionGeben()
                      )
                      this.SkipBisZeile()
                    }
                  } else {
                    this.fehler.FehlerEintragen(
                      'Zahl erwartet',
                      this.scanner.ZeileGeben(),
                      this.scanner.PositionGeben()
                    )
                    this.SkipBisZeile()
                  }
                } else {
                  this.fehler.FehlerEintragen(
                    "'[' erwartet",
                    this.scanner.ZeileGeben(),
                    this.scanner.PositionGeben()
                  )
                  this.SkipBisZeile()
                }
              } else {
                this.fehler.FehlerEintragen(
                  "'>' erwartet",
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionGeben()
                )
                this.SkipBisZeile()
              }
            }
          } else {
            this.fehler.FehlerEintragen(
              "'<' erwartet",
              this.scanner.ZeileGeben(),
              this.scanner.PositionGeben()
            )
            this.SkipBisZeile()
          }
          typ = new TypFeld(elementAnzahl, elementtyp)
        } else {
          this.fehler.FehlerEintragen(
            'Typenbezeichner erwartet',
            this.scanner.ZeileGeben(),
            this.scanner.PositionGeben()
          )
          this.SkipBisZeile()
        }
        this.aktToken = this.scanner.NächstesToken() //Skip '\n'
      } else {
        this.fehler.FehlerEintragen(
          "':' erwartet",
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
        this.SkipBisZeile()
        this.aktToken = this.scanner.NächstesToken() //Skip '\n'
      }
    }
    for (const n of namen) {
      this.bezeichner.set(n, new Bezeichner(n, Bezeichnerart.variable, typ))
    }
  }

  /**
   * Parses statements until a token closes the current block.
   */
  Block(): void {
    while (!this.BlockendeTesten() && this.aktToken != ScannerToken.eof) {
      if (this.aktToken != ScannerToken.zeile) {
        this.ausgabe.MarkeEintragen('#Zeile ' + this.scanner.ZeileGeben())
      }
      if (this.aktToken == ScannerToken.bezeichner) {
        this.Zuweisung()
      } else if (this.aktToken == ScannerToken.falls_token) {
        this.BedingteAnweisung()
      } else if (this.aktToken == ScannerToken.wiederhole_token) {
        this.aktToken = this.scanner.NächstesToken()
        if (this.aktToken == ScannerToken.solange_token) {
          this.aktToken = this.scanner.NächstesToken()
          this.WiederholungEingang()
        } else {
          this.WiederholungEnde()
        }
      } else if (this.aktToken == ScannerToken.zähle_token) {
        this.WiederholungZaehl()
      } else if (this.aktToken == ScannerToken.für_token) {
        this.WiederholungAlle()
      } else if (this.aktToken == ScannerToken.unterscheide_token) {
        this.MehrfachAuswahl()
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken()
      } else if (!this.BlockendeTesten()) {
        this.fehler.FehlerEintragen(
          "'\n' erwartet",
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
        if (
          this.aktToken != ScannerToken.bezeichner &&
          this.aktToken != ScannerToken.falls_token &&
          this.aktToken != ScannerToken.wiederhole_token &&
          this.aktToken != ScannerToken.zähle_token
        ) {
          this.aktToken = this.scanner.NächstesToken() // Skip was auch immer
        }
      }
    }
  }

  /**
   * Parses an assignment statement and emits its machine operations.
   */
  Zuweisung(): void {
    let ergebnisName = this.scanner.BezeichnerGeben()
    this.aktToken = this.scanner.NächstesToken()
    let ergebnis = this.BezeichnerSuchen(ergebnisName)
    if (ergebnis == null) {
      this.fehler.FehlerEintragen(
        'Unbekannte Variable ' + ergebnisName,
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
      ergebnis = new Bezeichner(
        ergebnisName,
        Bezeichnerart.variable,
        this.aktToken == ScannerToken.eckigeauf
          ? new TypFeld(10, new TypGanzzahl())
          : new TypGanzzahl()
      )
    } else {
      if (ergebnis.ArtGeben() != Bezeichnerart.variable) {
        this.fehler.FehlerEintragen(
          'Variable erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
    }
    let res = new AttributVariable(
      this.ausgabe,
      ergebnis.TypGeben(),
      ergebnis.NamenGeben()
    )
    let indiziert = this.aktToken == ScannerToken.eckigeauf
    let elementtyp: TypenBeschreibung = new TypGanzzahl()

    if (indiziert) {
      const ergebnisTyp = ergebnis.TypGeben()
      if (!(ergebnisTyp instanceof TypFeld)) {
        this.fehler.FehlerEintragen(
          'Feld erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      } else {
        elementtyp = ergebnisTyp.ElementTypGeben()
      }
      this.aktToken = this.scanner.NächstesToken()
      let indexwert = this.Ausdruck()
      if (indexwert.TypGeben().TypGeben() != Typ.ganzzahl) {
        this.fehler.FehlerEintragen(
          'Ganze Zahl erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      indexwert.Laden()
      res.AdresseLaden(true)
      this.akthilfsplatz += 1
      if (this.akthilfsplatz > this.maxhilfsplatz) {
        this.maxhilfsplatz = this.akthilfsplatz
      }
      this.ausgabe.BefehlEintragen('STORE', 'hi$' + this.akthilfsplatz)
      res = new AttributVariable(
        this.ausgabe,
        ergebnis.TypGeben(),
        'hi$' + this.akthilfsplatz
      )
      if (this.aktToken == ScannerToken.eckigezu) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          "']' erwartet",
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
    }
    if (this.aktToken == ScannerToken.zuweisung) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        "'=' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
      if (this.aktToken == ScannerToken.gleich) //'=='
      {
        this.aktToken = this.scanner.NächstesToken()
      }
    }
    let wert = this.Ausdruck()
    let berechnungstyp = wert.TypGeben()
    if (indiziert) {
      wert.Laden()
      if (!elementtyp.TypIstGleich(berechnungstyp)) {
        this.fehler.FehlerEintragen(
          'Elementtyp erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      this.ausgabe.BefehlEintragen('STORE', '(hi$' + this.akthilfsplatz + ')')
      this.akthilfsplatz -= 1
    } else {
      if (res.TypGeben() instanceof TypFeld) {
        let resTyp = res.TypGeben()
        if (wert.TypGeben().TypGeben() != Typ.feld) {
          this.fehler.FehlerEintragen(
            'Feld erwartet',
            this.scanner.ZeileGeben(),
            this.scanner.PositionGeben()
          )
        } else {
          let wertTyp = wert.TypGeben()
          if (wertTyp.SpeicherbedarfGeben() != resTyp.SpeicherbedarfGeben()) {
            this.fehler.FehlerEintragen(
              'Die Felder müssen gleiche Länge haben',
              this.scanner.ZeileGeben(),
              this.scanner.PositionGeben()
            )
          } else if (wertTyp.TypGeben() != resTyp.TypGeben()) {
            this.fehler.FehlerEintragen(
              'Die Felder müssen gleichen Elementtyp haben',
              this.scanner.ZeileGeben(),
              this.scanner.PositionGeben()
            )
          }
        }
        if (resTyp.SpeicherbedarfGeben() == 1) {
          wert.Laden()
          this.ausgabe.BefehlEintragen('STORE', ergebnisName)
        } else {
          if (this.maxhilfsplatz < 2) {
            this.maxhilfsplatz = 2
          }
          wert.AdresseLaden(false)
          this.ausgabe.BefehlEintragen('STORE', 'hi$1')
          res.AdresseLaden(false)
          this.ausgabe.BefehlEintragen('STORE', 'hi$2')
          this.ausgabe.BefehlEintragen('LOAD', '(hi$1)')
          this.ausgabe.BefehlEintragen('STORE', '(hi$2)')
          for (let i = 2; i <= resTyp.SpeicherbedarfGeben(); i += 1) {
            this.ausgabe.BefehlEintragen('LOAD', 'hi$1')
            this.ausgabe.BefehlEintragen('ADDI', '1')
            this.ausgabe.BefehlEintragen('STORE', 'hi$1')
            this.ausgabe.BefehlEintragen('LOAD', 'hi$2')
            this.ausgabe.BefehlEintragen('ADDI', '1')
            this.ausgabe.BefehlEintragen('STORE', 'hi$2')
            this.ausgabe.BefehlEintragen('LOAD', '(hi$1)')
            this.ausgabe.BefehlEintragen('STORE', '(hi$2)')
          }
        }
      } else {
        wert.Laden()
        if (!ergebnis.TypGeben().TypIstGleich(berechnungstyp)) {
          this.fehler.FehlerEintragen(
            'gleiche Typen erwartet',
            this.scanner.ZeileGeben(),
            this.scanner.PositionGeben()
          )
        }
        this.ausgabe.BefehlEintragen('STORE', ergebnis.NamenGeben())
      }
    }
  }

  /**
   * Parses the lowest-precedence boolean expression.
   */
  Ausdruck(): Attribut {
    let vergleich = this.AusdruckUnd()
    if (this.aktToken == ScannerToken.oder) {
      if (vergleich.TypGeben().TypGeben() != Typ.wahrheitswert) {
        this.fehler.FehlerEintragen(
          'Wahrheitswert erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      let bedingung = AttributBedingung.BedingungErzeugen(
        vergleich,
        this.ausgabe
      )
      while (this.aktToken == ScannerToken.oder) {
        this.aktToken = this.scanner.NächstesToken()
        const andereListe = bedingung.SprunglisteFixierenundGeben(false) //linker Operand falsch
        vergleich = this.AusdruckUnd()
        if (vergleich.TypGeben().TypGeben() != Typ.wahrheitswert) {
          this.fehler.FehlerEintragen(
            'Wahrheitswert erwartet',
            this.scanner.ZeileGeben(),
            this.scanner.PositionGeben()
          )
        }
        bedingung = AttributBedingung.BedingungErzeugen(vergleich, this.ausgabe)
        bedingung.SprüngeAnfügen(true, andereListe) //Liste für wahr an rechten Operanden anfügen
      }
      return bedingung
    }
    return vergleich
  }

  /**
   * Parses a conjunction expression.
   */
  AusdruckUnd(): Attribut {
    let vergleich = this.AusdruckVergleich()
    if (this.aktToken == ScannerToken.und) {
      if (vergleich.TypGeben().TypGeben() != Typ.wahrheitswert) {
        this.fehler.FehlerEintragen(
          'Wahrheitswert erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      let bedingung = AttributBedingung.BedingungErzeugen(
        vergleich,
        this.ausgabe
      )
      while (this.aktToken == ScannerToken.und) {
        this.aktToken = this.scanner.NächstesToken()
        const andereListe = bedingung.SprunglisteFixierenundGeben(true) //linker Operand wahr
        vergleich = this.AusdruckVergleich()
        if (vergleich.TypGeben().TypGeben() != Typ.wahrheitswert) {
          this.fehler.FehlerEintragen(
            'Wahrheitswert erwartet',
            this.scanner.ZeileGeben(),
            this.scanner.PositionGeben()
          )
        }
        bedingung = AttributBedingung.BedingungErzeugen(vergleich, this.ausgabe)
        bedingung.SprüngeAnfügen(false, andereListe) //Liste für falsch an rechten Operanden anfügen
      }
      return bedingung
    }
    return vergleich
  }

  /**
   * Parses a comparison expression.
   */
  AusdruckVergleich(): Attribut {
    let ausdruck1 = this.AusdruckStrich()
    let operand = ''
    if (this.aktToken == ScannerToken.gleich) {
      operand = 'JMPZ'
    } else if (this.aktToken == ScannerToken.ungleich) {
      operand = 'JMPNZ'
    } else if (this.aktToken == ScannerToken.kleiner) {
      operand = 'JMPN'
    } else if (this.aktToken == ScannerToken.kleinergleich) {
      operand = 'JMPNP'
    } else if (this.aktToken == ScannerToken.größer) {
      operand = 'JMPP'
    } else if (this.aktToken == ScannerToken.größergleich) {
      operand = 'JMPNN'
    } else {
      return ausdruck1
    }
    let benutzt = 0
    if (ausdruck1 instanceof AttributGeladen) {
      this.akthilfsplatz += 1
      if (this.akthilfsplatz > this.maxhilfsplatz) {
        this.maxhilfsplatz = this.akthilfsplatz
      }
      this.ausgabe.BefehlEintragen('STORE', 'hi$' + this.akthilfsplatz)
      ausdruck1 = new AttributVariable(
        this.ausgabe,
        ausdruck1.TypGeben(),
        'hi$' + this.akthilfsplatz
      )
      benutzt = 1
    }
    this.aktToken = this.scanner.NächstesToken()
    let ausdruck2 = this.AusdruckStrich()
    if (
      ausdruck1.TypGeben().TypGeben() != Typ.ganzzahl &&
      ausdruck1.TypGeben().TypGeben() != Typ.wahrheitswert
    ) {
      this.fehler.FehlerEintragen(
        'Vergleiche nur für ganze Zahlen oder Wahrheitswerte erlaubt',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    } else if (!ausdruck1.TypGeben().TypIstGleich(ausdruck2.TypGeben())) {
      this.fehler.FehlerEintragen(
        'gleiche Typen erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    if (ausdruck2 instanceof AttributBedingung) {
      ausdruck2.Laden()
      ausdruck2 = new AttributGeladen(this.ausgabe, ausdruck2.TypGeben())
    }
    if (ausdruck2 instanceof AttributGeladen) {
      this.akthilfsplatz += 1
      if (this.akthilfsplatz > this.maxhilfsplatz) {
        this.maxhilfsplatz = this.akthilfsplatz
      }
      this.ausgabe.BefehlEintragen('STORE', 'hi$' + this.akthilfsplatz)
      ausdruck2 = new AttributVariable(
        this.ausgabe,
        ausdruck2.TypGeben(),
        'hi$' + this.akthilfsplatz
      )
      benutzt += 1
    }
    ausdruck1.Laden()
    ausdruck2.Operation('CMP')
    this.akthilfsplatz -= benutzt
    this.ausgabe.BefehlEintragen(operand, 'M$')
    ausdruck1 = new AttributBedingung(
      this.ausgabe,
      this.ausgabe.CodepositionGeben()
    )
    return ausdruck1
  }

  /**
   * Parses addition and subtraction expressions.
   */
  AusdruckStrich(): Attribut {
    let summand1 = this.AusdruckPunkt()
    while (
      this.aktToken == ScannerToken.plus ||
      this.aktToken == ScannerToken.minus
    ) {
      let operand = ''
      if (this.aktToken == ScannerToken.plus) {
        operand = 'ADD'
      } else if (this.aktToken == ScannerToken.minus) {
        operand = 'SUB'
      }
      let benutzt = 0
      if (summand1 instanceof AttributGeladen) {
        this.akthilfsplatz += 1
        if (this.akthilfsplatz > this.maxhilfsplatz) {
          this.maxhilfsplatz = this.akthilfsplatz
        }
        this.ausgabe.BefehlEintragen('STORE', 'hi$' + this.akthilfsplatz)
        summand1 = new AttributVariable(
          this.ausgabe,
          summand1.TypGeben(),
          'hi$' + this.akthilfsplatz
        )
        benutzt = 1
      }
      this.aktToken = this.scanner.NächstesToken()
      let summand2 = this.AusdruckPunkt()
      if (
        summand2.TypGeben().TypGeben() != Typ.ganzzahl ||
        summand1.TypGeben().TypGeben() != Typ.ganzzahl
      ) {
        this.fehler.FehlerEintragen(
          "'+' und '-' nur für ganze Zahlen möglich",
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      if (
        summand2 instanceof AttributGeladen &&
        operand == 'ADD'
      ) // Abkürzung bei Kommutativität
      {
        summand1.Operation(operand)
      } else {
        if (summand2 instanceof AttributGeladen) {
          this.akthilfsplatz += 1
          if (this.akthilfsplatz > this.maxhilfsplatz) {
            this.maxhilfsplatz = this.akthilfsplatz
          }
          this.ausgabe.BefehlEintragen('STORE', 'hi$' + this.akthilfsplatz)
          summand2 = new AttributVariable(
            this.ausgabe,
            summand2.TypGeben(),
            'hi$' + this.akthilfsplatz
          )
          benutzt += 1
        }
        summand1.Laden()
        summand2.Operation(operand)
      }
      summand1 = new AttributGeladen(this.ausgabe, summand1.TypGeben())
      this.akthilfsplatz -= benutzt
    }
    return summand1
  }

  /**
   * Parses multiplication, division, and remainder expressions.
   */
  AusdruckPunkt(): Attribut {
    let faktor1 = this.Faktor()
    while (
      this.aktToken == ScannerToken.mal ||
      this.aktToken == ScannerToken.geteilt ||
      this.aktToken == ScannerToken.rest
    ) {
      let operand = ''
      if (this.aktToken == ScannerToken.mal) {
        operand = 'MUL'
      } else if (this.aktToken == ScannerToken.geteilt) {
        operand = 'DIV'
      } else if (this.aktToken == ScannerToken.rest) {
        operand = 'MOD'
      }
      let benutzt = 0
      if (faktor1 instanceof AttributGeladen) {
        this.akthilfsplatz += 1
        if (this.akthilfsplatz > this.maxhilfsplatz) {
          this.maxhilfsplatz = this.akthilfsplatz
        }
        this.ausgabe.BefehlEintragen('STORE', 'hi$' + this.akthilfsplatz)
        faktor1 = new AttributVariable(
          this.ausgabe,
          faktor1.TypGeben(),
          'hi$' + this.akthilfsplatz
        )
        benutzt = 1
      }
      this.aktToken = this.scanner.NächstesToken()
      let faktor2 = this.Faktor()
      if (
        faktor1.TypGeben().TypGeben() != Typ.ganzzahl ||
        faktor1.TypGeben().TypGeben() != Typ.ganzzahl
      ) {
        this.fehler.FehlerEintragen(
          "'*', '/' und '%' nur für ganze Zahlen möglich",
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      if (
        faktor2 instanceof AttributGeladen &&
        operand == 'MUL'
      ) // Abkürzung bei Kommutativität
      {
        faktor1.Operation(operand)
      } else {
        if (faktor2 instanceof AttributGeladen) {
          this.akthilfsplatz += 1
          if (this.akthilfsplatz > this.maxhilfsplatz) {
            this.maxhilfsplatz = this.akthilfsplatz
          }
          this.ausgabe.BefehlEintragen('STORE', 'hi$' + this.akthilfsplatz)
          faktor2 = new AttributVariable(
            this.ausgabe,
            faktor2.TypGeben(),
            'hi$' + this.akthilfsplatz
          )
          benutzt += 1
        }
        faktor1.Laden()
        faktor2.Operation(operand)
      }
      faktor1 = new AttributGeladen(this.ausgabe, new TypGanzzahl())
      this.akthilfsplatz -= benutzt
    }
    return faktor1
  }

  /**
   * Parses a literal, identifier, grouped expression, or unary expression.
   */
  Faktor(): Attribut {
    let ergebnis
    if (this.aktToken == ScannerToken.bezeichner) {
      let name = this.scanner.BezeichnerGeben()
      let typ = new TypGanzzahl()
      let bez = this.BezeichnerSuchen(name)
      if (bez == null) {
        this.fehler.FehlerEintragen(
          'Unbekannter Bezeichner ' + name,
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      } else {
        if (
          bez.ArtGeben() == Bezeichnerart.variable ||
          bez.ArtGeben() == Bezeichnerart.konstante
        ) {
          typ = bez.TypGeben()
        } else {
          this.fehler.FehlerEintragen(
            'Variablenbezeichner oder Konstantenbezeichner erwartet: ' + name,
            this.scanner.ZeileGeben(),
            this.scanner.PositionGeben()
          )
        }
      }
      if (bez == null) {
        ergebnis = new AttributVariable(this.ausgabe, typ, name)
      } else {
        if (bez instanceof BezeichnerKonstante) {
          ergebnis = new AttributKonstante(this.ausgabe, typ, bez.WertGeben())
        } else {
          ergebnis = new AttributVariable(this.ausgabe, typ, bez.NamenGeben())
        }
      }
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken == ScannerToken.eckigeauf) {
        if (typ instanceof TypFeld) {
          typ = typ.ElementTypGeben()
        } else {
          typ = new TypGanzzahl()
          this.fehler.FehlerEintragen(
            'Feldbezeichner erwartet',
            this.scanner.ZeileGeben(),
            this.scanner.PositionGeben()
          )
        }
        this.aktToken = this.scanner.NächstesToken()
        let index = this.Ausdruck()
        if (this.aktToken == ScannerToken.eckigezu) {
          this.aktToken = this.scanner.NächstesToken()
        } else {
          this.fehler.FehlerEintragen(
            "']' erwartet",
            this.scanner.ZeileGeben(),
            this.scanner.PositionGeben()
          )
          if (!this.BlockendeTesten() && this.aktToken != ScannerToken.zeile) {
            this.aktToken = this.scanner.NächstesToken() // Skip, um die Quelle abzuarbeiten.
          }
        }
        index.Laden()
        ergebnis.AdresseLaden(true)
        this.akthilfsplatz += 1
        if (this.akthilfsplatz > this.maxhilfsplatz) {
          this.maxhilfsplatz = this.akthilfsplatz
        }
        this.ausgabe.BefehlEintragen('STORE', 'hi$' + this.akthilfsplatz)
        this.ausgabe.BefehlEintragen('LOAD', '(hi$' + this.akthilfsplatz + ')')
        this.akthilfsplatz -= 1
        ergebnis = new AttributGeladen(this.ausgabe, typ)
      }
    } else if (this.aktToken == ScannerToken.zahl) {
      ergebnis = new AttributKonstante(
        this.ausgabe,
        new TypGanzzahl(),
        this.scanner.ZahlGeben()
      )
      this.aktToken = this.scanner.NächstesToken()
    } else if (this.aktToken == ScannerToken.klammerauf) {
      this.aktToken = this.scanner.NächstesToken()
      ergebnis = this.Ausdruck()
      if (this.aktToken == ScannerToken.klammerzu) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          "')' erwartet",
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
        if (!this.BlockendeTesten() && this.aktToken != ScannerToken.zeile) {
          this.aktToken = this.scanner.NächstesToken() // Skip, um die Quelle abzuarbeiten.
        }
      }
    } else if (this.aktToken == ScannerToken.nicht) {
      this.aktToken = this.scanner.NächstesToken()
      ergebnis = this.Faktor()
      if (ergebnis.TypGeben().TypGeben() != Typ.wahrheitswert) {
        this.fehler.FehlerEintragen(
          'Wahrheitswert erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      if (ergebnis instanceof AttributBedingung) {
        ergebnis.SprüngeVertauschen()
      } else {
        ergebnis.Laden()
        this.ausgabe.BefehlEintragen('ADDI', '1')
        this.ausgabe.BefehlEintragen('MODI', '2')
        ergebnis = new AttributGeladen(this.ausgabe, new TypWahrheitswert())
      }
    } else if (this.aktToken == ScannerToken.plus) {
      this.aktToken = this.scanner.NächstesToken()
      ergebnis = this.Faktor()
      if (ergebnis.TypGeben().TypGeben() != Typ.ganzzahl) {
        this.fehler.FehlerEintragen(
          'Ganze Zahl erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
    } else if (this.aktToken == ScannerToken.minus) {
      this.aktToken = this.scanner.NächstesToken()
      ergebnis = this.Faktor()
      if (ergebnis.TypGeben().TypGeben() != Typ.ganzzahl) {
        this.fehler.FehlerEintragen(
          'Ganze Zahl erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      let benutzt = 0
      if (ergebnis instanceof AttributGeladen) {
        this.akthilfsplatz += 1
        if (this.akthilfsplatz > this.maxhilfsplatz) {
          this.maxhilfsplatz = this.akthilfsplatz
        }
        this.ausgabe.BefehlEintragen('STORE', 'hi$' + this.akthilfsplatz)
        ergebnis = new AttributVariable(
          this.ausgabe,
          ergebnis.TypGeben(),
          'hi$' + this.akthilfsplatz
        )
        benutzt = 1
      }
      this.ausgabe.BefehlEintragen('LOADI', '0')
      ergebnis.Operation('SUB')
      ergebnis = new AttributGeladen(this.ausgabe, ergebnis.TypGeben())
      this.akthilfsplatz -= benutzt
    } else {
      this.fehler.FehlerEintragen(
        "Bezeichner, Zahl 'nicht' oder '(' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
      ergebnis = new AttributKonstante(this.ausgabe, new TypGanzzahl(), 0)
      if (!this.BlockendeTesten()) {
        this.aktToken = this.scanner.NächstesToken() // Skip, um die Quelle abzuarbeiten.
      }
    }
    return ergebnis
  }

  /**
   * Parses a conditional statement and emits its branch structure.
   */
  BedingteAnweisung(): void {
    let markeEnde = this.ausgabe.MarkennummerGeben()
    this.aktToken = this.scanner.NächstesToken() // Skip falls
    let bedingung = this.Ausdruck()
    if (bedingung.TypGeben().TypGeben() != Typ.wahrheitswert) {
      this.fehler.FehlerEintragen(
        'Wahrheitswert erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    let bed = AttributBedingung.BedingungErzeugen(bedingung, this.ausgabe)
    let weiter = bed.SprunglisteFixierenundGeben(true)
    if (this.aktToken == ScannerToken.dann_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        "'dann' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.FehlerEintragen(
        'Zeilenwechsel erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    this.Block()
    if (
      this.aktToken == ScannerToken.sonstfalls_token ||
      this.aktToken == ScannerToken.sonst_token
    ) {
      this.ausgabe.BefehlEintragen('JMP', 'M$' + markeEnde) //Hinter den Rest des Statements springen
    }
    while (this.aktToken == ScannerToken.sonstfalls_token) {
      bed.SprüngeFixieren(weiter)
      this.aktToken = this.scanner.NächstesToken() // Skip sonstfalls
      bedingung = this.Ausdruck()
      if (bedingung.TypGeben().TypGeben() != Typ.wahrheitswert) {
        this.fehler.FehlerEintragen(
          'Wahrheitswert erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      bed = AttributBedingung.BedingungErzeugen(bedingung, this.ausgabe)
      weiter = bed.SprunglisteFixierenundGeben(true)
      if (this.aktToken == ScannerToken.dann_token) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          "'dann' erwartet",
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
      } else {
        this.fehler.FehlerEintragen(
          'Zeilenwechsel erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      this.Block()
      if (
        this.aktToken == ScannerToken.sonstfalls_token ||
        this.aktToken == ScannerToken.sonst_token
      ) {
        this.ausgabe.BefehlEintragen('JMP', 'M$' + markeEnde) //Hinter den Rest des Statements springen
      }
    }
    bed.SprüngeFixieren(weiter)
    if (this.aktToken == ScannerToken.sonst_token) {
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
      } else {
        this.fehler.FehlerEintragen(
          'Zeilenwechsel erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      this.Block()
    }
    this.ausgabe.MarkeEintragen('M$' + markeEnde)
    if (this.aktToken != ScannerToken.endefalls_token) {
      this.fehler.FehlerEintragen(
        "'endefalls' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    this.aktToken = this.scanner.NächstesToken()
  }

  /**
   * Parses a selection statement and emits its alternatives.
   */
  MehrfachAuswahl(): void {
    let minLabel = Number.MAX_SAFE_INTEGER
    let maxLabel = Number.MIN_SAFE_INTEGER
    let endeMarke = this.ausgabe.MarkennummerGeben()
    let sonstMarke = this.ausgabe.MarkennummerGeben()
    let tabellenMarke = this.ausgabe.MarkennummerGeben()
    let tabelle = new Map()
    let minLabelIndex
    let maxLabelIndex

    this.aktToken = this.scanner.NächstesToken() //Skip unterscheide
    let selektor = this.Ausdruck()
    if (selektor.TypGeben().TypGeben() != Typ.ganzzahl) {
      this.fehler.FehlerEintragen(
        'ganze Zahl erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip unterscheide
    } else {
      this.fehler.FehlerEintragen(
        'Zeilenwechsel erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    selektor.Laden()
    this.ausgabe.BefehlEintragen('CMPI', '0') //Hier wird maxLabel ergänzt
    maxLabelIndex = this.ausgabe.CodepositionGeben()
    this.ausgabe.BefehlEintragen('JMPP', 'M$' + sonstMarke) //Wert größer als der größte Auswahlwert
    this.ausgabe.BefehlEintragen('SUBI', '0') //Hier wird minLabel ergänzt
    minLabelIndex = this.ausgabe.CodepositionGeben()
    this.ausgabe.BefehlEintragen('JMPN', 'M$' + sonstMarke) //Wert kleiner als der kleinste Auswahlwert
    this.ausgabe.BefehlEintragen('ADDI', 'M$' + tabellenMarke) //Adresse des Sprungziels
    this.akthilfsplatz += 1
    if (this.akthilfsplatz > this.maxhilfsplatz) {
      this.maxhilfsplatz = this.akthilfsplatz
    }
    this.ausgabe.BefehlEintragen('STORE', 'hi$' + this.akthilfsplatz)
    this.ausgabe.BefehlEintragen('LOAD', '(hi$' + this.akthilfsplatz + ')') //Adresse laden
    this.ausgabe.BefehlEintragen('STORE', 'hi$' + this.akthilfsplatz)
    this.ausgabe.BefehlEintragen('JMP', '(hi$' + this.akthilfsplatz + ')') //Zum selektierten Fall springen
    this.akthilfsplatz -= 1
    while (this.aktToken == ScannerToken.fall_token) {
      this.aktToken = this.scanner.NächstesToken() //Skip fall
      let fallMarke = 'M$' + this.ausgabe.MarkennummerGeben()
      let zahl = 0
      if (this.aktToken == ScannerToken.zahl) {
        zahl = this.scanner.ZahlGeben()
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          'Zahl erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      if (tabelle.has(zahl)) {
        this.fehler.FehlerEintragen(
          'Auswahlwert darf nicht doppelt vorkommen',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      } else {
        tabelle.set(zahl, fallMarke)
      }
      if (zahl < minLabel) {
        minLabel = zahl
      }
      if (zahl > maxLabel) {
        maxLabel = zahl
      }
      while (this.aktToken == ScannerToken.komma) {
        this.aktToken = this.scanner.NächstesToken()
        zahl = 0
        if (this.aktToken == ScannerToken.zahl) {
          zahl = this.scanner.ZahlGeben()
          this.aktToken = this.scanner.NächstesToken()
        } else {
          this.fehler.FehlerEintragen(
            'Zahl erwartet',
            this.scanner.ZeileGeben(),
            this.scanner.PositionGeben()
          )
        }
        if (tabelle.has(zahl)) {
          this.fehler.FehlerEintragen(
            'Auswahlwert darf nicht doppelt vorkommen',
            this.scanner.ZeileGeben(),
            this.scanner.PositionGeben()
          )
        } else {
          tabelle.set(zahl, fallMarke)
        }
        if (zahl < minLabel) {
          minLabel = zahl
        }
        if (zahl > maxLabel) {
          maxLabel = zahl
        }
      }
      if (this.aktToken == ScannerToken.doppelpunkt) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          "':' erwartet",
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken() //Skip unterscheide
      } else {
        this.fehler.FehlerEintragen(
          'Zeilenwechsel erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      this.ausgabe.MarkeEintragen(fallMarke)
      this.Block()
      this.ausgabe.BefehlEintragen('JMP', 'M$' + endeMarke)
    }
    this.ausgabe.MarkeEintragen('M$' + sonstMarke)
    if (this.aktToken == ScannerToken.sonst_token) {
      this.aktToken = this.scanner.NächstesToken() //Skip sonst
      if (this.aktToken == ScannerToken.doppelpunkt) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          "':' erwartet",
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
      } else {
        this.fehler.FehlerEintragen(
          'Zeilenwechsel erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      this.Block()
    }
    this.ausgabe.BefehlEintragen('JMP', 'M$' + endeMarke)
    if (this.aktToken != ScannerToken.endeunterscheide_token) {
      this.fehler.FehlerEintragen(
        "'endeunterscheide' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    this.aktToken = this.scanner.NächstesToken() //Skip Blockende

    this.ausgabe.AdressteilSetzen(maxLabelIndex, '' + maxLabel)
    this.ausgabe.AdressteilSetzen(minLabelIndex, '' + minLabel)
    /* Tabelle aufbauen */
    this.ausgabe.MarkeEintragen('M$' + tabellenMarke)
    if (minLabel <= maxLabel) // Es gibt mindestens 1 fall-Statement
    {
      for (let i = minLabel; i <= maxLabel; i += 1) {
        if (tabelle.has(i)) {
          this.ausgabe.BefehlEintragen('WORD', tabelle.get(i))
        } else {
          this.ausgabe.BefehlEintragen('WORD', 'M$' + sonstMarke)
        }
      }
    } else // Es gibt nur sonst
    {
      this.ausgabe.BefehlEintragen('WORD', 'M$' + sonstMarke)
    }
    this.ausgabe.MarkeEintragen('M$' + endeMarke)
  }

  /**
   * Parses a condition-first loop and emits its loop-back branches.
   */
  WiederholungEingang(): void {
    let markeStart = this.ausgabe.MarkennummerGeben()
    this.ausgabe.MarkeEintragen('M$' + markeStart)
    let bedingung = this.Ausdruck()
    if (bedingung.TypGeben().TypGeben() != Typ.wahrheitswert) {
      this.fehler.FehlerEintragen(
        'Wahrheitswert erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    let bed = AttributBedingung.BedingungErzeugen(bedingung, this.ausgabe)
    const raus = bed.SprunglisteFixierenundGeben(true)
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.FehlerEintragen(
        'Zeilenwechsel erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    this.Block()
    this.ausgabe.BefehlEintragen('JMP', 'M$' + markeStart)
    bed.SprüngeFixieren(raus)
    if (this.aktToken != ScannerToken.endewiederhole_token) {
      this.fehler.FehlerEintragen(
        "'endewiederhole' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    if (this.BlockendeTesten()) // sonst eof
    {
      this.aktToken = this.scanner.NächstesToken()
    }
  }

  /**
   * Parses a condition-last loop and emits its loop-back branches.
   */
  WiederholungEnde(): void {
    let markeStart = this.ausgabe.MarkennummerGeben()
    this.ausgabe.MarkeEintragen('M$' + markeStart)
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.FehlerEintragen(
        'Zeilenwechsel erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    this.Block()
    if (this.aktToken == ScannerToken.bis_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        "'bis' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    let bedingung = this.Ausdruck()
    if (bedingung.TypGeben().TypGeben() != Typ.wahrheitswert) {
      this.fehler.FehlerEintragen(
        'Wahrheitswert erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    let bed = AttributBedingung.BedingungErzeugen(bedingung, this.ausgabe)
    const weiter = bed.SprunglisteFixierenundGeben(true)
    bed.SprüngeFixierenAnMarke(weiter, markeStart)
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.FehlerEintragen(
        'Zeilenwechsel erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
  }

  /**
   * Parses a counted loop and emits its initialization and iteration logic.
   */
  WiederholungZaehl(): void {
    const markeStart = this.ausgabe.MarkennummerGeben()
    const markeEnde = this.ausgabe.MarkennummerGeben()
    let schritt
    let zählerName
    this.akthilfsplatz += 1
    if (this.akthilfsplatz > this.maxhilfsplatz) {
      this.maxhilfsplatz = this.akthilfsplatz
    }
    const endwert = 'hi$' + this.akthilfsplatz
    this.aktToken = this.scanner.NächstesToken() // Skip zähle
    if (this.aktToken == ScannerToken.bezeichner) {
      zählerName =
        this.scanner.BezeichnerGeben() + '$' + (this.hilfsStack.length + 1)
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        'Bezeichner erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
      zählerName = 'dummy'
    }
    if (this.aktToken == ScannerToken.von_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        "'von' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    let wert = this.Ausdruck()
    if (wert.TypGeben().TypGeben() != Typ.ganzzahl) {
      this.fehler.FehlerEintragen(
        'ganze Zahl erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    wert.Laden()
    this.ausgabe.BefehlEintragen('STORE', zählerName)
    if (this.aktToken == ScannerToken.bis_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        "'bis' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    wert = this.Ausdruck()
    if (wert.TypGeben().TypGeben() != Typ.ganzzahl) {
      this.fehler.FehlerEintragen(
        'ganze Zahl erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    wert.Laden()
    this.ausgabe.BefehlEintragen('STORE', endwert)
    if (this.aktToken == ScannerToken.schritt_token) {
      this.aktToken = this.scanner.NächstesToken()
      let negativ = false
      if (this.aktToken == ScannerToken.plus) {
        this.aktToken = this.scanner.NächstesToken()
      } else if (this.aktToken == ScannerToken.minus) {
        this.aktToken = this.scanner.NächstesToken()
        negativ = true
      }
      if (this.aktToken == ScannerToken.zahl) {
        schritt = this.scanner.ZahlGeben()
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          'Zahl erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
        schritt = 1
      }
      if (negativ) {
        schritt = -schritt
      }
      if (schritt == 0) {
        this.fehler.FehlerEintragen(
          'Die Schrittweite darf nicht 0 sein',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
        schritt = 1
      }
    } else {
      schritt = 1
    }
    this.hilfsStack.unshift(
      new Bezeichner(zählerName, Bezeichnerart.konstante, new TypGanzzahl())
    )
    this.hilfsbezeichner.add(zählerName)
    this.ausgabe.MarkeEintragen('M$' + markeStart)
    this.ausgabe.BefehlEintragen('LOAD', zählerName)
    this.ausgabe.BefehlEintragen('CMP', endwert)
    if (schritt > 0) {
      this.ausgabe.BefehlEintragen('JMPP', 'M$' + markeEnde)
    } else {
      this.ausgabe.BefehlEintragen('JMPN', 'M$' + markeEnde)
    }
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.FehlerEintragen(
        'Zeilenwechsel erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    this.Block()
    this.ausgabe.BefehlEintragen('LOAD', zählerName)
    this.ausgabe.BefehlEintragen('ADDI', '' + schritt)
    this.ausgabe.BefehlEintragen('JMPV', 'M$' + markeEnde)
    this.ausgabe.BefehlEintragen('STORE', zählerName)
    this.ausgabe.BefehlEintragen('JMP', 'M$' + markeStart)
    this.ausgabe.MarkeEintragen('M$' + markeEnde)
    if (this.aktToken != ScannerToken.endezähle_token) {
      this.fehler.FehlerEintragen(
        "'endezähle' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    this.aktToken = this.scanner.NächstesToken()
    this.akthilfsplatz -= 1
    this.hilfsStack.shift()
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.FehlerEintragen(
        'Zeilenwechsel erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
  }

  /**
   * Parses a loop that iterates over all elements in an array.
   */
  WiederholungAlle(): void {
    const markeStart = this.ausgabe.MarkennummerGeben()
    const markeEnde = this.ausgabe.MarkennummerGeben()
    let elementName
    let typ: TypFeld
    this.akthilfsplatz += 1
    if (this.akthilfsplatz > this.maxhilfsplatz) {
      this.maxhilfsplatz = this.akthilfsplatz
    }
    const zählerName = 'hi$' + this.akthilfsplatz

    this.aktToken = this.scanner.NächstesToken() // Skip für
    if (this.aktToken == ScannerToken.alle_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        "'alle' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    if (this.aktToken == ScannerToken.bezeichner) {
      elementName =
        this.scanner.BezeichnerGeben() + '$' + (this.hilfsStack.length + 1)
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        'Bezeichner erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
      elementName = 'dummy'
    }
    if (this.aktToken == ScannerToken.in_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        "'in' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    let wert = this.Ausdruck()
    const wertTyp = wert.TypGeben()
    if (wertTyp instanceof TypFeld) {
      typ = wertTyp
    } else {
      this.fehler.FehlerEintragen(
        'Feld erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
      typ = new TypFeld(10, new TypGanzzahl())
    }
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.FehlerEintragen(
        'Zeilenwechsel erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    this.hilfsStack.unshift(
      new Bezeichner(
        elementName,
        Bezeichnerart.konstante,
        typ.ElementTypGeben()
      )
    )
    this.hilfsbezeichner.add(elementName)
    this.ausgabe.BefehlEintragen('LOADI', '0')
    this.ausgabe.BefehlEintragen('STORE', zählerName)
    this.ausgabe.MarkeEintragen('M$' + markeStart)
    this.ausgabe.BefehlEintragen('LOAD', zählerName)
    this.ausgabe.BefehlEintragen('CMPI', '' + (typ.SpeicherbedarfGeben() - 1))
    this.ausgabe.BefehlEintragen('JMPP', 'M$' + markeEnde)
    this.ausgabe.BefehlEintragen('LOAD', zählerName)
    wert.AdresseLaden(true)
    this.akthilfsplatz += 1
    if (this.akthilfsplatz > this.maxhilfsplatz) {
      this.maxhilfsplatz = this.akthilfsplatz
    }
    this.ausgabe.BefehlEintragen('STORE', 'hi$' + this.akthilfsplatz)
    this.ausgabe.BefehlEintragen('LOAD', '(hi$' + this.akthilfsplatz + ')')
    this.ausgabe.BefehlEintragen('STORE', elementName)
    this.akthilfsplatz -= 1
    this.Block()
    this.ausgabe.BefehlEintragen('LOAD', zählerName)
    this.ausgabe.BefehlEintragen('ADDI', '1')
    this.ausgabe.BefehlEintragen('JMPV', 'M$' + markeEnde)
    this.ausgabe.BefehlEintragen('STORE', zählerName)
    this.ausgabe.BefehlEintragen('JMP', 'M$' + markeStart)
    this.ausgabe.MarkeEintragen('M$' + markeEnde)
    if (this.aktToken != ScannerToken.endefür_token) {
      this.fehler.FehlerEintragen(
        "'endefür' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    this.aktToken = this.scanner.NächstesToken()
    this.akthilfsplatz -= 1
    this.hilfsStack.shift()
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.FehlerEintragen(
        'Zeilenwechsel erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
  }

  /**
   * Emits storage for declared variables after statement parsing completes.
   */
  VariableAusgeben(): void {
    for (let bez of this.bezeichner.values()) {
      if (bez.ArtGeben() == Bezeichnerart.variable) {
        this.ausgabe.MarkeUndBefehlEintragen(bez.NamenGeben(), 'WORD', '0')
        if (bez.TypGeben().SpeicherbedarfGeben() > 1) {
          for (let i = 2; i <= bez.TypGeben().SpeicherbedarfGeben(); i += 1) {
            this.ausgabe.BefehlEintragen('WORD', '0')
          }
        }
      }
    }
    for (let i = 1; i <= this.maxhilfsplatz; i++) {
      this.ausgabe.MarkeUndBefehlEintragen('hi$' + i, 'WORD', '0')
    }
    for (let name of this.hilfsbezeichner) {
      this.ausgabe.MarkeUndBefehlEintragen(name, 'WORD', '0')
    }
  }
}

/**
 * Base representation of an expression with its source position.
 */
class Ausdruck {
  declare dateiPosition: any
  /**
   * Stores the source position associated with this expression.
   */
  constructor(dateiPosition: any) {
    this.dateiPosition = dateiPosition
  }

  /**
   * Returns the expression's source position.
   */
  DateiPositionGeben(): number {
    return this.dateiPosition
  }

  /**
   * Evaluates this expression node during code generation.
   */
  Abarbeiten(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any
  ): Attribut | null {
    return null
  }
}

/**
 * Represents a function or method call used as an expression.
 */
class AufrufAusdruck extends Ausdruck {
  declare dateiPosition: any
  declare methodenName: any
  declare parameter: any
  /**
   * Creates an expression node for a call and its argument expressions.
   */
  constructor(dateiPosition: any, methodenName: any, parameter: any[]) {
    super(dateiPosition)
    this.methodenName = methodenName
    this.parameter = parameter
  }

  /**
   * Generates code for the call and leaves its result in the accumulator.
   */
  Abarbeiten(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any
  ): AttributGeladen {
    return this.Abarbeiten2(ausgabe, stack, global, lokal, hilfsStack, f, null)
  }

  /**
   * Generates a call, optionally writing an array result to a supplied target.
   */
  Abarbeiten2(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any,
    ergebnisfeld:
      | AttributGeladen
      | AttributKonstante
      | AttributVariable
      | AttributStack
      | null
  ): AttributGeladen {
    let methode = null
    if (!global.has(this.methodenName)) {
      f.FehlerEintragen(
        'Unbekannter Bezeichner ' + this.methodenName,
        this.dateiPosition
      )
    } else if (global.get(this.methodenName) instanceof BezeichnerMethode) {
      methode = global.get(this.methodenName)
    } else {
      f.FehlerEintragen('Methodenbezeichner erwartet', this.dateiPosition)
    }
    if (methode != null) {
      let resTyp = methode.TypGeben()
      let formaleParameter = methode.ParameterlisteGeben()
      if (formaleParameter.length != this.parameter.length) {
        f.FehlerEintragen(
          'Anzahl formaler und aktueller Parameter unterschiedlich',
          this.dateiPosition
        )
      }
      if (resTyp.TypGeben() == Typ.leer) {
        f.FehlerEintragen('Methode muss Ergebnis haben', this.dateiPosition)
        resTyp = new TypGanzzahl()
      }
      const offsetStart = stack.OffsetGeben()
      for (let nummer = 0; nummer < this.parameter.length; nummer += 1) {
        if (nummer >= formaleParameter.length) {
          this.parameter[nummer].Abarbeiten(
            ausgabe,
            stack,
            global,
            lokal,
            hilfsStack,
            f
          ) // Ausdrücke nur abarbeiten
        } else {
          if (
            formaleParameter[nummer].TypGeben().TypGeben() == Typ.feld &&
            this.parameter[nummer] instanceof AufrufAusdruck
          ) {
            //Platz schaffen und  Zieladresse übergeben
            const länge = formaleParameter[nummer]
              .TypGeben()
              .SpeicherbedarfGeben()
            ausgabe.BefehlEintragen('RSV', '$' + länge)
            stack.Dekrementieren2(länge)
            const res = new AttributStack(
              ausgabe,
              formaleParameter[nummer].TypGeben(),
              stack,
              stack.OffsetGeben(),
              false
            )
            this.parameter[nummer].Abarbeiten2(
              ausgabe,
              stack,
              global,
              lokal,
              hilfsStack,
              f,
              res
            )
          } else {
            let wert = this.parameter[nummer].Abarbeiten(
              ausgabe,
              stack,
              global,
              lokal,
              hilfsStack,
              f
            )
            if (
              !wert.TypGeben().TypIstGleich(formaleParameter[nummer].TypGeben())
            ) {
              f.FehlerEintragen(
                'Typ des formalen und aktuellen Parameters ' +
                  (nummer + 1) +
                  ' unterschiedlich',
                this.dateiPosition
              )
            }
            if (wert.TypGeben() instanceof TypFeld) {
              const länge = wert.TypGeben().SpeicherbedarfGeben()
              ausgabe.BefehlEintragen('RSV', '$' + länge)
              ausgabe.BefehlEintragen('LOAD', '$0(SP)')
              ausgabe.BefehlEintragen('PUSH', '')
              stack.Dekrementieren2(länge + 1)
              wert.AdresseLaden(false)
              ausgabe.BefehlEintragen('PUSH', '')
              stack.Dekrementieren()
              for (let i = 0; i < länge; i += 1) {
                ausgabe.BefehlEintragen('LOAD', '@0(SP)')
                ausgabe.BefehlEintragen('STORE', '@1(SP)')
                ausgabe.BefehlEintragen('LOAD', '0(SP)')
                ausgabe.BefehlEintragen('ADDI', '1')
                ausgabe.BefehlEintragen('STORE', '0(SP)')
                ausgabe.BefehlEintragen('LOAD', '1(SP)')
                ausgabe.BefehlEintragen('ADDI', '1')
                ausgabe.BefehlEintragen('STORE', '1(SP)')
              }
              ausgabe.BefehlEintragen('REL', '$2')
              stack.Inkrementieren2(2)
            } else {
              wert.Laden()
              ausgabe.BefehlEintragen('PUSH', '')
              stack.Dekrementieren()
            }
          }
        }
      }
      if (resTyp.TypGeben() == Typ.feld) {
        if (ergebnisfeld == null) {
          f.FehlerEintragen(
            'Interner Fehler: Ergebnisadresse fehlt',
            this.dateiPosition
          )
          ausgabe.BefehlEintragen('LOADI', '0')
        } else {
          if (!ergebnisfeld.TypGeben().TypIstGleich(methode.TypGeben())) {
            f.FehlerEintragen(
              'Typ von Methodenergebnis und Ziel stimmen nicht überein.',
              this.dateiPosition
            )
          }
          ergebnisfeld.AdresseLaden(false)
        }
        ausgabe.BefehlEintragen('PUSH', '')
        stack.Dekrementieren()
      }
      const diff = offsetStart - stack.OffsetGeben()
      ausgabe.BefehlEintragen('JSR', this.methodenName)
      if (diff > 0) {
        ausgabe.BefehlEintragen('REL', '$' + diff)
        stack.Inkrementieren2(diff)
      }
      return new AttributGeladen(ausgabe, methode.TypGeben())
    } else {
      return new AttributGeladen(ausgabe, new TypGanzzahl())
    }
  }
}

/**
 * Represents a variable or array-element reference in an expression.
 */
class BezeichnerAusdruck extends Ausdruck {
  declare bezeichner: any
  declare dateiPosition: any
  declare index: any
  declare istZiel: boolean
  /**
   * Creates a variable reference, optionally with an array index.
   */
  constructor(dateiPosition: any, bezeichner: any, index: any) {
    super(dateiPosition)
    this.bezeichner = bezeichner
    this.index = index
    this.istZiel = false
  }

  /**
   * Marks this reference as an assignment target.
   */
  IstZielSetzen(): void {
    this.istZiel = true
  }

  /**
   * Reports whether this reference selects an array element.
   */
  HatIndex(): boolean {
    return this.index != null
  }

  /**
   * Resolves a name in loop temporaries, local declarations, and globals.
   */
  BezeichnerSuchen(
    name: string,
    global: Map<string, Bezeichner>,
    lokal: Map<string, BezeichnerFrame>,
    hilfsStack: BezeichnerFrame[]
  ): Bezeichner | null | undefined {
    for (let i = 0; i < hilfsStack.length; i += 1) {
      if (name == hilfsStack[i].NamenGeben()) {
        return hilfsStack[i]
      }
    }
    if (lokal.has(name)) {
      return lokal.get(name)
    }
    if (global.has(name)) {
      return global.get(name)
    }
    return null
  }

  /**
   * Resolves the identifier and generates code for its value or address.
   */
  Abarbeiten(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any
  ): AttributGeladen | AttributKonstante | AttributVariable | AttributStack {
    let ergebnis
    let typ =
      this.index != null
        ? new TypFeld(10, new TypGanzzahl())
        : new TypGanzzahl()
    let bez = this.BezeichnerSuchen(this.bezeichner, global, lokal, hilfsStack)
    if (bez == null) {
      f.FehlerEintragen(
        'Unbekannter Bezeichner ' + this.bezeichner,
        this.dateiPosition
      )
    } else {
      if (
        bez.ArtGeben() == Bezeichnerart.variable ||
        bez.ArtGeben() == Bezeichnerart.konstante
      ) {
        typ = bez.TypGeben()
        if (bez.ArtGeben() == Bezeichnerart.konstante && this.istZiel) {
          f.FehlerEintragen(
            'Variable erwartet: ' + this.bezeichner,
            this.dateiPosition
          )
        }
      } else {
        f.FehlerEintragen(
          'Variablenbezeichner oder Konstantenbezeichner erwartet: ' +
            this.bezeichner,
          this.dateiPosition
        )
      }
    }
    if (bez == null) {
      ergebnis = new AttributVariable(ausgabe, typ, this.bezeichner)
    } else {
      if (bez instanceof BezeichnerKonstante) {
        ergebnis = new AttributKonstante(ausgabe, typ, bez.WertGeben())
      } else if (bez instanceof BezeichnerFrame) {
        ergebnis = new AttributStack(
          ausgabe,
          typ,
          stack,
          bez.OffsetGeben(),
          false
        )
      } else {
        ergebnis = new AttributVariable(ausgabe, typ, bez.NamenGeben())
      }
    }
    if (this.index != null) {
      if (typ instanceof TypFeld) {
        typ = typ.ElementTypGeben()
      } else {
        typ = new TypGanzzahl()
        f.FehlerEintragen('Feldbezeichner erwartet', this.dateiPosition)
      }
      const indexAusdruck = this.index.Abarbeiten(
        ausgabe,
        stack,
        global,
        lokal,
        hilfsStack,
        f
      )
      indexAusdruck.Laden()
      ergebnis.AdresseLaden(true)
      ausgabe.BefehlEintragen('PUSH', '')
      if (this.istZiel) {
        stack.Dekrementieren()
        ergebnis = new AttributStack(
          ausgabe,
          typ,
          stack,
          stack.OffsetGeben(),
          true
        )
      } else {
        ausgabe.BefehlEintragen('LOAD', '@0(SP)')
        ausgabe.BefehlEintragen('REL', '$1')
        ergebnis = new AttributGeladen(ausgabe, typ)
      }
    }
    return ergebnis
  }
}

/**
 * Represents a binary operation between two expressions.
 */
class BinaerAusdruck extends Ausdruck {
  declare dateiPosition: any
  declare linkerOperand: any
  declare operator: number
  declare rechterOperand: any
  /**
   * Creates a binary expression from its operator and two operands.
   */
  constructor(
    dateiPosition: any,
    operator: number,
    linkerOperand: any,
    rechterOperand: any
  ) {
    super(dateiPosition)
    this.operator = operator
    this.linkerOperand = linkerOperand
    this.rechterOperand = rechterOperand
  }

  /**
   * Generates arithmetic, comparison, or short-circuit boolean code.
   */
  Abarbeiten(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any
  ): AttributGeladen | AttributBedingung {
    let operatorBefehl
    switch (this.operator) {
      case ScannerToken.plus:
        operatorBefehl = 'ADD'
        break
      case ScannerToken.minus:
        operatorBefehl = 'SUB'
        break
      case ScannerToken.mal:
        operatorBefehl = 'MUL'
        break
      case ScannerToken.geteilt:
        operatorBefehl = 'DIV'
        break
      case ScannerToken.rest:
        operatorBefehl = 'MOD'
        break
      case ScannerToken.gleich:
        operatorBefehl = 'JMPZ'
        break
      case ScannerToken.ungleich:
        operatorBefehl = 'JMPNZ'
        break
      case ScannerToken.kleiner:
        operatorBefehl = 'JMPN'
        break
      case ScannerToken.kleinergleich:
        operatorBefehl = 'JMPNP'
        break
      case ScannerToken.größer:
        operatorBefehl = 'JMPP'
        break
      case ScannerToken.größergleich:
        operatorBefehl = 'JMPNN'
        break
      default:
        operatorBefehl = '' //Für 'und' und 'oder'
        break
    }
    let ergebnis = null
    let links = null
    let rechts = null
    if (
      this.operator >= ScannerToken.plus &&
      this.operator <= ScannerToken.rest
    ) {
      if (
        this.rechterOperand instanceof KonstantenAusdruck ||
        (this.rechterOperand instanceof BezeichnerAusdruck &&
          !this.rechterOperand.HatIndex())
      ) {
        // auf den Rechten Operanden kann direkt zugegriffen werden
        links = this.linkerOperand.Abarbeiten(
          ausgabe,
          stack,
          global,
          lokal,
          hilfsStack,
          f
        )
        links.Laden()
        rechts = this.rechterOperand.Abarbeiten(
          ausgabe,
          stack,
          global,
          lokal,
          hilfsStack,
          f
        )
        rechts.Operation(operatorBefehl)
      } else {
        rechts = this.rechterOperand.Abarbeiten(
          ausgabe,
          stack,
          global,
          lokal,
          hilfsStack,
          f
        )
        rechts.Laden()
        ausgabe.BefehlEintragen('PUSH', '')
        stack.Dekrementieren()
        links = this.linkerOperand.Abarbeiten(
          ausgabe,
          stack,
          global,
          lokal,
          hilfsStack,
          f
        )
        links.Laden()
        ausgabe.BefehlEintragen(operatorBefehl, '0(SP)')
        ausgabe.BefehlEintragen('REL', '$1')
        stack.Inkrementieren()
      }
      ergebnis = new AttributGeladen(ausgabe, new TypGanzzahl())
      if (
        links.TypGeben().TypGeben() != Typ.ganzzahl ||
        rechts.TypGeben().TypGeben() != Typ.ganzzahl
      ) {
        f.FehlerEintragen(
          "'+', '-', '*', '/' und '%' nur für ganze Zahlen möglich",
          this.dateiPosition
        )
      }
    } else if (
      this.operator >= ScannerToken.gleich &&
      this.operator <= ScannerToken.größergleich
    ) {
      if (
        this.rechterOperand instanceof KonstantenAusdruck ||
        (this.rechterOperand instanceof BezeichnerAusdruck &&
          !this.rechterOperand.HatIndex())
      ) {
        // auf den Rechten Operanden kann direkt zugegriffen werden
        links = this.linkerOperand.Abarbeiten(
          ausgabe,
          stack,
          global,
          lokal,
          hilfsStack,
          f
        )
        links.Laden()
        rechts = this.rechterOperand.Abarbeiten(
          ausgabe,
          stack,
          global,
          lokal,
          hilfsStack,
          f
        )
        rechts.Operation('CMP')
      } else {
        rechts = this.rechterOperand.Abarbeiten(
          ausgabe,
          stack,
          global,
          lokal,
          hilfsStack,
          f
        )
        rechts.Laden()
        ausgabe.BefehlEintragen('PUSH', '')
        stack.Dekrementieren()
        links = this.linkerOperand.Abarbeiten(
          ausgabe,
          stack,
          global,
          lokal,
          hilfsStack,
          f
        )
        links.Laden()
        ausgabe.BefehlEintragen('CMP', '0(SP)')
        ausgabe.BefehlEintragen('REL', '$1')
        stack.Inkrementieren()
      }
      if (
        links.TypGeben().TypGeben() != Typ.ganzzahl &&
        links.TypGeben().TypGeben() != Typ.wahrheitswert
      ) {
        f.FehlerEintragen(
          'Vergleiche nur für ganze Zahlen oder Wahrheitswerte erlaubt',
          this.dateiPosition
        )
      } else if (!links.TypGeben().TypIstGleich(rechts.TypGeben())) {
        f.FehlerEintragen('gleiche Typen erwartet', this.dateiPosition)
      }
      ausgabe.BefehlEintragen(operatorBefehl, 'M$')
      ergebnis = new AttributBedingung(ausgabe, ausgabe.CodepositionGeben())
    } else //'und' und 'oder'
    {
      links = this.linkerOperand.Abarbeiten(
        ausgabe,
        stack,
        global,
        lokal,
        hilfsStack,
        f
      )
      if (links.TypGeben().TypGeben() != Typ.wahrheitswert) {
        f.FehlerEintragen('Wahrheitswert erwartet', this.dateiPosition)
      }
      links = AttributBedingung.BedingungErzeugen(links, ausgabe)
      const andereListe = links.SprunglisteFixierenundGeben(
        this.operator == ScannerToken.und
      ) //linker Operand wahr für 'und' und falsch für 'oder'
      rechts = this.rechterOperand.Abarbeiten(
        ausgabe,
        stack,
        global,
        lokal,
        hilfsStack,
        f
      )
      if (rechts.TypGeben().TypGeben() != Typ.wahrheitswert) {
        f.FehlerEintragen('Wahrheitswert erwartet', this.dateiPosition)
      }
      ergebnis = AttributBedingung.BedingungErzeugen(rechts, ausgabe)
      ergebnis.SprüngeAnfügen(this.operator != ScannerToken.und, andereListe) //Liste für falsch / wahr an rechten Operanden anfügen
    }
    return ergebnis
  }
}

/**
 * Represents an integer literal in the extended language.
 */
class KonstantenAusdruck extends Ausdruck {
  declare zahl: number
  /**
   * Creates a literal expression with its source position and value.
   */
  constructor(dateiPosition: any, zahl: number) {
    super(dateiPosition)
    this.zahl = zahl
  }

  /**
   * Returns the literal's integer value.
   */
  ZahlGeben(): number {
    return this.zahl
  }

  /**
   * Loads the literal value into the accumulator.
   */
  Abarbeiten(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any
  ): AttributKonstante {
    return new AttributKonstante(ausgabe, new TypGanzzahl(), this.zahl)
  }
}

/**
 * Represents a unary operation applied to one expression.
 */
class UnaerAusdruck extends Ausdruck {
  declare dateiPosition: any
  declare operand: any
  declare operator: number
  /**
   * Creates a unary expression from its operator and operand.
   */
  constructor(dateiPosition: any, operator: number, operand: any) {
    super(dateiPosition)
    this.operator = operator
    this.operand = operand
  }

  /**
   * Generates code for a unary plus, minus, or logical negation.
   */
  Abarbeiten(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any
  ): Attribut {
    let ergebnis = this.operand.Abarbeiten(
      ausgabe,
      stack,
      global,
      lokal,
      hilfsStack,
      f
    )
    if (this.operator == ScannerToken.nicht) {
      if (ergebnis.TypGeben().TypGeben() != Typ.wahrheitswert) {
        f.FehlerEintragen('Wahrheitswert erwartet', this.dateiPosition)
      }
      if (ergebnis instanceof AttributBedingung) {
        ergebnis.SprüngeVertauschen()
      } else {
        ergebnis.Laden()
        ausgabe.BefehlEintragen('ADDI', '1')
        ausgabe.BefehlEintragen('MODI', '2')
        ergebnis = new AttributGeladen(ausgabe, new TypWahrheitswert())
      }
    } else if (this.operator == ScannerToken.plus) {
      if (ergebnis.TypGeben().TypGeben() != Typ.ganzzahl) {
        f.FehlerEintragen('Ganze Zahl erwartet', this.dateiPosition)
      }
    } else // monadisches minus
    {
      if (ergebnis.TypGeben().TypGeben() != Typ.ganzzahl) {
        f.FehlerEintragen('Ganze Zahl erwartet', this.dateiPosition)
      }
      if (ergebnis instanceof AttributGeladen) {
        ausgabe.BefehlEintragen('PUSH', '')
        stack.Dekrementieren()
        ausgabe.BefehlEintragen('LOADI', '0')
        ergebnis.Operation('SUB')
        stack.Inkrementieren()
      } else {
        ausgabe.BefehlEintragen('LOADI', '0')
        ergebnis.Operation('SUB')
      }
      ergebnis = new AttributGeladen(ausgabe, ergebnis.TypGeben())
    }
    return ergebnis
  }
}

/**
 * Base representation of a statement with its source position.
 */
class Anweisung {
  declare dateiPosition: any
  declare zeilenNummer: any
  /**
   * Stores the source position and line associated with this statement.
   */
  constructor(dateiPosition: any, zeilenNummer: any) {
    this.dateiPosition = dateiPosition
    this.zeilenNummer = zeilenNummer
  }

  /**
   * Generates assembler for this statement node.
   */
  Abarbeiten(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any
  ): void {
    ausgabe.MarkeEintragen('#Zeile ' + this.zeilenNummer)
  }
}

/**
 * Represents a conditional statement with alternative branches.
 */
class BedingteAnweisung extends Anweisung {
  declare anweisungenFalls: any
  declare anweisungenSonst: any
  declare anweisungenSonstFalls: any
  declare bedingungFalls: any
  declare bedingungenSonstFalls: any
  declare dateiPosition: any
  /**
   * Stores the condition and statement lists for all conditional branches.
   */
  constructor(
    dateiPosition: number,
    zeilenNummer: number,
    bedingungFalls: Ausdruck,
    anweisungenFalls: Anweisung[],
    bedingungenSonstFalls: Ausdruck[],
    anweisungenSonstFalls: Anweisung[][],
    anweisungenSonst: Anweisung[]
  ) {
    super(dateiPosition, zeilenNummer)
    this.bedingungFalls = bedingungFalls
    this.anweisungenFalls = anweisungenFalls
    this.bedingungenSonstFalls = bedingungenSonstFalls
    this.anweisungenSonstFalls = anweisungenSonstFalls
    this.anweisungenSonst = anweisungenSonst
  }

  /**
   * Generates branch code for the if, else-if, and optional else bodies.
   */
  Abarbeiten(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any
  ): void {
    super.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    const markeEnde = ausgabe.MarkennummerGeben()
    let bedingung = this.bedingungFalls.Abarbeiten(
      ausgabe,
      stack,
      global,
      lokal,
      hilfsStack,
      f
    )
    if (bedingung.TypGeben().TypGeben() != Typ.wahrheitswert) {
      f.FehlerEintragen('Wahrheitswert erwartet', this.dateiPosition)
    }
    let bed = AttributBedingung.BedingungErzeugen(bedingung, ausgabe)
    let weiter = bed.SprunglisteFixierenundGeben(true)
    for (const a of this.anweisungenFalls) {
      a.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    }
    if (
      this.anweisungenSonstFalls.length > 0 ||
      this.anweisungenSonst.length > 0
    ) {
      ausgabe.BefehlEintragen('JMP', 'M$' + markeEnde) //Hinter den Rest des Statements springen
    }
    for (let i = 0; i < this.bedingungenSonstFalls.length; i += 1) {
      bed.SprüngeFixieren(weiter)
      bedingung = this.bedingungenSonstFalls[i].Abarbeiten(
        ausgabe,
        stack,
        global,
        lokal,
        hilfsStack,
        f
      )
      if (bedingung.TypGeben().TypGeben() != Typ.wahrheitswert) {
        f.FehlerEintragen(
          'Wahrheitswert erwartet',
          this.bedingungenSonstFalls[i].dateiPosition
        )
      }
      bed = AttributBedingung.BedingungErzeugen(bedingung, ausgabe)
      weiter = bed.SprunglisteFixierenundGeben(true)
      for (const a of this.anweisungenSonstFalls[i]) {
        a.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
      }
      if (
        i < this.bedingungenSonstFalls.length - 1 ||
        this.anweisungenSonst.length > 0
      ) {
        ausgabe.BefehlEintragen('JMP', 'M$' + markeEnde) //Hinter den Rest des Statements springen
      }
    }
    bed.SprüngeFixieren(weiter)
    if (this.anweisungenSonst.length > 0) {
      for (const a of this.anweisungenSonst) {
        a.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
      }
    }
    ausgabe.MarkeEintragen('M$' + markeEnde)
  }
}

/**
 * Represents a multi-branch selection statement.
 */
class MehrfachAuswahl extends Anweisung {
  declare anweisungen: any
  declare anweisungenSonst: any
  declare dateiPosition: any
  declare label: number[][]
  declare selektor: any
  /**
   * Stores the selector, case labels, and statement lists for a selection.
   */
  constructor(
    dateiPosition: number,
    zeilenNummer: number,
    selektor: Ausdruck,
    label: number[][],
    anweisungen: Anweisung[][],
    anweisungenSonst: Anweisung[]
  ) {
    super(dateiPosition, zeilenNummer)
    this.selektor = selektor
    this.label = label
    this.anweisungen = anweisungen
    this.anweisungenSonst = anweisungenSonst
  }

  /**
   * Generates comparisons and branches for each selection case.
   */
  Abarbeiten(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any
  ): void {
    super.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    let minLabel = Number.MAX_SAFE_INTEGER
    let maxLabel = Number.MIN_SAFE_INTEGER
    const endeMarke = ausgabe.MarkennummerGeben()
    const sonstMarke = ausgabe.MarkennummerGeben()
    const tabellenMarke = ausgabe.MarkennummerGeben()
    let tabelle = new Map()
    let minLabelIndex
    let maxLabelIndex

    const selektor = this.selektor.Abarbeiten(
      ausgabe,
      stack,
      global,
      lokal,
      hilfsStack,
      f
    )
    if (selektor.TypGeben().TypGeben() != Typ.ganzzahl) {
      f.FehlerEintragen('ganze Zahl erwartet', this.dateiPosition)
    }
    selektor.Laden()
    ausgabe.BefehlEintragen('PUSH', '') //Platz für Sprungadresse reservieren
    stack.Dekrementieren()
    ausgabe.BefehlEintragen('CMPI', '0') //Hier wird maxLabel ergänzt
    maxLabelIndex = ausgabe.CodepositionGeben()
    ausgabe.BefehlEintragen('JMPP', 'M$' + sonstMarke) //Wert größer als der größte Auswahlwert
    ausgabe.BefehlEintragen('SUBI', '0') //Hier wird minLabel ergänzt
    minLabelIndex = ausgabe.CodepositionGeben()
    ausgabe.BefehlEintragen('JMPN', 'M$' + sonstMarke) //Wert kleiner als der kleinste Auswahlwert
    ausgabe.BefehlEintragen('ADDI', 'M$' + tabellenMarke) //Adresse des Sprungziels
    ausgabe.BefehlEintragen('STORE', '0(SP)') //Tabellenadresse ablegen
    ausgabe.BefehlEintragen('LOAD', '@0(SP)') //Zieladresse laden
    ausgabe.BefehlEintragen('STORE', '0(SP)') //Adresse ablegen
    ausgabe.BefehlEintragen('JMP', '@0(SP)') //Zum selektierten Fall springen
    for (let i = 0; i < this.label.length; i += 1) {
      let fallMarke = 'M$' + ausgabe.MarkennummerGeben()
      for (const zahl of this.label[i]) {
        tabelle.set(zahl, fallMarke)
        if (zahl < minLabel) {
          minLabel = zahl
        }
        if (zahl > maxLabel) {
          maxLabel = zahl
        }
      }
      ausgabe.MarkeEintragen(fallMarke)
      for (const a of this.anweisungen[i]) {
        a.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
      }
      ausgabe.BefehlEintragen('JMP', 'M$' + endeMarke)
    }
    ausgabe.MarkeEintragen('M$' + sonstMarke)
    for (const a of this.anweisungenSonst) {
      a.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    }
    ausgabe.BefehlEintragen('JMP', 'M$' + endeMarke)
    ausgabe.AdressteilSetzen(maxLabelIndex, '' + maxLabel)
    ausgabe.AdressteilSetzen(minLabelIndex, '' + minLabel)

    /* Tabelle aufbauen */
    ausgabe.MarkeEintragen('M$' + tabellenMarke)
    if (minLabel <= maxLabel) // Es gibt mindestens 1 fall-Statement
    {
      for (let i = minLabel; i <= maxLabel; i += 1) {
        if (tabelle.has(i)) {
          ausgabe.BefehlEintragen('WORD', tabelle.get(i))
        } else {
          ausgabe.BefehlEintragen('WORD', 'M$' + sonstMarke)
        }
      }
    } else // Es gibt nur sonst
    {
      ausgabe.BefehlEintragen('WORD', 'M$' + sonstMarke)
    }
    ausgabe.MarkeEintragen('M$' + endeMarke)
    ausgabe.BefehlEintragen('REL', '$1')
    stack.Inkrementieren()
  }
}

/**
 * Represents a procedure call used as a statement.
 */
class ProzedurAufruf extends Anweisung {
  declare dateiPosition: any
  declare methodenName: any
  declare parameter: any
  /**
   * Creates a procedure-call statement with its argument expressions.
   */
  constructor(
    dateiPosition: any,
    zeilenNummer: any,
    methodenName: any,
    parameter: any[]
  ) {
    super(dateiPosition, zeilenNummer)
    this.methodenName = methodenName
    this.parameter = parameter
  }

  /**
   * Generates a method call whose result is not used as an expression.
   */
  Abarbeiten(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any
  ): void {
    super.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    let methode = null
    if (!global.has(this.methodenName)) {
      f.FehlerEintragen(
        'Unbekannter Bezeichner ' + this.methodenName,
        this.dateiPosition
      )
    } else if (global.get(this.methodenName) instanceof BezeichnerMethode) {
      methode = global.get(this.methodenName)
    } else {
      f.FehlerEintragen('Methodenbezeichner erwartet', this.dateiPosition)
    }
    if (methode != null) {
      const formaleParameter = methode.ParameterlisteGeben()
      if (formaleParameter.length != this.parameter.length) {
        f.FehlerEintragen(
          'Anzahl formaler und aktueller Parameter unterschiedlich',
          this.dateiPosition
        )
      }
      if (methode.TypGeben().TypGeben() != Typ.leer) {
        f.FehlerEintragen('Methode ohne Ergebnis erwartet', this.dateiPosition)
      }
      const offsetStart = stack.OffsetGeben()
      for (let nummer = 0; nummer < this.parameter.length; nummer += 1) {
        if (nummer >= formaleParameter.length) {
          this.parameter[nummer].Abarbeiten(
            ausgabe,
            stack,
            global,
            lokal,
            hilfsStack,
            f
          ) // Ausdrücke nur abarbeiten
        } else {
          if (
            formaleParameter[nummer].TypGeben().TypGeben() == Typ.feld &&
            this.parameter[nummer] instanceof AufrufAusdruck
          ) {
            //Platz schaffen und  Zieladresse übergeben
            const länge = formaleParameter[nummer]
              .TypGeben()
              .SpeicherbedarfGeben()
            ausgabe.BefehlEintragen('RSV', '$' + länge)
            stack.Dekrementieren2(länge)
            const res = new AttributStack(
              ausgabe,
              formaleParameter[nummer].TypGeben(),
              stack,
              stack.OffsetGeben(),
              false
            )
            this.parameter[nummer].Abarbeiten2(
              ausgabe,
              stack,
              global,
              lokal,
              hilfsStack,
              f,
              res
            )
          } else {
            let wert = this.parameter[nummer].Abarbeiten(
              ausgabe,
              stack,
              global,
              lokal,
              hilfsStack,
              f
            )
            if (
              !wert.TypGeben().TypIstGleich(formaleParameter[nummer].TypGeben())
            ) {
              f.FehlerEintragen(
                'Typ des formalen und aktuellen Parameters ' +
                  (nummer + 1) +
                  ' unterschiedlich',
                this.dateiPosition
              )
            }
            if (wert.TypGeben().TypGeben() == Typ.feld) {
              const länge = wert.TypGeben().SpeicherbedarfGeben()
              ausgabe.BefehlEintragen('RSV', '$' + länge)
              ausgabe.BefehlEintragen('LOAD', '$0(SP)')
              ausgabe.BefehlEintragen('PUSH', '')
              stack.Dekrementieren2(länge + 1)
              wert.AdresseLaden(false)
              ausgabe.BefehlEintragen('PUSH', '')
              stack.Dekrementieren()
              for (let i = 0; i < länge; i += 1) {
                ausgabe.BefehlEintragen('LOAD', '@0(SP)')
                ausgabe.BefehlEintragen('STORE', '@1(SP)')
                ausgabe.BefehlEintragen('LOAD', '0(SP)')
                ausgabe.BefehlEintragen('ADDI', '1')
                ausgabe.BefehlEintragen('STORE', '0(SP)')
                ausgabe.BefehlEintragen('LOAD', '1(SP)')
                ausgabe.BefehlEintragen('ADDI', '1')
                ausgabe.BefehlEintragen('STORE', '1(SP)')
              }
              ausgabe.BefehlEintragen('REL', '$2')
              stack.Inkrementieren2(2)
            } else {
              wert.Laden()
              ausgabe.BefehlEintragen('PUSH', '')
              stack.Dekrementieren()
            }
          }
        }
      }
      const diff = offsetStart - stack.OffsetGeben()
      ausgabe.BefehlEintragen('JSR', this.methodenName)
      if (diff > 0) {
        ausgabe.BefehlEintragen('REL', '$' + diff)
        stack.Inkrementieren2(diff)
      }
    }
  }
}

let RueckkehrAnweisung_aussprungMarke = -1
let RueckkehrAnweisung_resTyp: TypenBeschreibung | null = null
/**
 * Represents a return statement, optionally carrying a result value.
 */
class RueckkehrAnweisung extends Anweisung {
  declare dateiPosition: any
  declare wert: any
  /**
   * Creates a return statement with an optional result expression.
   */
  constructor(dateiPosition: any, zeilenNummer: any, wert: any) {
    super(dateiPosition, zeilenNummer)
    this.wert = wert
  }

  /**
   * Generates the return value handling and method return instruction.
   */
  Abarbeiten(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any
  ): void {
    super.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    if (this.wert == null) {
      if (RueckkehrAnweisung_resTyp?.TypGeben() != Typ.leer) {
        f.FehlerEintragen('Ergebniswert erwartet', this.dateiPosition)
      }
      return
    }
    const wert = this.wert.Abarbeiten(
      ausgabe,
      stack,
      global,
      lokal,
      hilfsStack,
      f
    )
    const berechnungstyp = wert.TypGeben()
    if (
      RueckkehrAnweisung_resTyp &&
      !berechnungstyp.TypIstGleich(RueckkehrAnweisung_resTyp)
    ) {
      f.FehlerEintragen(
        'Ausdruck hat nicht den erwarteten Rückgabetyp',
        this.dateiPosition
      )
    }
    if (
      berechnungstyp instanceof TypFeld &&
      RueckkehrAnweisung_resTyp instanceof TypFeld
    ) {
      const resT = RueckkehrAnweisung_resTyp
      const wertT = berechnungstyp
      if (
        resT.ElementTypGeben().TypIstGleich(wertT.ElementTypGeben()) &&
        resT.SpeicherbedarfGeben() == wertT.SpeicherbedarfGeben()
      ) {
        wert.AdresseLaden(false)
        ausgabe.BefehlEintragen('PUSH', '')
        stack.Dekrementieren()
        ausgabe.BefehlEintragen(
          'LOAD',
          '$' + (1 - stack.OffsetGeben()) + '(SP)'
        )
        ausgabe.BefehlEintragen('PUSH', '')
        stack.Dekrementieren()
        ausgabe.BefehlEintragen('LOAD', '@1(SP)')
        ausgabe.BefehlEintragen('STORE', '@0(SP))')
        for (let i = 2; i <= resT.SpeicherbedarfGeben(); i += 1) {
          ausgabe.BefehlEintragen('LOAD', '1(SP)')
          ausgabe.BefehlEintragen('ADDI', '1')
          ausgabe.BefehlEintragen('STORE', '1(SP)')
          ausgabe.BefehlEintragen('LOAD', '0(SP)')
          ausgabe.BefehlEintragen('ADDI', '1')
          ausgabe.BefehlEintragen('STORE', '0(SP)')
          ausgabe.BefehlEintragen('LOAD', '@1(SP)')
          ausgabe.BefehlEintragen('STORE', '@0(SP)')
        }
        ausgabe.BefehlEintragen('REL', '$2')
        stack.Inkrementieren2(2)
      }
    } else {
      wert.Laden()
    }
    ausgabe.BefehlEintragen('JMP', 'M$' + RueckkehrAnweisung_aussprungMarke)
  }
}

/**
 * Represents an iteration over every element in an array.
 */
class WiederholungAlle extends Anweisung {
  declare anweisungen: any
  declare dateiPosition: any
  declare werte: any
  declare werteName: any
  /**
   * Creates a loop that iterates over a named array.
   */
  constructor(
    dateiPosition: any,
    zeilenNummer: any,
    werteName: any,
    werte: any,
    anweisungen: any
  ) {
    super(dateiPosition, zeilenNummer)
    this.werteName = werteName
    this.werte = werte
    this.anweisungen = anweisungen
  }

  /**
   * Generates a loop over each element in the selected array.
   */
  Abarbeiten(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any
  ): void {
    super.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    const markeStart = ausgabe.MarkennummerGeben()
    const markeEnde = ausgabe.MarkennummerGeben()
    const einzelWert = new AttributStack(
      ausgabe,
      new TypGanzzahl(),
      stack,
      hilfsStack.length - stack.LokalenPlatzGeben(),
      false
    )
    const alleWerte = this.werte.Abarbeiten(
      ausgabe,
      stack,
      global,
      lokal,
      hilfsStack,
      f
    )
    let typ
    if (alleWerte.TypGeben().TypGeben() == Typ.feld) {
      typ = alleWerte.TypGeben()
    } else {
      f.FehlerEintragen('Feld erwartet', this.dateiPosition)
      typ = new TypFeld(10, new TypGanzzahl())
    }
    ausgabe.BefehlEintragen('LOADI', '0')
    ausgabe.BefehlEintragen('PUSH', '')
    stack.Dekrementieren()
    ausgabe.MarkeEintragen('M$' + markeStart)
    ausgabe.BefehlEintragen('LOAD', '0(SP)')
    ausgabe.BefehlEintragen('CMPI', '' + (typ.SpeicherbedarfGeben() - 1))
    ausgabe.BefehlEintragen('JMPP', 'M$' + markeEnde)
    alleWerte.AdresseLaden(true)
    ausgabe.BefehlEintragen('PUSH', '')
    stack.Dekrementieren()
    ausgabe.BefehlEintragen('LOAD', '@0(SP)')
    einzelWert.Operation('STORE')
    ausgabe.BefehlEintragen('REL', '$1')
    stack.Inkrementieren()

    const einzelWertBezeichner = new BezeichnerFrame(
      this.werteName,
      Bezeichnerart.konstante,
      new TypGanzzahl(),
      hilfsStack.length - stack.LokalenPlatzGeben()
    )
    hilfsStack.push(einzelWertBezeichner)
    for (const a of this.anweisungen) {
      a.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    }
    ausgabe.BefehlEintragen('LOAD', '0(SP)')
    ausgabe.BefehlEintragen('ADDI', '1')
    ausgabe.BefehlEintragen('JMPV', 'M$' + markeEnde)
    ausgabe.BefehlEintragen('STORE', '0(SP)')
    ausgabe.BefehlEintragen('JMP', 'M$' + markeStart)
    ausgabe.MarkeEintragen('M$' + markeEnde)
    ausgabe.BefehlEintragen('REL', '$1') //Zähler wieder frei geben
    stack.Inkrementieren()
    hilfsStack.pop()
  }
}

/**
 * Represents a loop that checks its condition before each iteration.
 */
class WiederholungEingang extends Anweisung {
  declare anweisungen: any
  declare bedingung: any
  declare dateiPosition: any
  /**
   * Creates a condition-first loop with its body.
   */
  constructor(
    dateiPosition: number,
    zeilenNummer: number,
    bedingung: Ausdruck,
    anweisungen: Anweisung[]
  ) {
    super(dateiPosition, zeilenNummer)
    this.bedingung = bedingung
    this.anweisungen = anweisungen
  }

  /**
   * Generates a loop that checks its condition before executing the body.
   */
  Abarbeiten(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any
  ): void {
    super.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    const markeStart = ausgabe.MarkennummerGeben()
    ausgabe.MarkeEintragen('M$' + markeStart)
    const bedingung = this.bedingung.Abarbeiten(
      ausgabe,
      stack,
      global,
      lokal,
      hilfsStack,
      f
    )
    if (bedingung.TypGeben().TypGeben() != Typ.wahrheitswert) {
      f.FehlerEintragen('Wahrheitswert erwartet', this.dateiPosition)
    }
    const bed = AttributBedingung.BedingungErzeugen(bedingung, ausgabe)
    const raus = bed.SprunglisteFixierenundGeben(true)
    for (const a of this.anweisungen) {
      a.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    }
    ausgabe.BefehlEintragen('JMP', 'M$' + markeStart)
    bed.SprüngeFixieren(raus)
  }
}

/**
 * Represents a loop that checks its condition after each iteration.
 */
class WiederholungEnde extends Anweisung {
  declare anweisungen: any
  declare bedingung: any
  /**
   * Creates a condition-last loop with its body.
   */
  constructor(
    dateiPosition: any,
    zeilenNummer: any,
    bedingung: any,
    anweisungen: any
  ) {
    super(dateiPosition, zeilenNummer)
    this.bedingung = bedingung
    this.anweisungen = anweisungen
  }

  /**
   * Generates a loop that checks its condition after executing the body.
   */
  Abarbeiten(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any
  ): void {
    super.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    const markeStart = ausgabe.MarkennummerGeben()
    ausgabe.MarkeEintragen('M$' + markeStart)
    for (const a of this.anweisungen) {
      a.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    }
    const bedingung = this.bedingung.Abarbeiten(
      ausgabe,
      stack,
      global,
      lokal,
      hilfsStack,
      f
    )
    if (bedingung.TypGeben().TypGeben() != Typ.wahrheitswert) {
      f.FehlerEintragen(
        'Wahrheitswert erwartet',
        this.bedingung.DateiPositionGeben()
      )
    }
    const bed = AttributBedingung.BedingungErzeugen(bedingung, ausgabe)
    const weiter = bed.SprunglisteFixierenundGeben(true)
    bed.SprüngeFixierenAnMarke(weiter, markeStart)
  }
}

/**
 * Represents a counted loop with an initialization, bound, and step.
 */
class WiederholungZaehler extends Anweisung {
  declare anweisungen: any
  declare dateiPosition: any
  declare endWert: any
  declare schrittweite: any
  declare startWert: any
  declare zählerName: any
  /**
   * Creates a counted loop with bounds, step, and body.
   */
  constructor(
    dateiPosition: any,
    zeilenNummer: any,
    zählerName: any,
    startWert: any,
    endWert: any,
    schrittweite: any,
    anweisungen: any
  ) {
    super(dateiPosition, zeilenNummer)
    this.zählerName = zählerName
    this.startWert = startWert
    this.endWert = endWert
    this.schrittweite = schrittweite
    this.anweisungen = anweisungen
  }

  /**
   * Generates initialization, bounds checks, and updates for a counted loop.
   */
  Abarbeiten(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any
  ): void {
    super.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    const markeStart = ausgabe.MarkennummerGeben()
    const markeEnde = ausgabe.MarkennummerGeben()
    const zähler = new AttributStack(
      ausgabe,
      new TypGanzzahl(),
      stack,
      hilfsStack.length - stack.LokalenPlatzGeben(),
      false
    )
    let wert = this.startWert.Abarbeiten(
      ausgabe,
      stack,
      global,
      lokal,
      hilfsStack,
      f
    )
    if (wert.TypGeben().TypGeben() != Typ.ganzzahl) {
      f.FehlerEintragen('ganze Zahl erwartet', this.dateiPosition)
    }
    wert.Laden()
    zähler.Operation('STORE')
    wert = this.endWert.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    wert.Laden()
    if (wert.TypGeben().TypGeben() != Typ.ganzzahl) {
      f.FehlerEintragen('ganze Zahl erwartet', this.dateiPosition)
    }
    ausgabe.BefehlEintragen('PUSH', '')
    stack.Dekrementieren()

    ausgabe.MarkeEintragen('M$' + markeStart)
    zähler.Laden()
    ausgabe.BefehlEintragen('CMP', '0(SP)')
    if (this.schrittweite > 0) {
      ausgabe.BefehlEintragen('JMPP', 'M$' + markeEnde)
    } else {
      ausgabe.BefehlEintragen('JMPN', 'M$' + markeEnde)
    }
    const zählerBezeichner = new BezeichnerFrame(
      this.zählerName,
      Bezeichnerart.konstante,
      new TypGanzzahl(),
      hilfsStack.length - stack.LokalenPlatzGeben()
    )
    hilfsStack.push(zählerBezeichner)

    for (const a of this.anweisungen) {
      a.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    }
    zähler.Laden()
    ausgabe.BefehlEintragen('ADDI', '' + this.schrittweite)
    ausgabe.BefehlEintragen('JMPV', 'M$' + markeEnde)
    zähler.Operation('STORE')
    ausgabe.BefehlEintragen('JMP', 'M$' + markeStart)
    ausgabe.MarkeEintragen('M$' + markeEnde)
    ausgabe.BefehlEintragen('REL', '$1') //Endewert wieder frei geben
    stack.Inkrementieren()
    hilfsStack.pop()
  }
}

/**
 * Represents an assignment to a variable or array element.
 */
class Zuweisung extends Anweisung {
  declare dateiPosition: any
  declare rechts: any
  declare ziel: BezeichnerAusdruck
  /**
   * Creates an assignment node from its target and value expressions.
   */
  constructor(
    dateiPosition: any,
    zeilenNummer: any,
    ziel: BezeichnerAusdruck,
    rechts: any
  ) {
    super(dateiPosition, zeilenNummer)
    this.ziel = ziel
    this.rechts = rechts
  }

  /**
   * Generates code to store the right-hand expression in the assignment target.
   */
  Abarbeiten(
    ausgabe: any,
    stack: any,
    global: any,
    lokal: any,
    hilfsStack: any,
    f: any
  ): void {
    super.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    const res = this.ziel.Abarbeiten(
      ausgabe,
      stack,
      global,
      lokal,
      hilfsStack,
      f
    )
    if (
      res.TypGeben().TypGeben() == Typ.feld &&
      this.rechts instanceof AufrufAusdruck
    ) {
      //Nur Zieladresse übergeben und fertig
      this.rechts.Abarbeiten2(ausgabe, stack, global, lokal, hilfsStack, f, res)
      return
    }
    const wert = this.rechts.Abarbeiten(
      ausgabe,
      stack,
      global,
      lokal,
      hilfsStack,
      f
    )
    const berechnungstyp = wert.TypGeben()
    if (this.ziel.HatIndex()) {
      wert.Laden()
      if (!berechnungstyp.TypIstGleich(res.TypGeben())) {
        f.FehlerEintragen('Elementtyp erwartet', this.dateiPosition)
      }
      res.Operation('STORE')
      if (res instanceof AttributStack) //freigeben
      {
        ausgabe.BefehlEintragen('REL', '$1')
        stack.Inkrementieren()
      }
    } else {
      if (res.TypGeben().TypGeben() == Typ.feld) {
        const resTyp = res.TypGeben()
        if (berechnungstyp.TypGeben() != Typ.feld) {
          f.FehlerEintragen('Feld erwartet', this.dateiPosition)
        } else {
          const wertTyp = berechnungstyp
          if (wertTyp.SpeicherbedarfGeben() != resTyp.SpeicherbedarfGeben()) {
            f.FehlerEintragen(
              'Die Felder müssen gleiche Länge haben',
              this.dateiPosition
            )
          } else if (wertTyp.TypGeben() != resTyp.TypGeben()) {
            f.FehlerEintragen(
              'Die Felder müssen gleichen Elementtyp haben',
              this.dateiPosition
            )
          }
        }
        if (resTyp.SpeicherbedarfGeben() == 1) {
          wert.Laden()
          res.Operation('STORE')
        } else {
          wert.AdresseLaden(false)
          ausgabe.BefehlEintragen('PUSH', '')
          stack.Dekrementieren()
          res.AdresseLaden(false)
          ausgabe.BefehlEintragen('PUSH', '')
          stack.Dekrementieren()
          ausgabe.BefehlEintragen('LOAD', '@1(SP)')
          ausgabe.BefehlEintragen('STORE', '@0(SP))')
          for (let i = 2; i <= resTyp.SpeicherbedarfGeben(); i += 1) {
            ausgabe.BefehlEintragen('LOAD', '1(SP)')
            ausgabe.BefehlEintragen('ADDI', '1')
            ausgabe.BefehlEintragen('STORE', '1(SP)')
            ausgabe.BefehlEintragen('LOAD', '0(SP)')
            ausgabe.BefehlEintragen('ADDI', '1')
            ausgabe.BefehlEintragen('STORE', '0(SP)')
            ausgabe.BefehlEintragen('LOAD', '@1(SP)')
            ausgabe.BefehlEintragen('STORE', '@0(SP)')
          }
          ausgabe.BefehlEintragen('REL', '$2')
          stack.Inkrementieren2(2)
        }
      } else {
        wert.Laden()
        if (!res.TypGeben().TypIstGleich(berechnungstyp)) {
          f.FehlerEintragen('gleiche Typen erwartet', this.dateiPosition)
        }
        res.Operation('STORE')
      }
    }
  }
}

/**
 * Parses and compiles the extended pseudocode language in two passes.
 */
export class ParserErweitert extends ParserPseudo {
  declare BlockendeTesten: any
  declare SkipBisZeile: any
  declare aktTiefe: number
  declare aktToken: any
  declare anweisungenRumpf: any
  declare ausgabe: any
  declare bezeichner: any
  declare fehler: any
  declare maxTiefe: number
  declare maxTiefeProgramm: number
  declare programmname: any
  declare scanner: any
  /**
   * Creates a parser for the extended language and its compilation passes.
   */
  constructor(text: string, f: FehlerVerwaltung) {
    super(text, f, true)
    this.aktTiefe = 0
    this.maxTiefe = 0
    this.maxTiefeProgramm = 0
    this.anweisungenRumpf = []
  }

  /**
   * Runs both compilation passes and returns the generated assembler.
   */
  Parse(): string {
    this.Pass1()
    if (!this.fehler.FehlerAufgetreten()) {
      this.Pass2()
    }
    this.VariableAusgeben()
    return this.ausgabe.AssemblerGeben()
  }

  /**
   * Parses declarations and builds the statements needed by the second pass.
   */
  Pass1(): void {
    this.Programm()
  }

  /**
   * Parses the program header, declarations, and main statement block.
   */
  Programm(): void {
    if (this.aktToken == ScannerToken.programm_token) {
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken == ScannerToken.bezeichner) {
        this.programmname = this.scanner.BezeichnerGeben()
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          'Bezeichner erwartet',
          this.scanner.PositionGeben()
        )
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          'Neue Zeile erwartet',
          this.scanner.PositionGeben()
        )
      }
      while (
        this.aktToken == ScannerToken.var_token ||
        this.aktToken == ScannerToken.methoden_token ||
        this.aktToken == ScannerToken.zeile
      ) {
        if (this.aktToken == ScannerToken.var_token) {
          let namen = this.NamenslisteAuswerten(this.bezeichner)
          if (this.aktToken == ScannerToken.doppelpunkt) {
            this.aktToken = this.scanner.NächstesToken() //Skip ':'
            const typ = this.TypenangabeAuswerten()
            for (let n of namen) {
              this.bezeichner.set(
                n,
                new Bezeichner(n, Bezeichnerart.variable, typ)
              )
            }
          } else {
            this.fehler.FehlerEintragen(
              'Typenbezeichner erwartet',
              this.scanner.PositionGeben()
            )
            this.SkipBisZeile()
          }
          this.aktToken = this.scanner.NächstesToken() //Skip '\n'
        } else if (this.aktToken == ScannerToken.methoden_token) {
          const methode = this.MethodenVereinbarung()
          this.bezeichner.set(methode.NamenGeben(), methode)
        } else {
          this.aktToken = this.scanner.NächstesToken()
        }
      }
      if (this.aktToken != ScannerToken.endeprogramm_token) {
        this.aktTiefe = 0
        this.maxTiefe = 0
        this.maxTiefeProgramm = 0
        this.anweisungenRumpf = this.Block()
        this.maxTiefeProgramm = this.maxTiefe
        if (this.aktToken != ScannerToken.endeprogramm_token) {
          this.fehler.FehlerEintragen(
            "'endeprogramm' erwartet",
            this.scanner.PositionGeben()
          )
        }
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.aktToken = this.scanner.NächstesToken() //Skip 'endeprogramm'
        this.anweisungenRumpf = []
      }
      while (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken()
      }
      if (this.aktToken != ScannerToken.eof) {
        this.fehler.FehlerEintragen(
          'unzulässige Zeichen am Programmende',
          this.scanner.PositionGeben()
        )
      }
    } else {
      this.fehler.FehlerEintragen(
        "'programm' erwartet",
        this.scanner.PositionGeben()
      )
    }
  }

  /**
   * Parses a comma-separated identifier list and checks for duplicate names.
   */
  NamenslisteAuswerten(
    lokaleBezeichner: Map<string, BezeichnerFrame>
  ): string[] {
    let name
    let namen = []

    this.aktToken = this.scanner.NächstesToken() //Skip var // attribut
    if (this.aktToken != ScannerToken.bezeichner) {
      this.fehler.FehlerEintragen(
        'Bezeichner erwartet',
        this.scanner.PositionGeben()
      )
      this.SkipBisZeile()
      this.aktToken = this.scanner.NächstesToken() //Skip '\n'
    } else {
      do {
        name = this.scanner.BezeichnerGeben()
        if (this.bezeichner.has(name) || namen.indexOf(name) != -1) {
          this.fehler.FehlerEintragen(
            'Bezeichner schon vereinbart',
            this.scanner.PositionGeben()
          )
        } else {
          namen.push(name)
        }
        this.aktToken = this.scanner.NächstesToken()
        if (this.aktToken == ScannerToken.komma) {
          this.aktToken = this.scanner.NächstesToken() //Skip ','
        }
      } while (this.aktToken == ScannerToken.bezeichner)
    }
    return namen
  }

  /**
   * Parses a scalar or fixed-size array type declaration.
   */
  TypenangabeAuswerten(): TypGanzzahl {
    let name
    let typ = new TypGanzzahl()
    if (this.aktToken == ScannerToken.bezeichner) {
      name = this.scanner.BezeichnerGeben()
      if (
        !this.bezeichner.has(name) ||
        this.bezeichner.get(name).ArtGeben() != Bezeichnerart.typ
      ) {
        this.fehler.FehlerEintragen(
          'Typenbezeichner erwartet',
          this.scanner.PositionGeben()
        )
      } else {
        typ = this.bezeichner.get(name).TypGeben()
      }
      this.aktToken = this.scanner.NächstesToken() //Skip Typ
    } else if (this.aktToken == ScannerToken.feld_token) {
      this.aktToken = this.scanner.NächstesToken()
      let elementtyp = new TypGanzzahl()
      let elementAnzahl = 10 //Dummywert
      if (this.aktToken == ScannerToken.kleiner) {
        this.aktToken = this.scanner.NächstesToken()
        if (this.aktToken == ScannerToken.bezeichner) {
          name = this.scanner.BezeichnerGeben()
          if (
            !this.bezeichner.has(name) ||
            this.bezeichner.get(name).ArtGeben() != Bezeichnerart.typ
          ) {
            this.fehler.FehlerEintragen(
              'Typenbezeichner erwartet',
              this.scanner.PositionGeben()
            )
          } else {
            elementtyp = this.bezeichner.get(name).TypGeben()
          }
          this.aktToken = this.scanner.NächstesToken()
          if (this.aktToken == ScannerToken.größer) {
            this.aktToken = this.scanner.NächstesToken()
            if (this.aktToken == ScannerToken.eckigeauf) {
              this.aktToken = this.scanner.NächstesToken()
              if (this.aktToken == ScannerToken.zahl) {
                let zahl = this.scanner.ZahlGeben()
                if (zahl > 0 && zahl <= 32767) {
                  elementAnzahl = zahl
                } else {
                  this.fehler.FehlerEintragen(
                    'Die Elementanzahl muss größer 0 und kleiner als 32768 sein.',
                    this.scanner.PositionGeben()
                  )
                }
                this.aktToken = this.scanner.NächstesToken()
                if (this.aktToken == ScannerToken.eckigezu) {
                  this.aktToken = this.scanner.NächstesToken()
                } else {
                  this.fehler.FehlerEintragen(
                    "']' erwartet",
                    this.scanner.PositionGeben()
                  )
                  this.SkipBisZeile()
                }
              } else {
                this.fehler.FehlerEintragen(
                  'Zahl erwartet',
                  this.scanner.PositionGeben()
                )
                this.SkipBisZeile()
              }
            } else {
              this.fehler.FehlerEintragen(
                "'[' erwartet",
                this.scanner.PositionGeben()
              )
              this.SkipBisZeile()
            }
          } else {
            this.fehler.FehlerEintragen(
              "'>' erwartet",
              this.scanner.PositionGeben()
            )
            this.SkipBisZeile()
          }
        }
      } else {
        this.fehler.FehlerEintragen(
          "'<' erwartet",
          this.scanner.PositionGeben()
        )
        this.SkipBisZeile()
      }
      typ = new TypFeld(elementAnzahl, elementtyp)
    }
    return typ
  }

  /**
   * Parses a method signature, local declarations, and method body.
   */
  MethodenVereinbarung(): BezeichnerMethode {
    let parameterliste: BezeichnerFrame[] = []
    let lokaleBezeichner = new Map<string, BezeichnerFrame>()
    let restyp = new TypLeer()
    let anweisungen: Anweisung[] = []
    let methodenname = 'dummy'

    this.aktToken = this.scanner.NächstesToken() //skip 'methode'
    if (this.aktToken == ScannerToken.bezeichner) {
      methodenname = this.scanner.BezeichnerGeben()
      this.aktToken = this.scanner.NächstesToken() //skip Methodenname
    } else {
      this.fehler.FehlerEintragen(
        'Methodenname erwartet',
        this.scanner.PositionGeben()
      )
      if (this.aktToken != ScannerToken.klammerauf) {
        this.aktToken = this.scanner.NächstesToken() //skip was auch immer
      }
    }
    if (this.aktToken == ScannerToken.klammerauf) {
      this.aktToken = this.scanner.NächstesToken() //skip '('
    } else {
      this.fehler.FehlerEintragen("'(' erwartet", this.scanner.PositionGeben())
      if (
        this.aktToken != ScannerToken.klammerzu &&
        this.aktToken != ScannerToken.bezeichner &&
        this.aktToken != ScannerToken.zeile
      ) {
        this.aktToken = this.scanner.NächstesToken() //skip was auch immer
      }
    }
    while (this.aktToken == ScannerToken.bezeichner) //Parameterliste abarbeiten
    {
      let name = this.scanner.BezeichnerGeben()
      this.aktToken = this.scanner.NächstesToken() //skip Bezeichner
      if (this.aktToken == ScannerToken.doppelpunkt) {
        this.aktToken = this.scanner.NächstesToken() //skip ':'
        const typ = this.TypenangabeAuswerten()
        for (const p of parameterliste) {
          p.OffestErhöhen(typ.SpeicherbedarfGeben())
        }
        const bez = new BezeichnerFrame(name, Bezeichnerart.variable, typ, 1)
        parameterliste.push(bez)
        lokaleBezeichner.set(name, bez)
      } else {
        this.fehler.FehlerEintragen(
          "':' erwartet",
          this.scanner.PositionGeben()
        )
      }
      if (this.aktToken == ScannerToken.komma) {
        this.aktToken = this.scanner.NächstesToken() //skip ','
      } else if (this.aktToken != ScannerToken.klammerzu) {
        this.fehler.FehlerEintragen(
          "')' erwartet",
          this.scanner.PositionGeben()
        )
        if (this.aktToken != ScannerToken.zeile) {
          this.aktToken = this.scanner.NächstesToken() //skip was auch immer
        }
      }
    }
    if (this.aktToken == ScannerToken.klammerzu) {
      this.aktToken = this.scanner.NächstesToken() //skip ')'
    } else {
      this.fehler.FehlerEintragen("')' erwartet", this.scanner.PositionGeben())
      if (
        this.aktToken != ScannerToken.zeile &&
        this.aktToken != ScannerToken.pfeil
      ) {
        this.aktToken = this.scanner.NächstesToken() //skip was auch immer
      }
    }
    if (this.aktToken == ScannerToken.pfeil) {
      this.aktToken = this.scanner.NächstesToken() //skip '->'
      restyp = this.TypenangabeAuswerten()
      if (restyp.TypGeben() == Typ.feld) //Platz für Rückgabeadresse
      {
        for (const p of parameterliste) {
          p.OffestErhöhen(1)
        }
      }
    }
    if (this.aktToken != ScannerToken.zeile) {
      this.fehler.FehlerEintragen(
        'Zeilenwechsel erwartet',
        this.scanner.PositionGeben()
      )
      this.SkipBisZeile()
    }
    this.aktToken = this.scanner.NächstesToken() //skip '\n'

    let aktOffset = -1
    while (
      this.aktToken == ScannerToken.var_token ||
      this.aktToken == ScannerToken.zeile
    ) // Variablenvereinbarungen
    {
      if (this.aktToken == ScannerToken.var_token) {
        let namen = this.NamenslisteAuswerten(lokaleBezeichner)
        if (this.aktToken == ScannerToken.doppelpunkt) {
          this.aktToken = this.scanner.NächstesToken() //Skip ':'
          const typ = this.TypenangabeAuswerten()
          for (const n of namen) {
            lokaleBezeichner.set(
              n,
              new BezeichnerFrame(n, Bezeichnerart.variable, typ, aktOffset)
            )
            aktOffset -= typ.SpeicherbedarfGeben()
          }
        } else {
          this.fehler.FehlerEintragen(
            'Typenbezeichner erwartet',
            this.scanner.PositionGeben()
          )
          this.SkipBisZeile()
        }
        this.aktToken = this.scanner.NächstesToken() //Skip '\n'
      } else {
        this.aktToken = this.scanner.NächstesToken()
      }
    }

    if (this.aktToken != ScannerToken.endemethoden_token) {
      this.aktTiefe = 0
      this.maxTiefe = 0
      anweisungen = this.Block()
      if (this.aktToken != ScannerToken.endemethoden_token) {
        this.fehler.FehlerEintragen(
          "'endemethode' erwartet",
          this.scanner.PositionGeben()
        )
      }
      this.aktToken = this.scanner.NächstesToken()
    }

    return new BezeichnerMethode(
      methodenname,
      -aktOffset + this.maxTiefe - 1,
      restyp,
      lokaleBezeichner,
      parameterliste,
      anweisungen
    )
  }

  /**
   * Parses a sequence of statements up to the active block terminator.
   */
  Block(): Anweisung[] {
    let anweisungen = []
    while (!this.BlockendeTesten() && this.aktToken != ScannerToken.eof) {
      if (this.aktToken == ScannerToken.bezeichner) {
        const name = this.scanner.BezeichnerGeben()
        this.aktToken = this.scanner.NächstesToken()
        if (this.aktToken == ScannerToken.klammerauf) {
          anweisungen.push(this.Prozeduraufruf(name))
        } else {
          anweisungen.push(this.Zuweisung(name))
        }
      } else if (this.aktToken == ScannerToken.falls_token) {
        anweisungen.push(this.BedingteAnweisung())
      } else if (this.aktToken == ScannerToken.wiederhole_token) {
        this.aktToken = this.scanner.NächstesToken()
        if (this.aktToken == ScannerToken.solange_token) {
          this.aktToken = this.scanner.NächstesToken()
          anweisungen.push(this.WiederholungEingang())
        } else {
          anweisungen.push(this.WiederholungEnde())
        }
      } else if (this.aktToken == ScannerToken.zähle_token) {
        anweisungen.push(this.WiederholungZaehl())
      } else if (this.aktToken == ScannerToken.für_token) {
        anweisungen.push(this.WiederholungAlle())
      } else if (this.aktToken == ScannerToken.unterscheide_token) {
        anweisungen.push(this.MehrfachAuswahl())
      } else if (this.aktToken == ScannerToken.return_token) {
        anweisungen.push(this.RückkehrAnweisung())
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          'Zeilenwechsel erwartet',
          this.scanner.PositionGeben()
        )
        this.SkipBisZeile()
        this.aktToken = this.scanner.NächstesToken()
      }
    }
    return anweisungen
  }

  /**
   * Parses an assignment target and value into a statement node.
   */
  Zuweisung(ergebnisName: any): Zuweisung {
    let index = null
    if (this.aktToken == ScannerToken.eckigeauf) {
      this.aktToken = this.scanner.NächstesToken()
      index = this.AusdruckOder()
      if (this.aktToken == ScannerToken.eckigezu) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          "']' erwartet",
          this.scanner.PositionGeben()
        )
      }
    }
    if (this.aktToken == ScannerToken.zuweisung) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen("'=' erwartet", this.scanner.PositionGeben())
      if (this.aktToken == ScannerToken.gleich) //'=='
      {
        this.aktToken = this.scanner.NächstesToken()
      }
    }
    const ziel = new BezeichnerAusdruck(
      this.scanner.PositionGeben(),
      ergebnisName,
      index
    )
    ziel.IstZielSetzen()
    const pos = this.scanner.PositionGeben()
    const zeile = this.scanner.ZeileGeben()
    const wert = this.AusdruckOder()
    return new Zuweisung(pos, zeile, ziel, wert)
  }

  /**
   * Parses a procedure call and its comma-separated argument expressions.
   */
  Prozeduraufruf(methodenName: any): ProzedurAufruf {
    const pos = this.scanner.PositionGeben()
    const zeile = this.scanner.ZeileGeben()
    this.aktToken = this.scanner.NächstesToken() //Skip '('
    let parameter = []
    if (this.aktToken != ScannerToken.klammerzu) {
      parameter.push(this.AusdruckOder())
      while (this.aktToken == ScannerToken.komma) {
        this.aktToken = this.scanner.NächstesToken() //Skip ','
        parameter.push(this.AusdruckOder())
      }
    }
    if (this.aktToken != ScannerToken.klammerzu) {
      this.fehler.FehlerEintragen("')' erwartet", this.scanner.PositionGeben())
      this.SkipBisZeile()
    } else {
      this.aktToken = this.scanner.NächstesToken() //Skip ')'
    }
    return new ProzedurAufruf(pos, zeile, methodenName, parameter)
  }

  /**
   * Parses a chain of logical OR expressions.
   */
  AusdruckOder(): Ausdruck {
    let vergleich = this.AusdruckUnd()
    while (this.aktToken == ScannerToken.oder) {
      this.aktToken = this.scanner.NächstesToken()
      vergleich = new BinaerAusdruck(
        this.scanner.PositionGeben(),
        ScannerToken.oder,
        vergleich,
        this.AusdruckUnd()
      )
    }
    return vergleich
  }

  /**
   * Parses a chain of logical AND expressions.
   */
  AusdruckUnd(): Ausdruck {
    let vergleich = this.AusdruckVergleich()
    while (this.aktToken == ScannerToken.und) {
      this.aktToken = this.scanner.NächstesToken()
      vergleich = new BinaerAusdruck(
        this.scanner.PositionGeben(),
        ScannerToken.und,
        vergleich,
        this.AusdruckVergleich()
      )
    }
    return vergleich
  }

  /**
   * Parses an optional comparison between arithmetic expressions.
   */
  AusdruckVergleich(): Ausdruck {
    let ausdruck1 = this.AusdruckStrich()
    if (
      this.aktToken >= ScannerToken.gleich &&
      this.aktToken <= ScannerToken.größergleich
    ) {
      const operator = this.aktToken
      this.aktToken = this.scanner.NächstesToken()
      const pos = this.scanner.PositionGeben()
      const ausdruck2 = this.AusdruckStrich()
      ausdruck1 = new BinaerAusdruck(pos, operator, ausdruck1, ausdruck2)
    }
    return ausdruck1
  }

  /**
   * Parses addition and subtraction with left associativity.
   */
  AusdruckStrich(): Ausdruck {
    let summand1 = this.AusdruckPunkt()
    while (
      this.aktToken == ScannerToken.plus ||
      this.aktToken == ScannerToken.minus
    ) {
      const operator = this.aktToken
      this.aktToken = this.scanner.NächstesToken()
      const pos = this.scanner.PositionGeben()
      const summand2 = this.AusdruckPunkt()
      summand1 = new BinaerAusdruck(pos, operator, summand1, summand2)
    }
    return summand1
  }

  /**
   * Parses multiplication, division, and remainder with left associativity.
   */
  AusdruckPunkt(): Ausdruck {
    let faktor1 = this.Faktor()
    while (
      this.aktToken == ScannerToken.mal ||
      this.aktToken == ScannerToken.geteilt ||
      this.aktToken == ScannerToken.rest
    ) {
      const operator = this.aktToken
      this.aktToken = this.scanner.NächstesToken()
      const pos = this.scanner.PositionGeben()
      const faktor2 = this.Faktor()
      faktor1 = new BinaerAusdruck(pos, operator, faktor1, faktor2)
    }
    return faktor1
  }

  /**
   * Parses a primary expression, function call, array access, or unary
   * operation.
   */
  Faktor(): Ausdruck {
    let ergebnis
    if (this.aktToken == ScannerToken.bezeichner) {
      const name = this.scanner.BezeichnerGeben()
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken == ScannerToken.klammerauf) {
        this.aktToken = this.scanner.NächstesToken() //Skip '('
        let parameter = []
        if (this.aktToken != ScannerToken.klammerzu) {
          parameter.push(this.AusdruckOder())
          while (this.aktToken == ScannerToken.komma) {
            this.aktToken = this.scanner.NächstesToken() //Skip ','
            parameter.push(this.AusdruckOder())
          }
        }
        if (this.aktToken != ScannerToken.klammerzu) {
          this.fehler.FehlerEintragen(
            "')' erwartet",
            this.scanner.PositionGeben()
          )
          this.SkipBisZeile()
        } else {
          this.aktToken = this.scanner.NächstesToken() //Skip ')'
        }
        ergebnis = new AufrufAusdruck(
          this.scanner.PositionGeben(),
          name,
          parameter
        )
      } else {
        let index = null
        if (this.aktToken == ScannerToken.eckigeauf) {
          this.aktToken = this.scanner.NächstesToken()
          index = this.AusdruckOder()
          if (this.aktToken == ScannerToken.eckigezu) {
            this.aktToken = this.scanner.NächstesToken()
          } else {
            this.fehler.FehlerEintragen(
              "']' erwartet",
              this.scanner.PositionGeben()
            )
            if (
              !this.BlockendeTesten() &&
              this.aktToken != ScannerToken.zeile
            ) {
              this.aktToken = this.scanner.NächstesToken() // Skip, um die Quelle abzuarbeiten.
            }
          }
        }
        ergebnis = new BezeichnerAusdruck(
          this.scanner.PositionGeben(),
          name,
          index
        )
      }
    } else if (this.aktToken == ScannerToken.zahl) {
      ergebnis = new KonstantenAusdruck(
        this.scanner.PositionGeben(),
        this.scanner.ZahlGeben()
      )
      this.aktToken = this.scanner.NächstesToken()
    } else if (this.aktToken == ScannerToken.klammerauf) {
      this.aktToken = this.scanner.NächstesToken()
      ergebnis = this.AusdruckOder()
      if (this.aktToken == ScannerToken.klammerzu) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          "')' erwartet",
          this.scanner.PositionGeben()
        )
        if (!this.BlockendeTesten() && this.aktToken != ScannerToken.zeile) {
          this.aktToken = this.scanner.NächstesToken() // Skip, um die Quelle abzuarbeiten.
        }
      }
    } else if (this.aktToken == ScannerToken.nicht) {
      this.aktToken = this.scanner.NächstesToken()
      ergebnis = new UnaerAusdruck(
        this.scanner.PositionGeben(),
        ScannerToken.nicht,
        this.Faktor()
      )
    } else if (this.aktToken == ScannerToken.plus) {
      this.aktToken = this.scanner.NächstesToken()
      ergebnis = new UnaerAusdruck(
        this.scanner.PositionGeben(),
        ScannerToken.plus,
        this.Faktor()
      )
    } else if (this.aktToken == ScannerToken.minus) {
      this.aktToken = this.scanner.NächstesToken()
      ergebnis = new UnaerAusdruck(
        this.scanner.PositionGeben(),
        ScannerToken.minus,
        this.Faktor()
      )
    } else {
      this.fehler.FehlerEintragen(
        "Bezeichner, Zahl 'nicht' oder '(' erwartet",
        this.scanner.PositionGeben()
      )
      ergebnis = new KonstantenAusdruck(this.scanner.PositionGeben(), 0)
      if (!this.BlockendeTesten()) {
        this.aktToken = this.scanner.NächstesToken() // Skip, um die Quelle abzuarbeiten.
      }
    }
    return ergebnis
  }

  /**
   * Parses a conditional with optional else-if and else branches.
   */
  BedingteAnweisung(): Anweisung {
    this.aktToken = this.scanner.NächstesToken() // Skip falls
    const pos = this.scanner.PositionGeben()
    const zeile = this.scanner.ZeileGeben()
    const bedingungFalls = this.AusdruckOder()
    if (this.aktToken == ScannerToken.dann_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        "'dann' erwartet",
        this.scanner.PositionGeben()
      )
    }
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.FehlerEintragen(
        'Zeilenwechsel erwartet',
        this.scanner.PositionGeben()
      )
    }
    const anweisungenFalls = this.Block()
    let anweisungenSonstFalls: Anweisung[][] = [[]]
    let bedingungenSonstFalls: Ausdruck[] = []
    while (this.aktToken == ScannerToken.sonstfalls_token) {
      this.aktToken = this.scanner.NächstesToken() // Skip sonstfalls
      bedingungenSonstFalls.push(this.AusdruckOder())
      if (this.aktToken == ScannerToken.dann_token) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          "'dann' erwartet",
          this.scanner.PositionGeben()
        )
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
      } else {
        this.fehler.FehlerEintragen(
          'Zeilenwechsel erwartet',
          this.scanner.PositionGeben()
        )
      }
      anweisungenSonstFalls.push(this.Block())
    }
    let anweisungenSonst: Anweisung[] = []
    if (this.aktToken == ScannerToken.sonst_token) {
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
      } else {
        this.fehler.FehlerEintragen(
          'Zeilenwechsel erwartet',
          this.scanner.PositionGeben()
        )
      }
      anweisungenSonst = this.Block()
    }
    if (this.aktToken != ScannerToken.endefalls_token) {
      this.fehler.FehlerEintragen(
        "'endefalls' erwartet",
        this.scanner.PositionGeben()
      )
    }
    this.aktToken = this.scanner.NächstesToken()
    return new BedingteAnweisung(
      pos,
      zeile,
      bedingungFalls,
      anweisungenFalls,
      bedingungenSonstFalls,
      anweisungenSonstFalls,
      anweisungenSonst
    )
  }

  /**
   * Parses a selection statement and its labeled cases.
   */
  MehrfachAuswahl(): Anweisung {
    let label: number[][] = [[]]
    let anweisungen: Anweisung[][] = [[]]
    let anweisungenSonst: Anweisung[] = []
    this.aktToken = this.scanner.NächstesToken() //Skip unterscheide
    const pos = this.scanner.PositionGeben()
    const zeile = this.scanner.ZeileGeben()
    const selektor = this.AusdruckOder()
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip unterscheide
    } else {
      this.fehler.FehlerEintragen(
        'Zeilenwechsel erwartet',
        this.scanner.PositionGeben()
      )
    }
    while (this.aktToken == ScannerToken.fall_token) {
      this.aktToken = this.scanner.NächstesToken() //Skip fall
      let zahl = 0
      if (this.aktToken == ScannerToken.zahl) {
        zahl = this.scanner.ZahlGeben()
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          'Zahl erwartet',
          this.scanner.PositionGeben()
        )
      }
      let ok = true
      for (const l of label) {
        if (l.indexOf(zahl) != -1) {
          this.fehler.FehlerEintragen(
            'Auswahlwert darf nicht doppelt vorkommen',
            this.scanner.PositionGeben()
          )
          ok = false
        }
      }
      if (ok) {
        let neu = []
        neu.push(zahl)
        label.push(neu)
      }
      while (this.aktToken == ScannerToken.komma) {
        this.aktToken = this.scanner.NächstesToken()
        zahl = 0
        if (this.aktToken == ScannerToken.zahl) {
          zahl = this.scanner.ZahlGeben()
          this.aktToken = this.scanner.NächstesToken()
        } else {
          this.fehler.FehlerEintragen(
            'Zahl erwartet',
            this.scanner.PositionGeben()
          )
        }
        ok = true
        for (const l of label) {
          if (l.indexOf(zahl) != -1) {
            this.fehler.FehlerEintragen(
              'Auswahlwert darf nicht doppelt vorkommen',
              this.scanner.PositionGeben()
            )
            ok = false
          }
        }
        if (ok) {
          label[label.length - 1].push(zahl)
        }
      }
      if (this.aktToken == ScannerToken.doppelpunkt) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          "':' erwartet",
          this.scanner.PositionGeben()
        )
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken() //Skip unterscheide
      } else {
        this.fehler.FehlerEintragen(
          'Zeilenwechsel erwartet',
          this.scanner.PositionGeben()
        )
      }
      anweisungen.push(this.Block())
    }
    if (this.aktToken == ScannerToken.sonst_token) {
      this.aktToken = this.scanner.NächstesToken() //Skip sonst
      if (this.aktToken == ScannerToken.doppelpunkt) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          "':' erwartet",
          this.scanner.PositionGeben()
        )
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken() //Skip unterscheide
      } else {
        this.fehler.FehlerEintragen(
          'Zeilenwechsel erwartet',
          this.scanner.PositionGeben()
        )
      }
      anweisungenSonst = this.Block()
    }
    if (this.aktToken == ScannerToken.endeunterscheide_token) {
      this.aktToken = this.scanner.NächstesToken() //Skip endeunterscheide
    } else {
      this.fehler.FehlerEintragen(
        "'endeunterscheide' erwartet",
        this.scanner.PositionGeben()
      )
    }
    return new MehrfachAuswahl(
      pos,
      zeile,
      selektor,
      label,
      anweisungen,
      anweisungenSonst
    )
  }

  /**
   * Parses a condition-first loop and its body.
   */
  WiederholungEingang(): Anweisung {
    const pos = this.scanner.PositionGeben()
    const zeile = this.scanner.ZeileGeben()
    const bedingung = this.AusdruckOder()
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.FehlerEintragen(
        'Zeilenwechsel erwartet',
        this.scanner.PositionGeben()
      )
    }
    const anweisungen = this.Block()
    if (this.aktToken != ScannerToken.endewiederhole_token) {
      this.fehler.FehlerEintragen(
        "'endewiederhole' erwartet",
        this.scanner.PositionGeben()
      )
    } else {
      this.aktToken = this.scanner.NächstesToken() //Skip 'endewiederhole'
    }
    return new WiederholungEingang(pos, zeile, bedingung, anweisungen)
  }

  /**
   * Parses a condition-last loop and its body.
   */
  WiederholungEnde(): Anweisung {
    const anweisungen = this.Block()
    if (this.aktToken == ScannerToken.bis_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        "'bis' erwartet",
        this.scanner.PositionGeben()
      )
    }
    const pos = this.scanner.PositionGeben()
    const zeile = this.scanner.ZeileGeben()
    const bedingung = this.AusdruckOder()
    return new WiederholungEnde(pos, zeile, bedingung, anweisungen)
  }

  /**
   * Parses a counted loop with bounds and an optional nonzero step.
   */
  WiederholungZaehl(): Anweisung {
    let schritt
    let zählerName
    this.aktTiefe += 1
    if (this.aktTiefe > this.maxTiefe) {
      this.maxTiefe = this.aktTiefe
    }
    this.aktToken = this.scanner.NächstesToken() // Skip zähle
    if (this.aktToken == ScannerToken.bezeichner) {
      zählerName = this.scanner.BezeichnerGeben()
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        'Bezeichner erwartet',
        this.scanner.PositionGeben()
      )
      zählerName = 'dummy'
    }
    const pos = this.scanner.PositionGeben()
    const zeile = this.scanner.ZeileGeben()
    if (this.aktToken == ScannerToken.von_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        "'von' erwartet",
        this.scanner.PositionGeben()
      )
    }
    const start = this.AusdruckOder()
    if (this.aktToken == ScannerToken.bis_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        "'bis' erwartet",
        this.scanner.PositionGeben()
      )
    }
    const ende = this.AusdruckOder()
    if (this.aktToken == ScannerToken.schritt_token) {
      this.aktToken = this.scanner.NächstesToken()
      let negativ = false
      if (this.aktToken == ScannerToken.plus) {
        this.aktToken = this.scanner.NächstesToken()
      } else if (this.aktToken == ScannerToken.minus) {
        this.aktToken = this.scanner.NächstesToken()
        negativ = true
      }
      if (this.aktToken == ScannerToken.zahl) {
        schritt = this.scanner.ZahlGeben()
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.FehlerEintragen(
          'Zahl erwartet',
          this.scanner.PositionGeben()
        )
        schritt = 1
      }
      if (negativ) {
        schritt = -schritt
      }
      if (schritt == 0) {
        this.fehler.FehlerEintragen(
          'Die Schrittweite darf nicht 0 sein',
          this.scanner.PositionGeben()
        )
        schritt = 1
      }
    } else {
      schritt = 1
    }
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.FehlerEintragen(
        'Zeilenwechsel erwartet',
        this.scanner.PositionGeben()
      )
    }
    const anweisungen = this.Block()
    if (this.aktToken == ScannerToken.endezähle_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        "'endezähle' erwartet",
        this.scanner.PositionGeben()
      )
    }
    this.aktTiefe -= 1
    return new WiederholungZaehler(
      pos,
      zeile,
      zählerName,
      start,
      ende,
      schritt,
      anweisungen
    )
  }

  /**
   * Parses a loop that iterates over every element of an array.
   */
  WiederholungAlle(): Anweisung {
    let werteName
    this.aktTiefe += 1
    if (this.aktTiefe > this.maxTiefe) {
      this.maxTiefe = this.aktTiefe
    }
    this.aktToken = this.scanner.NächstesToken() // Skip für
    if (this.aktToken == ScannerToken.alle_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        "'alle' erwartet",
        this.scanner.PositionGeben()
      )
    }
    if (this.aktToken == ScannerToken.bezeichner) {
      werteName = this.scanner.BezeichnerGeben()
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen(
        'Bezeichner erwartet',
        this.scanner.PositionGeben()
      )
      werteName = 'dummy'
    }
    const pos = this.scanner.PositionGeben()
    const zeile = this.scanner.ZeileGeben()
    if (this.aktToken == ScannerToken.in_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.FehlerEintragen("'in' erwartet", this.scanner.PositionGeben())
    }
    const werte = this.AusdruckOder()
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.FehlerEintragen(
        'Zeilenwechsel erwartet',
        this.scanner.PositionGeben()
      )
    }
    const anweisungen = this.Block()
    if (this.aktToken != ScannerToken.endefür_token) {
      this.fehler.FehlerEintragen(
        "'endefür' erwartet",
        this.scanner.PositionGeben()
      )
    }
    this.aktToken = this.scanner.NächstesToken()
    this.aktTiefe -= 1
    return new WiederholungAlle(pos, zeile, werteName, werte, anweisungen)
  }

  /**
   * Parses a method return statement and its optional result expression.
   */
  RückkehrAnweisung(): RueckkehrAnweisung {
    this.aktToken = this.scanner.NächstesToken() // Skip 'return'
    const pos = this.scanner.PositionGeben()
    const zeile = this.scanner.ZeileGeben()
    let wert = null
    if (this.aktToken != ScannerToken.zeile) {
      wert = this.AusdruckOder()
    }
    return new RueckkehrAnweisung(pos, zeile, wert)
  }

  /**
   * Emits storage for global variables and compiler-generated temporaries.
   */
  VariableAusgeben(): void {
    for (const bez of this.bezeichner.values()) {
      if (bez.ArtGeben() == Bezeichnerart.variable) {
        this.ausgabe.MarkeUndBefehlEintragen(bez.NamenGeben(), 'WORD', '0')
        if (bez.TypGeben().SpeicherbedarfGeben() > 1) {
          for (let i = 2; i <= bez.TypGeben().SpeicherbedarfGeben(); i += 1) {
            this.ausgabe.BefehlEintragen('WORD', '0')
          }
        }
      }
    }
  }

  /**
   * Generates machine instructions from the parsed declarations and statements.
   */
  Pass2(): void {
    let stack
    this.ausgabe.BefehlEintragen('JMP', 'M$Start')

    for (let bez of this.bezeichner.values()) {
      if (bez instanceof BezeichnerMethode) {
        const methode = bez
        stack = new StackVerwaltung()
        const lokaleLänge = methode.FramegrößeGeben()
        const markeReturn = this.ausgabe.MarkennummerGeben()
        RueckkehrAnweisung_aussprungMarke = markeReturn
        RueckkehrAnweisung_resTyp = methode.TypGeben()
        this.ausgabe.MarkeEintragen(methode.NamenGeben())
        if (lokaleLänge > 0) {
          this.ausgabe.BefehlEintragen('RSV', '$' + lokaleLänge)
          stack.LokalenPlatzBelegen(lokaleLänge)
        }

        this.aktTiefe = 0
        for (let a of methode.AnweisungenGeben()) {
          a.Abarbeiten(
            this.ausgabe,
            stack,
            this.bezeichner,
            methode.LokaleVariableGeben(),
            [],
            this.fehler
          )
        }

        this.ausgabe.MarkeEintragen('M$' + markeReturn)
        if (lokaleLänge > 0) {
          this.ausgabe.BefehlEintragen('REL', '$' + lokaleLänge)
          stack.Inkrementieren2(lokaleLänge)
        }
        this.ausgabe.BefehlEintragen('RTS', '')
      }
    }

    this.aktTiefe = 0
    const markeReturn = this.ausgabe.MarkennummerGeben()
    stack = new StackVerwaltung()
    RueckkehrAnweisung_aussprungMarke = markeReturn
    this.ausgabe.MarkeEintragen('M$Start')
    if (this.maxTiefeProgramm > 0) {
      this.ausgabe.BefehlEintragen('RSV', '$' + this.maxTiefeProgramm)
      stack.LokalenPlatzBelegen(this.maxTiefeProgramm)
    }
    for (let a of this.anweisungenRumpf) {
      a.Abarbeiten(
        this.ausgabe,
        stack,
        this.bezeichner,
        new Map(),
        [],
        this.fehler
      )
    }
    this.ausgabe.MarkeEintragen('M$' + markeReturn)
    if (this.maxTiefeProgramm > 0) {
      this.ausgabe.BefehlEintragen('REL', '$' + this.maxTiefeProgramm)
      stack.Inkrementieren2(this.maxTiefeProgramm)
    }
    this.ausgabe.BefehlEintragen('HALT', '')
  }
}
