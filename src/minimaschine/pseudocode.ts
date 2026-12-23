/**
 * @module
 *
 * Parses simple and extended Minimaschine pseudocode and generates assembler
 * output.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js|Original Javascript source code}
 */

import type { ErrorManager } from './error-manager.js'

/**
 * Accumulates labels, instructions, and operands before assembly output.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L5|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L8|Original Javascript source code}
 */
class Codeablage {
  /**
   * Stores marken.
   */
  declare marken: string[]
  /**
   * Stores befehle.
   */
  declare befehle: string[]
  /**
   * Stores adressteile.
   */
  declare adressteile: (string | null)[]
  /**
   * Stores markennummer.
   */
  declare markennummer: number

  /**
   * Initializes empty instruction, operand, and label lists.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L9|Original Javascript source code}
   */
  constructor() {
    this.marken = []
    this.befehle = []
    this.adressteile = []
    this.markennummer = 0
  }

  /**
   * Adds a label at the current output position.
   *
   * @param marke - Label to add.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L16|Original Javascript source code}
   */
  MarkeEintragen(marke: string): void {
    this.MarkeUndBefehlEintragen(marke, '', '')
  }

  /**
   * Adds an instruction and its operand at the current output position.
   *
   * @param befehl - Assembly instruction.
   * @param adresse - Optional operand text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L17|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L20|Original Javascript source code}
   */
  BefehlEintragen(befehl: string, adresse: string | null): void {
    this.MarkeUndBefehlEintragen('', befehl, adresse)
  }

  /**
   * Adds one output line containing an optional label, instruction, and
   * operand.
   *
   * @param marke - Label to add.
   * @param befehl - Assembly instruction.
   * @param adresse - Optional operand text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L23|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L24|Original Javascript source code}
   */
  MarkeUndBefehlEintragen(
    marke: string,
    befehl: string,
    adresse: string | null
  ): void {
    this.marken.push(marke)
    this.befehle.push(befehl)
    this.adressteile.push(adresse)
  }

  /**
   * Returns the index of the most recently emitted line.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L29|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L30|Original Javascript source code}
   */
  CodepositionGeben(): number {
    return this.befehle.length - 1
  }

  /**
   * Replaces a branch at the given output position with its inverse.
   *
   * @param pos - One-based or generated output position.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L33|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L34|Original Javascript source code}
   */
  SprungInvertieren(pos: number): void {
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
   *
   * @param pos - One-based or generated output position.
   * @param adressteil - Value supplied as adressteil.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L62|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L66|Original Javascript source code}
   */
  AdressteilSetzen(pos: number, adressteil: string): void {
    this.adressteile[pos] = adressteil
  }

  /**
   * Allocates and returns the next generated label number.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L66|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L70|Original Javascript source code}
   */
  MarkennummerGeben(): number {
    this.markennummer += 1
    return this.markennummer
  }

  /**
   * Serializes the accumulated output as assembler source.
   *
   * @returns The generated or requested string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/CodeAblage.java#L71|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L75|Original Javascript source code}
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
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L97|Original Javascript source code}
 */
class StackVerwaltung {
  /**
   * Stores offset.
   */
  declare offset: number
  /**
   * Stores lokaleLänge.
   */
  declare lokaleLänge: number
  /**
   * Starts with no allocated stack storage.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L98|Original Javascript source code}
   */
  constructor() {
    this.offset = 0
    this.lokaleLänge = 0
  }

  /**
   * Moves the current stack offset down by one word.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L7|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L103|Original Javascript source code}
   */
  Dekrementieren(): void {
    this.offset -= 1
  }

  /**
   * Moves the current stack offset up by one word.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L107|Original Javascript source code}
   */
  Inkrementieren(): void {
    this.offset += 1
  }

  /**
   * Reserves the specified number of words below the current offset.
   *
   * @param länge - Value supplied as länge.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L15|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L111|Original Javascript source code}
   */
  Dekrementieren2(länge: number): void {
    this.offset -= länge
  }

  /**
   * Releases the specified number of words above the current offset.
   *
   * @param länge - Value supplied as länge.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L19|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L115|Original Javascript source code}
   */
  Inkrementieren2(länge: number): void {
    this.offset += länge
  }

  /**
   * Returns the current stack-relative offset.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L23|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L119|Original Javascript source code}
   */
  OffsetGeben(): number {
    return this.offset
  }

  /**
   * Reserves storage for local variables and records its size.
   *
   * @param länge - Value supplied as länge.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L27|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L123|Original Javascript source code}
   */
  LokalenPlatzBelegen(länge: number): void {
    this.lokaleLänge = länge
    this.offset -= länge
  }

  /**
   * Returns the number of words reserved for local variables.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L32|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L128|Original Javascript source code}
   */
  LokalenPlatzGeben(): number {
    return this.lokaleLänge
  }

  /**
   * Reserves storage for a new variable and returns its resulting offset.
   *
   * @param länge - Value supplied as länge.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/StackVerwaltung.java#L36|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L132|Original Javascript source code}
   */
  OffsetFürNeueVariableGeben(länge: number): number {
    this.offset -= länge
    return this.offset
  }
}

/**
 * Numeric identifiers for the pseudocode type categories.
 */
const Typ: Record<string, number> = {
  ganzzahl: 0,
  wahrheitswert: 1,
  feld: 2,
  leer: 3
}

/**
 * Describes a source-language type and its storage requirements.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypenBeschreibung.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L144|Original Javascript source code}
 */
abstract class TypenBeschreibung {
  /**
   * Returns the category identifier for this type.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypenBeschreibung.java#L4|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L145|Original Javascript source code}
   */
  abstract TypGeben(): number
  /**
   * Returns the number of machine words required by this type.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypenBeschreibung.java#L6|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L147|Original Javascript source code}
   */
  abstract SpeicherbedarfGeben(): number
  /**
   * Reports whether this type has the same category and shape as another.
   *
   * @param typ - Type description to compare.
   *
   * @returns `true` if the condition is met; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypenBeschreibung.java#L8|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L149|Original Javascript source code}
   */
  abstract TypIstGleich(typ: TypenBeschreibung): boolean
}

/**
 * Describes the scalar integer type.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypGanzzahl.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L152|Original Javascript source code}
 */
class TypGanzzahl extends TypenBeschreibung {
  /**
   * @returns The requested numeric value.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypGanzzahl.java#L5|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L153|Original Javascript source code}
   */
  TypGeben(): number {
    return Typ.ganzzahl
  }

  /**
   * @returns The requested numeric value.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypGanzzahl.java#L10|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L157|Original Javascript source code}
   */
  SpeicherbedarfGeben(): number {
    return 1
  }

  /**
   * @param typ - Type description to compare.
   *
   * @returns `true` if the condition is met; otherwise `false`.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypGanzzahl.java#L15|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L161|Original Javascript source code}
   */
  TypIstGleich(typ: TypenBeschreibung): boolean {
    return typ.TypGeben() == Typ.ganzzahl
  }
}

/**
 * Describes the scalar boolean type.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypWahrheitswert.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L166|Original Javascript source code}
 */
class TypWahrheitswert extends TypenBeschreibung {
  /**
   * @returns The requested numeric value.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypWahrheitswert.java#L5|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L167|Original Javascript source code}
   */
  TypGeben(): number {
    return Typ.wahrheitswert
  }

  /**
   * @returns The requested numeric value.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypWahrheitswert.java#L10|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L171|Original Javascript source code}
   */
  SpeicherbedarfGeben(): number {
    return 1
  }

  /**
   * @param typ - Type description to compare.
   *
   * @returns `true` if the condition is met; otherwise `false`.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypWahrheitswert.java#L15|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L175|Original Javascript source code}
   */
  TypIstGleich(typ: TypenBeschreibung): boolean {
    return typ.TypGeben() == Typ.wahrheitswert
  }
}

/**
 * Describes a fixed-size array and its element type.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypFeld.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L180|Original Javascript source code}
 */
class TypFeld extends TypenBeschreibung {
  /**
   * Stores anzahl.
   */
  declare anzahl: number
  /**
   * Stores elementTyp.
   */
  declare elementTyp: TypenBeschreibung
  /**
   * Creates an array type with the specified length and element type.
   *
   * @param anz - Value supplied as anz.
   * @param element - Value supplied as element.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypFeld.java#L7|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L181|Original Javascript source code}
   */
  constructor(anz: number, element: TypGanzzahl) {
    super()
    this.anzahl = anz
    this.elementTyp = element
  }

  /**
   * @returns The requested numeric value.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypFeld.java#L13|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L187|Original Javascript source code}
   */
  TypGeben(): number {
    return Typ.feld
  }

  /**
   * @returns The requested numeric value.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypFeld.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L191|Original Javascript source code}
   */
  SpeicherbedarfGeben(): number {
    return this.anzahl
  }

  /**
   * Returns the type of each array element.
   *
   * @returns The described pseudocode type.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypFeld.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L195|Original Javascript source code}
   */
  ElementTypGeben(): TypenBeschreibung {
    return this.elementTyp
  }

  /**
   * @param typ - Type description to compare.
   *
   * @returns `true` if the condition is met; otherwise `false`.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypFeld.java#L27|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L199|Original Javascript source code}
   */
  TypIstGleich(typ: TypenBeschreibung): boolean {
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
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypLeer.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L211|Original Javascript source code}
 */
class TypLeer extends TypenBeschreibung {
  /**
   * @returns The requested numeric value.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypLeer.java#L5|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L212|Original Javascript source code}
   */
  TypGeben(): number {
    return Typ.leer
  }

  /**
   * @returns The requested numeric value.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypLeer.java#L10|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L216|Original Javascript source code}
   */
  SpeicherbedarfGeben(): number {
    return 0
  }

  /**
   * @param typ - Type description to compare.
   *
   * @returns `true` if the condition is met; otherwise `false`.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TypLeer.java#L15|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L220|Original Javascript source code}
   */
  TypIstGleich(typ: TypenBeschreibung): boolean {
    return typ.TypGeben() == Typ.leer
  }
}

/**
 * Represents a computed value or address during simple pseudocode translation.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Attribut.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L225|Original Javascript source code}
 */
abstract class Attribut {
  /**
   * Stores t.
   */
  declare t: Codeablage
  /**
   * Stores typ.
   */
  declare typ: TypenBeschreibung

  /**
   * Creates a generated-value descriptor with its output sink and type.
   *
   * @param t - Value supplied as t.
   * @param typ - Type description to compare.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Attribut.java#L7|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L226|Original Javascript source code}
   */
  constructor(t: Codeablage, typ: TypenBeschreibung) {
    this.t = t
    this.typ = typ
  }

  //abstract void Laden();

  //abstract void Operation(String operand);

  //abstract void AdresseLaden(boolean addieren);

  /**
   * Returns the source-language type represented by this descriptor.
   *
   * @returns The described pseudocode type.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Attribut.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L237|Original Javascript source code}
   */
  TypGeben(): TypenBeschreibung {
    return this.typ
  }

  /**
   * Loads the represented value into the accumulator.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Attribut.java#L12|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L231|Original Javascript source code}
   */
  abstract Laden(): void

  /**
   * Applies an instruction using the represented value as its operand.
   *
   * @param operand - Value supplied as operand.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Attribut.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L233|Original Javascript source code}
   */
  abstract Operation(operand: string): void

  /**
   * Loads the represented address, optionally adding it to the accumulator.
   *
   * @param addieren - Whether the address should be increased.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Attribut.java#L16|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L235|Original Javascript source code}
   */
  abstract AdresseLaden(addieren: boolean): void
}

/**
 * Represents a value that is already available in the accumulator.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributGeladen.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L242|Original Javascript source code}
 */
class AttributGeladen extends Attribut {
  /**
   * Creates a descriptor for a value already present in the accumulator.
   *
   * @param t - Value supplied as t.
   * @param typ - Type description to compare.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributGeladen.java#L4|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L243|Original Javascript source code}
   */
  constructor(
    t: Codeablage,
    typ: TypFeld | TypGanzzahl | TypGanzzahl | TypWahrheitswert
  ) {
    super(t, typ)
  }

  /**
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributGeladen.java#L9|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L247|Original Javascript source code}
   */
  Laden(): void {
    // Ist schon im Akkumulator
  }

  /**
   * @param operand - Value supplied as operand.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributGeladen.java#L13|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L251|Original Javascript source code}
   */
  Operation(operand: string): void {
    //geht nicht
    this.t.BefehlEintragen(operand + 'ill', null)
  }

  /**
   * @param _addieren - Value supplied as addieren.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributGeladen.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L256|Original Javascript source code}
   */
  AdresseLaden(_addieren: boolean): void {
    //geht nicht
    this.t.BefehlEintragen('ill', null)
  }
}

/**
 * Represents a compile-time constant used during code generation.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributKonstante.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L262|Original Javascript source code}
 */
class AttributKonstante extends Attribut {
  /**
   * Stores wert.
   */
  declare wert: number
  /**
   * Creates a descriptor for a compile-time constant.
   *
   * @param t - Value supplied as t.
   * @param typ - Type description to compare.
   * @param wert - Value supplied as wert.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributKonstante.java#L6|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L263|Original Javascript source code}
   */
  constructor(
    t: Codeablage,
    typ: TypFeld | TypGanzzahl | TypGanzzahl,
    wert: number
  ) {
    super(t, typ)
    this.wert = wert
  }

  /**
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributKonstante.java#L12|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L268|Original Javascript source code}
   */
  Laden(): void {
    this.t.BefehlEintragen('LOADI', '' + this.wert)
  }

  /**
   * @param operand - Value supplied as operand.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributKonstante.java#L17|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L272|Original Javascript source code}
   */
  Operation(operand: string): void {
    this.t.BefehlEintragen(operand + 'I', '' + this.wert)
  }

  /**
   * @param _addieren - Value supplied as addieren.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributKonstante.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L276|Original Javascript source code}
   */
  AdresseLaden(_addieren: boolean): void {
    //geht nicht
    this.t.BefehlEintragen('ill', null)
  }

  /**
   * Returns the constant's numeric value.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributKonstante.java#L26|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L281|Original Javascript source code}
   */
  WertGeben(): number {
    return this.wert
  }
}

/**
 * Represents a named variable used by generated load and operation commands.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributVariable.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L286|Original Javascript source code}
 */
class AttributVariable extends Attribut {
  /**
   * Stores name.
   */
  declare name: string

  /**
   * Creates a descriptor for a named variable.
   *
   * @param t - Value supplied as t.
   * @param typ - Type description to compare.
   * @param name - Value supplied as name.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributVariable.java#L6|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L287|Original Javascript source code}
   */
  constructor(
    t: Codeablage,
    typ: TypFeld | TypGanzzahl | TypGanzzahl,
    name: string
  ) {
    super(t, typ)
    this.name = name
  }

  /**
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributVariable.java#L12|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L292|Original Javascript source code}
   */
  Laden(): void {
    this.t.BefehlEintragen('LOAD', this.name)
  }

  /**
   * @param operand - Value supplied as operand.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributVariable.java#L17|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L296|Original Javascript source code}
   */
  Operation(operand: string): void {
    this.t.BefehlEintragen(operand, this.name)
  }

  /**
   * @param addieren - Whether the address should be increased.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributVariable.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L300|Original Javascript source code}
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
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributStack.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L309|Original Javascript source code}
 */
class AttributStack extends Attribut {
  /**
   * Stores offset.
   */
  declare offset: number
  /**
   * Stores indirekt.
   */
  declare indirekt: boolean
  /**
   * Stores stack.
   */
  declare stack: StackVerwaltung

  /**
   * Creates a descriptor for a stack-relative value or address.
   *
   * @param t - Value supplied as t.
   * @param typ - Type description to compare.
   * @param stack - Stack offset manager.
   * @param offset - Value supplied as offset.
   * @param indirekt - Value supplied as indirekt.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributStack.java#L8|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L310|Original Javascript source code}
   */
  constructor(
    t: Codeablage,
    typ: TypFeld | TypGanzzahl | TypGanzzahl,
    stack: StackVerwaltung,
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
   *
   * @returns The generated or requested string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributStack.java#L15|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L317|Original Javascript source code}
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributStack.java#L20|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L325|Original Javascript source code}
   */
  Laden(): void {
    this.t.BefehlEintragen('LOAD', this.AdressteilGeben())
  }

  /**
   * @param operand - Value supplied as operand.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributStack.java#L25|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L329|Original Javascript source code}
   */
  Operation(operand: string): void {
    this.t.BefehlEintragen(operand, this.AdressteilGeben())
  }

  /**
   * @param addieren - Whether the address should be increased.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributStack.java#L30|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L333|Original Javascript source code}
   */
  AdresseLaden(addieren: boolean): void {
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
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L5|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L343|Original Javascript source code}
 */
class AttributBedingung extends Attribut {
  /**
   * Stores wahr.
   */
  declare wahr: number[]
  /**
   * Stores falsch.
   */
  declare falsch: number[]
  /**
   * Stores codeindex.
   */
  declare codeindex: number

  /**
   * Creates a condition descriptor with its initial unresolved branch.
   *
   * @param t - Value supplied as t.
   * @param codeindex - Value supplied as codeindex.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L10|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L344|Original Javascript source code}
   */
  constructor(t: Codeablage, codeindex: number) {
    super(t, new TypWahrheitswert())
    this.wahr = []
    this.falsch = []
    this.codeindex = codeindex
  }

  /**
   * Emits code that materializes the condition as an integer value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L16|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L351|Original Javascript source code}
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
   * @param operand - Value supplied as operand.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L31|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L365|Original Javascript source code}
   */
  Operation(operand: string | null): void {
    //geht nicht
    this.t.BefehlEintragen(operand + 'ill', null)
  }

  /**
   * @param _addieren - Value supplied as addieren.
   *
   * @inheritdoc
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L36|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L370|Original Javascript source code}
   */
  AdresseLaden(_addieren: boolean): void {
    //geht nicht
    this.t.BefehlEintragen('ill', null)
  }

  /**
   * Resolves one branch list and returns the opposite list for later use.
   *
   * @param wahrListe - Value supplied as wahrListe.
   *
   * @returns The collected result values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L40|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L375|Original Javascript source code}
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
   *
   * @param wahrListe - Value supplied as wahrListe.
   * @param sprünge - Value supplied as sprünge.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L53|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L388|Original Javascript source code}
   */
  SprüngeAnfügen(wahrListe: boolean, sprünge: number[]): void {
    if (wahrListe) {
      this.wahr = this.wahr.concat(sprünge)
    } else {
      this.falsch = this.falsch.concat(sprünge)
    }
  }

  /**
   * Resolves every supplied branch to a newly emitted label.
   *
   * @param sprünge - Value supplied as sprünge.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L61|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L396|Original Javascript source code}
   */
  SprüngeFixieren(sprünge: number[]): void {
    const markennummer = this.t.MarkennummerGeben()
    for (const i of sprünge) {
      this.t.AdressteilSetzen(i, 'M$' + markennummer)
    }
    this.t.MarkeEintragen('M$' + markennummer)
  }

  /**
   * Swaps true and false branches and inverts the associated jump.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L71|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L404|Original Javascript source code}
   */
  SprüngeVertauschen(): void {
    const hilf = this.wahr
    this.wahr = this.falsch
    this.falsch = hilf
    this.t.SprungInvertieren(this.codeindex)
  }

  /**
   * Resolves each supplied branch to an existing generated label.
   *
   * @param sprünge - Value supplied as sprünge.
   * @param markennummer - Generated label number.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AttributBedingung.java#L78|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L411|Original Javascript source code}
   */
  SprüngeFixierenAnMarke(sprünge: number[], markennummer: number): void {
    for (const i of sprünge) {
      this.t.AdressteilSetzen(i, 'M$' + markennummer)
    }
  }

  /**
   * Converts a value descriptor into a condition with branch lists.
   *
   * @param attribut - Value supplied as attribut.
   * @param c - Value supplied as c.
   *
   * @returns The condition attribute produced by code generation.
   */
  static BedingungErzeugen(
    attribut: Attribut,
    c: Codeablage
  ): AttributBedingung {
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
const Bezeichnerart: Record<string, number> = {
  konstante: 0,
  variable: 1,
  typ: 2,
  methode: 3
}

/**
 * Stores a declared source identifier, its category, and its type.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Bezeichner.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L441|Original Javascript source code}
 */
class Bezeichner {
  /**
   * Stores name.
   */
  declare name: string
  /**
   * Stores art.
   */
  declare art: number
  /**
   * Stores typ.
   */
  declare typ: TypenBeschreibung
  /**
   * Creates an identifier with its category and declared type.
   *
   * @param name - Value supplied as name.
   * @param art - Value supplied as art.
   * @param typ - Type description to compare.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Bezeichner.java#L8|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L442|Original Javascript source code}
   */
  constructor(name: string, art: number, typ: TypenBeschreibung) {
    this.name = name
    this.art = art
    this.typ = typ
  }

  /**
   * Returns the category assigned to this identifier.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Bezeichner.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L448|Original Javascript source code}
   */
  ArtGeben(): number {
    return this.art
  }

  /**
   * Returns the identifier's source name.
   *
   * @returns The generated or requested string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Bezeichner.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L452|Original Javascript source code}
   */
  NamenGeben(): string {
    return this.name
  }

  /**
   * Returns the identifier's declared type.
   *
   * @returns The described pseudocode type.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Bezeichner.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L456|Original Javascript source code}
   */
  TypGeben(): TypenBeschreibung {
    return this.typ
  }
}

/**
 * Stores a named constant and its compile-time value.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerKonstante.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L461|Original Javascript source code}
 */
class BezeichnerKonstante extends Bezeichner {
  /**
   * Stores wert.
   */
  declare wert: number

  /**
   * Creates a named constant with its declared type and value.
   *
   * @param name - Value supplied as name.
   * @param wert - Value supplied as wert.
   * @param typ - Type description to compare.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerKonstante.java#L6|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L462|Original Javascript source code}
   */
  constructor(name: string, wert: number, typ: TypWahrheitswert) {
    super(name, Bezeichnerart.konstante, typ)
    this.wert = wert
  }

  /**
   * Returns the constant's numeric value.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerKonstante.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L467|Original Javascript source code}
   */
  WertGeben(): number {
    return this.wert
  }
}

/**
 * Stores a variable or parameter and its stack-frame offset.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerFrame.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L472|Original Javascript source code}
 */
class BezeichnerFrame extends Bezeichner {
  /**
   * Stores offset.
   */
  declare offset: number

  /**
   * Creates a frame-relative identifier at the supplied offset.
   *
   * @param name - Value supplied as name.
   * @param art - Value supplied as art.
   * @param typ - Type description to compare.
   * @param offset - Value supplied as offset.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerFrame.java#L6|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L473|Original Javascript source code}
   */
  constructor(
    name: string,
    art: number,
    typ: TypenBeschreibung,
    offset: number
  ) {
    super(name, art, typ)
    this.offset = offset
  }

  /**
   * Returns the identifier's stack-frame offset.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerFrame.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L478|Original Javascript source code}
   */
  OffsetGeben(): number {
    return this.offset
  }

  /**
   * Shifts the identifier's offset by the given amount.
   *
   * @param delta - Value supplied as delta.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerFrame.java#L15|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L482|Original Javascript source code}
   */
  OffestErhöhen(delta: number): void {
    this.offset += delta
  }
}

/**
 * Stores a method's frame size, parameters, locals, and statements.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerMethode.java#L6|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L487|Original Javascript source code}
 */
class BezeichnerMethode extends Bezeichner {
  /**
   * Stores länge.
   */
  declare länge: number
  /**
   * Stores bezeichner.
   */
  declare bezeichner: Map<string, BezeichnerFrame>
  /**
   * Stores parameterliste.
   */
  declare parameterliste: BezeichnerFrame[]
  /**
   * Stores anweisungen.
   */
  declare anweisungen: Anweisung[]

  /**
   * Stores the parsed signature, frame size, locals, and method body.
   *
   * @param name - Value supplied as name.
   * @param länge - Value supplied as länge.
   * @param typ - Type description to compare.
   * @param bezeichner - Identifier to use.
   * @param parameterliste - Value supplied as parameterliste.
   * @param anweisungen - Value supplied as anweisungen.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerMethode.java#L12|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L488|Original Javascript source code}
   */
  constructor(
    name: string,
    länge: number,
    typ: TypLeer,
    bezeichner: Map<string, BezeichnerFrame>,
    parameterliste: BezeichnerFrame[],
    anweisungen: Anweisung[]
  ) {
    super(name, Bezeichnerart.methode, typ)
    this.länge = länge
    this.bezeichner = bezeichner
    this.parameterliste = parameterliste
    this.anweisungen = anweisungen
  }

  /**
   * Returns the number of words reserved by the method frame.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerMethode.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L496|Original Javascript source code}
   */
  FramegrößeGeben(): number {
    return this.länge
  }

  /**
   * Returns the method's local-variable symbol table.
   *
   * @returns The generated Map<string, BezeichnerFrame> result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerMethode.java#L26|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L500|Original Javascript source code}
   */
  LokaleVariableGeben(): Map<string, BezeichnerFrame> {
    return this.bezeichner
  }

  /**
   * Returns the method's formal parameters in declaration order.
   *
   * @returns The collected result values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerMethode.java#L30|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L504|Original Javascript source code}
   */
  ParameterlisteGeben(): BezeichnerFrame[] {
    return this.parameterliste
  }

  /**
   * Returns the parsed statements in the method body.
   *
   * @returns The collected result values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerMethode.java#L34|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L508|Original Javascript source code}
   */
  AnweisungenGeben(): Anweisung[] {
    return this.anweisungen
  }
}

/**
 * Token identifiers shared by the pseudocode scanner and parsers.
 */
const ScannerToken: Record<string, number> = {
  eof: 0,
  illegal: 1,
  bezeichner: 2,
  zahl: 3,
  zeile: 4,
  programm_token: 10,
  endeprogramm_token: 11,
  var_token: 12,
  feld_token: 13,
  falls_token: 20,
  dann_token: 21,
  sonstfalls_token: 22,
  sonst_token: 23,
  endefalls_token: 24,
  wiederhole_token: 30,
  solange_token: 31,
  endewiederhole_token: 32,
  bis_token: 33,
  zähle_token: 35,
  von_token: 36,
  schritt_token: 37,
  endezähle_token: 38,
  für_token: 40,
  alle_token: 41,
  in_token: 42,
  endefür_token: 43,
  unterscheide_token: 45,
  fall_token: 46,
  endeunterscheide_token: 47,
  pfeil: 48,
  doppelpunkt: 50,
  punkt: 51,
  komma: 52,
  zuweisung: 53,
  plus: 54,
  minus: 55,
  mal: 56,
  geteilt: 57,
  rest: 58,
  gleich: 60,
  ungleich: 61,
  kleiner: 62,
  kleinergleich: 63,
  größer: 64,
  größergleich: 65,
  und: 66,
  oder: 67,
  nicht: 68,
  klammerauf: 70,
  klammerzu: 71,
  eckigeauf: 72,
  eckigezu: 73,
  methoden_token: 102,
  endemethoden_token: 103,
  return_token: 104
}

/**
 * Scans pseudocode text into language tokens and source positions.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L572|Original Javascript source code}
 */
class ScannerPeudo {
  /**
   * Stores quelle.
   */
  declare quelle: string
  /**
   * Stores pos.
   */
  declare pos: number
  /**
   * Stores zeilenNummer.
   */
  declare zeilenNummer: number
  /**
   * Stores erweitert.
   */
  declare erweitert: boolean
  /**
   * Stores ch.
   */
  declare ch: string
  /**
   * Stores zahlenwert.
   */
  declare zahlenwert: number
  /**
   * Stores name.
   */
  declare name: string

  /**
   * Initializes scanning for source text in the selected language mode.
   *
   * @param q - Pseudocode source text.
   * @param erweitert - Whether extended pseudocode syntax is enabled.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L67|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L573|Original Javascript source code}
   */
  constructor(q: string, erweitert: boolean) {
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L75|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L584|Original Javascript source code}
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
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L86|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L596|Original Javascript source code}
   */
  Bezeichner(): number {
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L103|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L621|Original Javascript source code}
   */
  Kommentar(): void {
    while (this.ch != '\n' && this.ch != '') {
      this.NächstesZeichen()
    }
    this.NächstesZeichen()
  }

  /**
   * Reads a decimal integer into the scanner's current numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L111|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L628|Original Javascript source code}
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
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L120|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L636|Original Javascript source code}
   */
  NächstesToken(): number {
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
      if ((this.ch as string) == '>') {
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
      if ((this.ch as string) == '=') {
        this.NächstesZeichen()
        return ScannerToken.gleich
      } else {
        return ScannerToken.zuweisung
      }
    } else if (this.ch == '<') {
      this.NächstesZeichen()
      if ((this.ch as string) == '=') {
        this.NächstesZeichen()
        return ScannerToken.kleinergleich
      } else if ((this.ch as string) == '>') {
        this.NächstesZeichen()
        return ScannerToken.ungleich
      } else {
        return ScannerToken.kleiner
      }
    } else if (this.ch == '>') {
      this.NächstesZeichen()
      if ((this.ch as string) == '=') {
        this.NächstesZeichen()
        return ScannerToken.größergleich
      } else {
        return ScannerToken.größer
      }
    } else if (this.ch == '!') {
      this.NächstesZeichen()
      if ((this.ch as string) == '=') {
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
   *
   * @returns The generated or requested string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L248|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L744|Original Javascript source code}
   */
  BezeichnerGeben(): string {
    return this.name
  }

  /**
   * Returns the value of the most recently scanned integer.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L252|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L748|Original Javascript source code}
   */
  ZahlGeben(): number {
    return this.zahlenwert
  }

  /**
   * Returns the current absolute position in the source text.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L256|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L752|Original Javascript source code}
   */
  PositionGeben(): number {
    return this.pos
  }

  /**
   * Returns the current one-based source line.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Scanner.java#L260|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L756|Original Javascript source code}
   */
  ZeileGeben(): number {
    return this.zeilenNummer
  }
}

/**
 * Maps reserved pseudocode words to their scanner token identifiers.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TextToken.java#L5|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L761|Original Javascript source code}
 */
class TextToken {
  /**
   * Stores tokentabelle.
   */
  declare tokentabelle: Map<string, number>
  /**
   * Builds the reserved-word lookup table for pseudocode tokens.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TextToken.java#L7|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L762|Original Javascript source code}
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
   *
   * @param name - Value supplied as name.
   * @param erweitert - Whether extended pseudocode syntax is enabled.
   *
   * @returns `true` if the condition is met; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TextToken.java#L48|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L802|Original Javascript source code}
   */
  BezeichnerTesten(name: string, erweitert: boolean): boolean {
    const token = this.tokentabelle.get(name)
    return (
      token !== undefined && (erweitert || token < ScannerToken.methoden_token)
    )
  }

  /**
   * Returns the token value associated with a reserved word.
   *
   * @param name - Value supplied as name.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/TextToken.java#L52|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L809|Original Javascript source code}
   */
  TokenwertGeben(name: string): number {
    return this.tokentabelle.get(name) ?? ScannerToken.illegal
  }
}

/**
 * Shared lookup table for pseudocode keywords.
 */
const tokenListe = new TextToken()

/**
 * Shared scanner state and recovery helpers for pseudocode parsers.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Parser.java#L6|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L816|Original Javascript source code}
 */
class ParserPseudo {
  /**
   * Stores ausgabe.
   */
  declare ausgabe: Codeablage
  /**
   * Stores scanner.
   */
  declare scanner: ScannerPeudo
  /**
   * Stores fehler.
   */
  declare fehler: ErrorManager
  /**
   * Stores aktToken.
   */
  declare aktToken: number
  /**
   * Stores programmname.
   */
  declare programmname: string
  /**
   * Stores bezeichner.
   */
  declare bezeichner: Map<string, Bezeichner>

  /**
   * Initializes shared parser state, built-in types, and boolean constants.
   *
   * @param text - Pseudocode source text.
   * @param f - Error manager used to report diagnostics.
   * @param erweitert - Whether extended pseudocode syntax is enabled.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Parser.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L817|Original Javascript source code}
   */
  constructor(text: string, f: ErrorManager, erweitert: boolean) {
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
   *
   * @returns `true` if the condition is met; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Parser.java#L28|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L844|Original Javascript source code}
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Parser.java#L42|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L860|Original Javascript source code}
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
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L8|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L870|Original Javascript source code}
 */
export class ParserEinfach extends ParserPseudo {
  /**
   * Stores akthilfsplatz.
   */
  declare akthilfsplatz: number
  /**
   * Stores maxhilfsplatz.
   */
  declare maxhilfsplatz: number
  /**
   * Stores hilfsbezeichner.
   */
  declare hilfsbezeichner: Set<string>
  /**
   * Stores hilfsStack.
   */
  declare hilfsStack: Bezeichner[]

  /**
   * Creates a parser for the simple pseudocode syntax.
   *
   * @param text - Pseudocode source text.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L871|Original Javascript source code}
   */
  constructor(text: string, f: ErrorManager) {
    super(text, f, false)
    this.akthilfsplatz = 0
    this.maxhilfsplatz = 0
    this.hilfsbezeichner = new Set()
    this.hilfsStack = []
  }

  /**
   * Parses the simple program and returns its generated assembler.
   *
   * @returns The generated or requested string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L19|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L879|Original Javascript source code}
   */
  Parse(): string {
    this.Programm()
    this.VariableAusgeben()
    return this.ausgabe.AssemblerGeben()
  }

  /**
   * Resolves a name against temporary loop variables and declared identifiers.
   *
   * @param name - Value supplied as name.
   *
   * @returns The requested value, or `undefined` if it could not be found.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L25|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L885|Original Javascript source code}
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L37|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L899|Original Javascript source code}
   */
  Programm(): void {
    if (this.aktToken == ScannerToken.programm_token) {
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken == ScannerToken.bezeichner) {
        this.programmname = this.scanner.BezeichnerGeben()
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.addError(
          'Bezeichner erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.addError(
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
          this.fehler.addError(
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
        this.fehler.addError(
          'unzulässige Zeichen am Programmende',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
    } else {
      this.fehler.addError(
        "'programm' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    this.ausgabe.BefehlEintragen('HALT', '')
  }

  /**
   * Parses variable declarations and assigns storage to declared names.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L84|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L962|Original Javascript source code}
   */
  Variablenvereinbarung(): void {
    let name
    let namen = []
    let typ = new TypGanzzahl()

    this.aktToken = this.scanner.NächstesToken() //Skip var // attribut
    if (this.aktToken != ScannerToken.bezeichner) {
      this.fehler.addError(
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
          this.fehler.addError(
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
            this.bezeichner.get(name)?.ArtGeben() != Bezeichnerart.typ
          ) {
            this.fehler.addError(
              'Typenbezeichner erwartet',
              this.scanner.ZeileGeben(),
              this.scanner.PositionGeben()
            )
          } else {
            typ = this.bezeichner.get(name)?.TypGeben() ?? typ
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
                this.bezeichner.get(name)?.ArtGeben() != Bezeichnerart.typ
              ) {
                this.fehler.addError(
                  'Typenbezeichner erwartet',
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionGeben()
                )
              } else {
                elementtyp = this.bezeichner.get(name)?.TypGeben() ?? elementtyp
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
                      this.fehler.addError(
                        'Die Elementanzahl muss größer 0 und kleiner als 32768 sein.',
                        this.scanner.ZeileGeben(),
                        this.scanner.PositionGeben()
                      )
                    }
                    this.aktToken = this.scanner.NächstesToken()
                    if (this.aktToken == ScannerToken.eckigezu) {
                      this.aktToken = this.scanner.NächstesToken()
                    } else {
                      this.fehler.addError(
                        "']' erwartet",
                        this.scanner.ZeileGeben(),
                        this.scanner.PositionGeben()
                      )
                      this.SkipBisZeile()
                    }
                  } else {
                    this.fehler.addError(
                      'Zahl erwartet',
                      this.scanner.ZeileGeben(),
                      this.scanner.PositionGeben()
                    )
                    this.SkipBisZeile()
                  }
                } else {
                  this.fehler.addError(
                    "'[' erwartet",
                    this.scanner.ZeileGeben(),
                    this.scanner.PositionGeben()
                  )
                  this.SkipBisZeile()
                }
              } else {
                this.fehler.addError(
                  "'>' erwartet",
                  this.scanner.ZeileGeben(),
                  this.scanner.PositionGeben()
                )
                this.SkipBisZeile()
              }
            }
          } else {
            this.fehler.addError(
              "'<' erwartet",
              this.scanner.ZeileGeben(),
              this.scanner.PositionGeben()
            )
            this.SkipBisZeile()
          }
          typ = new TypFeld(elementAnzahl, elementtyp)
        } else {
          this.fehler.addError(
            'Typenbezeichner erwartet',
            this.scanner.ZeileGeben(),
            this.scanner.PositionGeben()
          )
          this.SkipBisZeile()
        }
        this.aktToken = this.scanner.NächstesToken() //Skip '\n'
      } else {
        this.fehler.addError(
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L189|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1115|Original Javascript source code}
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
        this.fehler.addError(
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L226|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1159|Original Javascript source code}
   */
  Zuweisung(): void {
    let ergebnisName = this.scanner.BezeichnerGeben()
    this.aktToken = this.scanner.NächstesToken()
    let ergebnis = this.BezeichnerSuchen(ergebnisName)
    if (ergebnis == null) {
      this.fehler.addError(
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
        this.fehler.addError(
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
        this.fehler.addError(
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
        this.fehler.addError(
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
        this.fehler.addError(
          "']' erwartet",
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
    }
    if (this.aktToken == ScannerToken.zuweisung) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.addError(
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
        this.fehler.addError(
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
          this.fehler.addError(
            'Feld erwartet',
            this.scanner.ZeileGeben(),
            this.scanner.PositionGeben()
          )
        } else {
          let wertTyp = wert.TypGeben()
          if (wertTyp.SpeicherbedarfGeben() != resTyp.SpeicherbedarfGeben()) {
            this.fehler.addError(
              'Die Felder müssen gleiche Länge haben',
              this.scanner.ZeileGeben(),
              this.scanner.PositionGeben()
            )
          } else if (wertTyp.TypGeben() != resTyp.TypGeben()) {
            this.fehler.addError(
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
          this.fehler.addError(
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
   *
   * @returns The generated Attribut result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L337|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1323|Original Javascript source code}
   */
  Ausdruck(): Attribut {
    let vergleich = this.AusdruckUnd()
    if (this.aktToken == ScannerToken.oder) {
      if (vergleich.TypGeben().TypGeben() != Typ.wahrheitswert) {
        this.fehler.addError(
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
          this.fehler.addError(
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
   *
   * @returns The generated Attribut result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L362|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1352|Original Javascript source code}
   */
  AusdruckUnd(): Attribut {
    let vergleich = this.AusdruckVergleich()
    if (this.aktToken == ScannerToken.und) {
      if (vergleich.TypGeben().TypGeben() != Typ.wahrheitswert) {
        this.fehler.addError(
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
          this.fehler.addError(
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
   *
   * @returns The generated Attribut result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L387|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1381|Original Javascript source code}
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
      this.fehler.addError(
        'Vergleiche nur für ganze Zahlen oder Wahrheitswerte erlaubt',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    } else if (!ausdruck1.TypGeben().TypIstGleich(ausdruck2.TypGeben())) {
      this.fehler.addError(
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
   *
   * @returns The generated Attribut result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L451|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1459|Original Javascript source code}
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
        this.fehler.addError(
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
   *
   * @returns The generated Attribut result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L505|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1526|Original Javascript source code}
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
        this.fehler.addError(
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
   *
   * @returns The generated Attribut result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L561|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1596|Original Javascript source code}
   */
  Faktor(): Attribut {
    let ergebnis
    if (this.aktToken == ScannerToken.bezeichner) {
      let name = this.scanner.BezeichnerGeben()
      let typ = new TypGanzzahl()
      let bez = this.BezeichnerSuchen(name)
      if (bez == null) {
        this.fehler.addError(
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
          this.fehler.addError(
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
          this.fehler.addError(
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
          this.fehler.addError(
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
        this.fehler.addError(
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
        this.fehler.addError(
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
        this.fehler.addError(
          'Ganze Zahl erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
    } else if (this.aktToken == ScannerToken.minus) {
      this.aktToken = this.scanner.NächstesToken()
      ergebnis = this.Faktor()
      if (ergebnis.TypGeben().TypGeben() != Typ.ganzzahl) {
        this.fehler.addError(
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
      this.fehler.addError(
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L684|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1760|Original Javascript source code}
   */
  BedingteAnweisung(): void {
    let markeEnde = this.ausgabe.MarkennummerGeben()
    this.aktToken = this.scanner.NächstesToken() // Skip falls
    let bedingung = this.Ausdruck()
    if (bedingung.TypGeben().TypGeben() != Typ.wahrheitswert) {
      this.fehler.addError(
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
      this.fehler.addError(
        "'dann' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.addError(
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
        this.fehler.addError(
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
        this.fehler.addError(
          "'dann' erwartet",
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
      } else {
        this.fehler.addError(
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
        this.fehler.addError(
          'Zeilenwechsel erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      this.Block()
    }
    this.ausgabe.MarkeEintragen('M$' + markeEnde)
    if (this.aktToken != ScannerToken.endefalls_token) {
      this.fehler.addError(
        "'endefalls' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    this.aktToken = this.scanner.NächstesToken()
  }

  /**
   * Parses a selection statement and emits its alternatives.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L759|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L1862|Original Javascript source code}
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
      this.fehler.addError(
        'ganze Zahl erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip unterscheide
    } else {
      this.fehler.addError(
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
        this.fehler.addError(
          'Zahl erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      if (tabelle.has(zahl)) {
        this.fehler.addError(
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
          this.fehler.addError(
            'Zahl erwartet',
            this.scanner.ZeileGeben(),
            this.scanner.PositionGeben()
          )
        }
        if (tabelle.has(zahl)) {
          this.fehler.addError(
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
        this.fehler.addError(
          "':' erwartet",
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken() //Skip unterscheide
      } else {
        this.fehler.addError(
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
        this.fehler.addError(
          "':' erwartet",
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
      } else {
        this.fehler.addError(
          'Zeilenwechsel erwartet',
          this.scanner.ZeileGeben(),
          this.scanner.PositionGeben()
        )
      }
      this.Block()
    }
    this.ausgabe.BefehlEintragen('JMP', 'M$' + endeMarke)
    if (this.aktToken != ScannerToken.endeunterscheide_token) {
      this.fehler.addError(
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L906|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2040|Original Javascript source code}
   */
  WiederholungEingang(): void {
    let markeStart = this.ausgabe.MarkennummerGeben()
    this.ausgabe.MarkeEintragen('M$' + markeStart)
    let bedingung = this.Ausdruck()
    if (bedingung.TypGeben().TypGeben() != Typ.wahrheitswert) {
      this.fehler.addError(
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
      this.fehler.addError(
        'Zeilenwechsel erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    this.Block()
    this.ausgabe.BefehlEintragen('JMP', 'M$' + markeStart)
    bed.SprüngeFixieren(raus)
    if (this.aktToken != ScannerToken.endewiederhole_token) {
      this.fehler.addError(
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L934|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2078|Original Javascript source code}
   */
  WiederholungEnde(): void {
    let markeStart = this.ausgabe.MarkennummerGeben()
    this.ausgabe.MarkeEintragen('M$' + markeStart)
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.addError(
        'Zeilenwechsel erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    this.Block()
    if (this.aktToken == ScannerToken.bis_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.addError(
        "'bis' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    let bedingung = this.Ausdruck()
    if (bedingung.TypGeben().TypGeben() != Typ.wahrheitswert) {
      this.fehler.addError(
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
      this.fehler.addError(
        'Zeilenwechsel erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
  }

  /**
   * Parses a counted loop and emits its initialization and iteration logic.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L965|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2122|Original Javascript source code}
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
      this.fehler.addError(
        'Bezeichner erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
      zählerName = 'dummy'
    }
    if (this.aktToken == ScannerToken.von_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.addError(
        "'von' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    let wert = this.Ausdruck()
    if (wert.TypGeben().TypGeben() != Typ.ganzzahl) {
      this.fehler.addError(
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
      this.fehler.addError(
        "'bis' erwartet",
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
    wert = this.Ausdruck()
    if (wert.TypGeben().TypGeben() != Typ.ganzzahl) {
      this.fehler.addError(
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
        this.fehler.addError(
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
        this.fehler.addError(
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
      this.fehler.addError(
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
      this.fehler.addError(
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
      this.fehler.addError(
        'Zeilenwechsel erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
  }

  /**
   * Parses a loop that iterates over all elements in an array.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L1079|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2266|Original Javascript source code}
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
      this.fehler.addError(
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
      this.fehler.addError(
        'Bezeichner erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
      elementName = 'dummy'
    }
    if (this.aktToken == ScannerToken.in_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.addError(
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
      this.fehler.addError(
        'Feld erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
      typ = new TypFeld(10, new TypGanzzahl())
    }
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.addError(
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
      this.fehler.addError(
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
      this.fehler.addError(
        'Zeilenwechsel erwartet',
        this.scanner.ZeileGeben(),
        this.scanner.PositionGeben()
      )
    }
  }

  /**
   * Emits storage for declared variables after statement parsing completes.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserEinfach.java#L1165|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2380|Original Javascript source code}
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
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Ausdruck.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2400|Original Javascript source code}
 */
abstract class Ausdruck {
  /**
   * Stores dateiPosition.
   */
  declare dateiPosition: number

  /**
   * Stores the source position associated with this expression.
   *
   * @param dateiPosition - One-based source file position.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Ausdruck.java#L10|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2401|Original Javascript source code}
   */
  constructor(dateiPosition: number) {
    this.dateiPosition = dateiPosition
  }

  /**
   * Returns the expression's source position.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Ausdruck.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2405|Original Javascript source code}
   */
  DateiPositionGeben(): number {
    return this.dateiPosition
  }

  /**
   * Evaluates this expression node during code generation.
   *
   * @param ausgabe - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @returns The generated Attribut result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Ausdruck.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2409|Original Javascript source code}
   */
  abstract Abarbeiten(
    ausgabe: Codeablage,
    stack: StackVerwaltung,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[],
    f: ErrorManager
  ): Attribut

  /**
   * Execute the Abarbeiten2 operation.
   *
   * @param ausgabe - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   * @param _ergebnisfeld - Value supplied as ergebnisfeld.
   *
   * @returns The generated Attribut result.
   */
  Abarbeiten2(
    ausgabe: Codeablage,
    stack: StackVerwaltung,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[],
    f: ErrorManager,
    _ergebnisfeld: Attribut | null
  ): Attribut {
    return this.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
  }
}

/**
 * Represents a function or method call used as an expression.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AufrufAusdruck.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2414|Original Javascript source code}
 */
class AufrufAusdruck extends Ausdruck {
  /**
   * Stores methodenName.
   */
  declare methodenName: string
  /**
   * Stores parameter.
   */
  declare parameter: Ausdruck[]
  /**
   * Creates an expression node for a call and its argument expressions.
   *
   * @param dateiPosition - One-based source file position.
   * @param methodenName - Method or procedure name.
   * @param parameter - List of call parameters.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AufrufAusdruck.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2415|Original Javascript source code}
   */
  constructor(
    dateiPosition: number,
    methodenName: string,
    parameter: Ausdruck[]
  ) {
    super(dateiPosition)
    this.methodenName = methodenName
    this.parameter = parameter
  }

  /**
   * Generates code for the call and leaves its result in the accumulator.
   *
   * @param ausgabe - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @returns The loaded attribute produced by code generation.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AufrufAusdruck.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2421|Original Javascript source code}
   */
  Abarbeiten(
    ausgabe: Codeablage,
    stack: StackVerwaltung,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[],
    f: ErrorManager
  ): AttributGeladen {
    return this.Abarbeiten2(ausgabe, stack, global, lokal, hilfsStack, f, null)
  }

  /**
   * Generates a call, optionally writing an array result to a supplied target.
   *
   * @param ausgabe - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   * @param ergebnisfeld - Value supplied as ergebnisfeld.
   *
   * @returns The loaded attribute produced by code generation.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/AufrufAusdruck.java#L29|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2425|Original Javascript source code}
   */
  Abarbeiten2(
    ausgabe: Codeablage,
    stack: StackVerwaltung,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[],
    f: ErrorManager,
    ergebnisfeld:
      | AttributGeladen
      | AttributKonstante
      | AttributVariable
      | AttributStack
      | null
  ): AttributGeladen {
    let methode = null
    if (!global.has(this.methodenName)) {
      f.addError(
        'Unbekannter Bezeichner ' + this.methodenName,
        this.dateiPosition
      )
    } else {
      const kandidat = global.get(this.methodenName)
      if (kandidat instanceof BezeichnerMethode) {
        methode = kandidat
      } else {
        f.addError('Methodenbezeichner erwartet', this.dateiPosition)
      }
    }
    if (methode != null) {
      let resTyp = methode.TypGeben()
      let formaleParameter = methode.ParameterlisteGeben()
      if (formaleParameter.length != this.parameter.length) {
        f.addError(
          'Anzahl formaler und aktueller Parameter unterschiedlich',
          this.dateiPosition
        )
      }
      if (resTyp.TypGeben() == Typ.leer) {
        f.addError('Methode muss Ergebnis haben', this.dateiPosition)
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
              f.addError(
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
          f.addError(
            'Interner Fehler: Ergebnisadresse fehlt',
            this.dateiPosition
          )
          ausgabe.BefehlEintragen('LOADI', '0')
        } else {
          if (!ergebnisfeld.TypGeben().TypIstGleich(methode.TypGeben())) {
            f.addError(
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
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerAusdruck.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2568|Original Javascript source code}
 */
class BezeichnerAusdruck extends Ausdruck {
  /**
   * Stores bezeichner.
   */
  declare bezeichner: string
  /**
   * Stores index.
   */
  declare index: Ausdruck | null
  /**
   * Stores istZiel.
   */
  declare istZiel: boolean

  /**
   * Creates a variable reference, optionally with an array index.
   *
   * @param dateiPosition - One-based source file position.
   * @param bezeichner - Identifier to use.
   * @param index - Value supplied as index.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerAusdruck.java#L12|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2569|Original Javascript source code}
   */
  constructor(
    dateiPosition: number,
    bezeichner: string,
    index: Ausdruck | null
  ) {
    super(dateiPosition)
    this.bezeichner = bezeichner
    this.index = index
    this.istZiel = false
  }

  /**
   * Marks this reference as an assignment target.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerAusdruck.java#L19|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2576|Original Javascript source code}
   */
  IstZielSetzen(): void {
    this.istZiel = true
  }

  /**
   * Reports whether this reference selects an array element.
   *
   * @returns `true` if the condition is met; otherwise `false`.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerAusdruck.java#L23|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2580|Original Javascript source code}
   */
  HatIndex(): boolean {
    return this.index != null
  }

  /**
   * Resolves a name in loop temporaries, local declarations, and globals.
   *
   * @param name - Value supplied as name.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   *
   * @returns The requested value, or `undefined` if it could not be found.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerAusdruck.java#L27|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2584|Original Javascript source code}
   */
  BezeichnerSuchen(
    name: string,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[]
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
   *
   * @param ausgabe - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @returns The generated AttributGeladen | AttributKonstante |
   *   AttributVariable | AttributStack result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BezeichnerAusdruck.java#L42|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2599|Original Javascript source code}
   */
  Abarbeiten(
    ausgabe: Codeablage,
    stack: StackVerwaltung,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[],
    f: ErrorManager
  ): AttributGeladen | AttributKonstante | AttributVariable | AttributStack {
    let ergebnis
    let typ =
      this.index != null
        ? new TypFeld(10, new TypGanzzahl())
        : new TypGanzzahl()
    let bez = this.BezeichnerSuchen(this.bezeichner, global, lokal, hilfsStack)
    if (bez == null) {
      f.addError(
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
          f.addError(
            'Variable erwartet: ' + this.bezeichner,
            this.dateiPosition
          )
        }
      } else {
        f.addError(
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
        f.addError('Feldbezeichner erwartet', this.dateiPosition)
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
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BinaerAusdruck.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2685|Original Javascript source code}
 */
class BinaerAusdruck extends Ausdruck {
  /**
   * Stores operator.
   */
  declare operator: number
  /**
   * Stores linkerOperand.
   */
  declare linkerOperand: Ausdruck
  /**
   * Stores rechterOperand.
   */
  declare rechterOperand: Ausdruck

  /**
   * Creates a binary expression from its operator and two operands.
   *
   * @param dateiPosition - One-based source file position.
   * @param operator - Value supplied as operator.
   * @param linkerOperand - Value supplied as linkerOperand.
   * @param rechterOperand - Value supplied as rechterOperand.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BinaerAusdruck.java#L12|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2686|Original Javascript source code}
   */
  constructor(
    dateiPosition: number,
    operator: number,
    linkerOperand: Ausdruck,
    rechterOperand: Ausdruck
  ) {
    super(dateiPosition)
    this.operator = operator
    this.linkerOperand = linkerOperand
    this.rechterOperand = rechterOperand
  }

  /**
   * Generates arithmetic, comparison, or short-circuit boolean code.
   *
   * @param ausgabe - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @returns The generated AttributGeladen | AttributBedingung result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BinaerAusdruck.java#L20|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2693|Original Javascript source code}
   */
  Abarbeiten(
    ausgabe: Codeablage,
    stack: StackVerwaltung,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[],
    f: ErrorManager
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
        f.addError(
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
        f.addError(
          'Vergleiche nur für ganze Zahlen oder Wahrheitswerte erlaubt',
          this.dateiPosition
        )
      } else if (!links.TypGeben().TypIstGleich(rechts.TypGeben())) {
        f.addError('gleiche Typen erwartet', this.dateiPosition)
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
        f.addError('Wahrheitswert erwartet', this.dateiPosition)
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
        f.addError('Wahrheitswert erwartet', this.dateiPosition)
      }
      ergebnis = AttributBedingung.BedingungErzeugen(rechts, ausgabe)
      ergebnis.SprüngeAnfügen(this.operator != ScannerToken.und, andereListe) //Liste für falsch / wahr an rechten Operanden anfügen
    }
    return ergebnis
  }
}

/**
 * Represents an integer literal in the extended language.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/KonstantenAusdruck.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2900|Original Javascript source code}
 */
class KonstantenAusdruck extends Ausdruck {
  /**
   * Stores zahl.
   */
  declare zahl: number

  /**
   * Creates a literal expression with its source position and value.
   *
   * @param dateiPosition - One-based source file position.
   * @param zahl - Value supplied as zahl.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/KonstantenAusdruck.java#L10|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2901|Original Javascript source code}
   */
  constructor(dateiPosition: number, zahl: number) {
    super(dateiPosition)
    this.zahl = zahl
  }

  /**
   * Returns the literal's integer value.
   *
   * @returns The requested numeric value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/KonstantenAusdruck.java#L15|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2906|Original Javascript source code}
   */
  ZahlGeben(): number {
    return this.zahl
  }

  /**
   * Loads the literal value into the accumulator.
   *
   * @param ausgabe - Code output accumulator.
   * @param _stack - Value supplied as stack.
   * @param _global - Value supplied as global.
   * @param _lokal - Value supplied as lokal.
   * @param _hilfsStack - Value supplied as hilfsStack.
   * @param _f - Value supplied as f.
   *
   * @returns The constant attribute produced by code generation.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/KonstantenAusdruck.java#L20|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2910|Original Javascript source code}
   */
  Abarbeiten(
    ausgabe: Codeablage,
    _stack: StackVerwaltung,
    _global: Map<string, Bezeichner>,
    _lokal: Map<string, Bezeichner>,
    _hilfsStack: Bezeichner[],
    _f: ErrorManager
  ): AttributKonstante {
    return new AttributKonstante(ausgabe, new TypGanzzahl(), this.zahl)
  }
}

/**
 * Represents a unary operation applied to one expression.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/UnaerAusdruck.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2915|Original Javascript source code}
 */
class UnaerAusdruck extends Ausdruck {
  /**
   * Stores operator.
   */
  declare operator: number
  /**
   * Stores operand.
   */
  declare operand: Ausdruck

  /**
   * Creates a unary expression from its operator and operand.
   *
   * @param dateiPosition - One-based source file position.
   * @param operator - Value supplied as operator.
   * @param operand - Value supplied as operand.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/UnaerAusdruck.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2916|Original Javascript source code}
   */
  constructor(dateiPosition: number, operator: number, operand: Ausdruck) {
    super(dateiPosition)
    this.operator = operator
    this.operand = operand
  }

  /**
   * Generates code for a unary plus, minus, or logical negation.
   *
   * @param ausgabe - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @returns The generated Attribut result.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/UnaerAusdruck.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2922|Original Javascript source code}
   */
  Abarbeiten(
    ausgabe: Codeablage,
    stack: StackVerwaltung,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[],
    f: ErrorManager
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
        f.addError('Wahrheitswert erwartet', this.dateiPosition)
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
        f.addError('Ganze Zahl erwartet', this.dateiPosition)
      }
    } else // monadisches minus
    {
      if (ergebnis.TypGeben().TypGeben() != Typ.ganzzahl) {
        f.addError('Ganze Zahl erwartet', this.dateiPosition)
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
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Anweisung.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2968|Original Javascript source code}
 */
class Anweisung {
  /**
   * Stores dateiPosition.
   */
  declare dateiPosition: number
  /**
   * Stores zeilenNummer.
   */
  declare zeilenNummer: number

  /**
   * Stores the source position and line associated with this statement.
   *
   * @param dateiPosition - One-based source file position.
   * @param zeilenNummer - Value supplied as zeilenNummer.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Anweisung.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2969|Original Javascript source code}
   */
  constructor(dateiPosition: number, zeilenNummer: number) {
    this.dateiPosition = dateiPosition
    this.zeilenNummer = zeilenNummer
  }

  /**
   * Generates assembler for this statement node.
   *
   * @param ausgabe - Code output accumulator.
   * @param _stack - Value supplied as stack.
   * @param _global - Value supplied as global.
   * @param _lokal - Value supplied as lokal.
   * @param _hilfsStack - Value supplied as hilfsStack.
   * @param _f - Value supplied as f.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Anweisung.java#L16-L25|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2974-L2976|Original Javascript source code}
   */
  Abarbeiten(
    ausgabe: Codeablage,
    _stack: StackVerwaltung,
    _global: Map<string, Bezeichner>,
    _lokal: Map<string, Bezeichner>,
    _hilfsStack: Bezeichner[],
    _f: ErrorManager
  ): void {
    ausgabe.MarkeEintragen('#Zeile ' + this.zeilenNummer)
  }
}

/**
 * Represents a conditional statement with alternative branches.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BedingteAnweisung.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2979|Original Javascript source code}
 */
class BedingteAnweisung extends Anweisung {
  /**
   * Stores bedingungFalls.
   */
  declare bedingungFalls: Ausdruck
  /**
   * Stores anweisungenFalls.
   */
  declare anweisungenFalls: Anweisung[]
  /**
   * Stores bedingungenSonstFalls.
   */
  declare bedingungenSonstFalls: Ausdruck[]
  /**
   * Stores anweisungenSonstFalls.
   */
  declare anweisungenSonstFalls: Anweisung[][]
  /**
   * Stores anweisungenSonst.
   */
  declare anweisungenSonst: Anweisung[]

  /**
   * Stores the condition and statement lists for all conditional branches.
   *
   * @param dateiPosition - One-based source file position.
   * @param zeilenNummer - Value supplied as zeilenNummer.
   * @param bedingungFalls - Value supplied as bedingungFalls.
   * @param anweisungenFalls - Value supplied as anweisungenFalls.
   * @param bedingungenSonstFalls - Value supplied as bedingungenSonstFalls.
   * @param anweisungenSonstFalls - Value supplied as anweisungenSonstFalls.
   * @param anweisungenSonst - Value supplied as anweisungenSonst.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BedingteAnweisung.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2980|Original Javascript source code}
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
   *
   * @param ausgabe - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/BedingteAnweisung.java#L26|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L2997|Original Javascript source code}
   */
  Abarbeiten(
    ausgabe: Codeablage,
    stack: StackVerwaltung,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[],
    f: ErrorManager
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
      f.addError('Wahrheitswert erwartet', this.dateiPosition)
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
        f.addError(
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
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/MehrfachAuswahl.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3060|Original Javascript source code}
 */
class MehrfachAuswahl extends Anweisung {
  /**
   * Stores selektor.
   */
  declare selektor: Ausdruck
  /**
   * Stores label.
   */
  declare label: number[][]
  /**
   * Stores anweisungen.
   */
  declare anweisungen: Anweisung[][]
  /**
   * Stores anweisungenSonst.
   */
  declare anweisungenSonst: Anweisung[]

  /**
   * Stores the selector, case labels, and statement lists for a selection.
   *
   * @param dateiPosition - One-based source file position.
   * @param zeilenNummer - Value supplied as zeilenNummer.
   * @param selektor - Value supplied as selektor.
   * @param label - Value supplied as label.
   * @param anweisungen - Value supplied as anweisungen.
   * @param anweisungenSonst - Value supplied as anweisungenSonst.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/MehrfachAuswahl.java#L13|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3061|Original Javascript source code}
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
   *
   * @param ausgabe - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/MehrfachAuswahl.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3076|Original Javascript source code}
   */
  Abarbeiten(
    ausgabe: Codeablage,
    stack: StackVerwaltung,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[],
    f: ErrorManager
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
      f.addError('ganze Zahl erwartet', this.dateiPosition)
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
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ProzedurAufruf.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3158|Original Javascript source code}
 */
class ProzedurAufruf extends Anweisung {
  /**
   * Stores methodenName.
   */
  declare methodenName: string
  /**
   * Stores parameter.
   */
  declare parameter: Ausdruck[]

  /**
   * Creates a procedure-call statement with its argument expressions.
   *
   * @param dateiPosition - One-based source file position.
   * @param zeilenNummer - Value supplied as zeilenNummer.
   * @param methodenName - Method or procedure name.
   * @param parameter - List of call parameters.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ProzedurAufruf.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3159|Original Javascript source code}
   */
  constructor(
    dateiPosition: number,
    zeilenNummer: number,
    methodenName: string,
    parameter: Ausdruck[]
  ) {
    super(dateiPosition, zeilenNummer)
    this.methodenName = methodenName
    this.parameter = parameter
  }

  /**
   * Generates a method call whose result is not used as an expression.
   *
   * @param ausgabe - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ProzedurAufruf.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3165|Original Javascript source code}
   */
  Abarbeiten(
    ausgabe: Codeablage,
    stack: StackVerwaltung,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[],
    f: ErrorManager
  ): void {
    super.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    let methode = null
    if (!global.has(this.methodenName)) {
      f.addError(
        'Unbekannter Bezeichner ' + this.methodenName,
        this.dateiPosition
      )
    } else {
      const kandidat = global.get(this.methodenName)
      if (kandidat instanceof BezeichnerMethode) {
        methode = kandidat
      } else {
        f.addError('Methodenbezeichner erwartet', this.dateiPosition)
      }
    }
    if (methode != null) {
      const formaleParameter = methode.ParameterlisteGeben()
      if (formaleParameter.length != this.parameter.length) {
        f.addError(
          'Anzahl formaler und aktueller Parameter unterschiedlich',
          this.dateiPosition
        )
      }
      if (methode.TypGeben().TypGeben() != Typ.leer) {
        f.addError('Methode ohne Ergebnis erwartet', this.dateiPosition)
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
              f.addError(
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
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/RueckkehrAnweisung.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3287|Original Javascript source code}
 */
class RueckkehrAnweisung extends Anweisung {
  /**
   * Stores wert.
   */
  declare wert: Ausdruck | null

  /**
   * Creates a return statement with an optional result expression.
   *
   * @param dateiPosition - One-based source file position.
   * @param zeilenNummer - Value supplied as zeilenNummer.
   * @param wert - Value supplied as wert.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/RueckkehrAnweisung.java#L12|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3288|Original Javascript source code}
   */
  constructor(
    dateiPosition: number,
    zeilenNummer: number,
    wert: Ausdruck | null
  ) {
    super(dateiPosition, zeilenNummer)
    this.wert = wert
  }

  /**
   * Generates the return value handling and method return instruction.
   *
   * @param ausgabe - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/RueckkehrAnweisung.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3293|Original Javascript source code}
   */
  Abarbeiten(
    ausgabe: Codeablage,
    stack: StackVerwaltung,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[],
    f: ErrorManager
  ): void {
    super.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    if (this.wert == null) {
      if (RueckkehrAnweisung_resTyp?.TypGeben() != Typ.leer) {
        f.addError('Ergebniswert erwartet', this.dateiPosition)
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
      f.addError(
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
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungAlle.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3354|Original Javascript source code}
 */
class WiederholungAlle extends Anweisung {
  /**
   * Stores werteName.
   */
  declare werteName: string
  /**
   * Stores werte.
   */
  declare werte: Ausdruck
  /**
   * Stores anweisungen.
   */
  declare anweisungen: Anweisung[]
  /**
   * Creates a loop that iterates over a named array.
   *
   * @param dateiPosition - One-based source file position.
   * @param zeilenNummer - Value supplied as zeilenNummer.
   * @param werteName - Value supplied as werteName.
   * @param werte - Value supplied as werte.
   * @param anweisungen - Value supplied as anweisungen.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungAlle.java#L12|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3355|Original Javascript source code}
   */
  constructor(
    dateiPosition: number,
    zeilenNummer: number,
    werteName: string,
    werte: Ausdruck,
    anweisungen: Anweisung[]
  ) {
    super(dateiPosition, zeilenNummer)
    this.werteName = werteName
    this.werte = werte
    this.anweisungen = anweisungen
  }

  /**
   * Generates a loop over each element in the selected array.
   *
   * @param ausgabe - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungAlle.java#L20|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3362|Original Javascript source code}
   */
  Abarbeiten(
    ausgabe: Codeablage,
    stack: StackVerwaltung,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[],
    f: ErrorManager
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
      f.addError('Feld erwartet', this.dateiPosition)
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
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungEingang.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3425|Original Javascript source code}
 */
class WiederholungEingang extends Anweisung {
  /**
   * Stores bedingung.
   */
  declare bedingung: Ausdruck
  /**
   * Stores anweisungen.
   */
  declare anweisungen: Anweisung[]

  /**
   * Creates a condition-first loop with its body.
   *
   * @param dateiPosition - One-based source file position.
   * @param zeilenNummer - Value supplied as zeilenNummer.
   * @param bedingung - Value supplied as bedingung.
   * @param anweisungen - Value supplied as anweisungen.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungEingang.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3426|Original Javascript source code}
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
   *
   * @param ausgabe - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungEingang.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3432|Original Javascript source code}
   */
  Abarbeiten(
    ausgabe: Codeablage,
    stack: StackVerwaltung,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[],
    f: ErrorManager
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
      f.addError('Wahrheitswert erwartet', this.dateiPosition)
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
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungEnde.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3457|Original Javascript source code}
 */
class WiederholungEnde extends Anweisung {
  /**
   * Stores bedingung.
   */
  declare bedingung: Ausdruck
  /**
   * Stores anweisungen.
   */
  declare anweisungen: Anweisung[]

  /**
   * Creates a condition-last loop with its body.
   *
   * @param dateiPosition - One-based source file position.
   * @param zeilenNummer - Value supplied as zeilenNummer.
   * @param bedingung - Value supplied as bedingung.
   * @param anweisungen - Value supplied as anweisungen.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungEnde.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3458|Original Javascript source code}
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
   * Generates a loop that checks its condition after executing the body.
   *
   * @param ausgabe - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungEnde.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3464|Original Javascript source code}
   */
  Abarbeiten(
    ausgabe: Codeablage,
    stack: StackVerwaltung,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[],
    f: ErrorManager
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
      f.addError('Wahrheitswert erwartet', this.bedingung.DateiPositionGeben())
    }
    const bed = AttributBedingung.BedingungErzeugen(bedingung, ausgabe)
    const weiter = bed.SprunglisteFixierenundGeben(true)
    bed.SprüngeFixierenAnMarke(weiter, markeStart)
  }
}

/**
 * Represents a counted loop with an initialization, bound, and step.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungZaehler.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3491|Original Javascript source code}
 */
class WiederholungZaehler extends Anweisung {
  /**
   * Stores zählerName.
   */
  declare zählerName: string
  /**
   * Stores startWert.
   */
  declare startWert: Ausdruck
  /**
   * Stores endWert.
   */
  declare endWert: Ausdruck
  /**
   * Stores schrittweite.
   */
  declare schrittweite: number
  /**
   * Stores anweisungen.
   */
  declare anweisungen: Anweisung[]

  /**
   * Creates a counted loop with bounds, step, and body.
   *
   * @param dateiPosition - One-based source file position.
   * @param zeilenNummer - Value supplied as zeilenNummer.
   * @param zählerName - Value supplied as zählerName.
   * @param startWert - Value supplied as startWert.
   * @param endWert - Value supplied as endWert.
   * @param schrittweite - Value supplied as schrittweite.
   * @param anweisungen - Value supplied as anweisungen.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungZaehler.java#L14|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3492|Original Javascript source code}
   */
  constructor(
    dateiPosition: number,
    zeilenNummer: number,
    zählerName: string,
    startWert: Ausdruck,
    endWert: Ausdruck,
    schrittweite: number,
    anweisungen: Anweisung[]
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
   *
   * @param ausgabe - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/WiederholungZaehler.java#L24|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3509|Original Javascript source code}
   */
  Abarbeiten(
    ausgabe: Codeablage,
    stack: StackVerwaltung,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[],
    f: ErrorManager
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
      f.addError('ganze Zahl erwartet', this.dateiPosition)
    }
    wert.Laden()
    zähler.Operation('STORE')
    wert = this.endWert.Abarbeiten(ausgabe, stack, global, lokal, hilfsStack, f)
    wert.Laden()
    if (wert.TypGeben().TypGeben() != Typ.ganzzahl) {
      f.addError('ganze Zahl erwartet', this.dateiPosition)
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
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Zuweisung.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3572|Original Javascript source code}
 */
class Zuweisung extends Anweisung {
  /**
   * Stores ziel.
   */
  declare ziel: BezeichnerAusdruck
  /**
   * Stores rechts.
   */
  declare rechts: Ausdruck

  /**
   * Creates an assignment node from its target and value expressions.
   *
   * @param dateiPosition - One-based source file position.
   * @param zeilenNummer - Value supplied as zeilenNummer.
   * @param ziel - Value supplied as ziel.
   * @param rechts - Value supplied as rechts.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Zuweisung.java#L11|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3573|Original Javascript source code}
   */
  constructor(
    dateiPosition: number,
    zeilenNummer: number,
    ziel: BezeichnerAusdruck,
    rechts: Ausdruck
  ) {
    super(dateiPosition, zeilenNummer)
    this.ziel = ziel
    this.rechts = rechts
  }

  /**
   * Generates code to store the right-hand expression in the assignment target.
   *
   * @param ausgabe - Code output accumulator.
   * @param stack - Stack offset manager.
   * @param global - Map of global identifiers.
   * @param lokal - Map of local identifiers.
   * @param hilfsStack - Stack of temporary identifiers.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/Zuweisung.java#L18|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3579|Original Javascript source code}
   */
  Abarbeiten(
    ausgabe: Codeablage,
    stack: StackVerwaltung,
    global: Map<string, Bezeichner>,
    lokal: Map<string, Bezeichner>,
    hilfsStack: Bezeichner[],
    f: ErrorManager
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
        f.addError('Elementtyp erwartet', this.dateiPosition)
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
          f.addError('Feld erwartet', this.dateiPosition)
        } else {
          const wertTyp = berechnungstyp
          if (wertTyp.SpeicherbedarfGeben() != resTyp.SpeicherbedarfGeben()) {
            f.addError(
              'Die Felder müssen gleiche Länge haben',
              this.dateiPosition
            )
          } else if (wertTyp.TypGeben() != resTyp.TypGeben()) {
            f.addError(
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
          f.addError('gleiche Typen erwartet', this.dateiPosition)
        }
        res.Operation('STORE')
      }
    }
  }
}

/**
 * Parses and compiles the extended pseudocode language in two passes.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3672|Original Javascript source code}
 */
export class ParserErweitert extends ParserPseudo {
  /**
   * Stores aktTiefe.
   */
  declare aktTiefe: number
  /**
   * Stores maxTiefe.
   */
  declare maxTiefe: number
  /**
   * Stores maxTiefeProgramm.
   */
  declare maxTiefeProgramm: number
  /**
   * Stores anweisungenRumpf.
   */
  declare anweisungenRumpf: Anweisung[]

  /**
   * Creates a parser for the extended language and its compilation passes.
   *
   * @param text - Pseudocode source text.
   * @param f - Error manager used to report diagnostics.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L13|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3673|Original Javascript source code}
   */
  constructor(text: string, f: ErrorManager) {
    super(text, f, true)
    this.aktTiefe = 0
    this.maxTiefe = 0
    this.maxTiefeProgramm = 0
    this.anweisungenRumpf = []
  }

  /**
   * Runs both compilation passes and returns the generated assembler.
   *
   * @returns The generated or requested string.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L19|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3681|Original Javascript source code}
   */
  Parse(): string {
    this.Pass1()
    if (!this.fehler.hasErrors()) {
      this.Pass2()
    }
    this.VariableAusgeben()
    return this.ausgabe.AssemblerGeben()
  }

  /**
   * Parses declarations and builds the statements needed by the second pass.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L29|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3690|Original Javascript source code}
   */
  Pass1(): void {
    this.Programm()
  }

  /**
   * Parses the program header, declarations, and main statement block.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L33|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3694|Original Javascript source code}
   */
  Programm(): void {
    if (this.aktToken == ScannerToken.programm_token) {
      this.aktToken = this.scanner.NächstesToken()
      if (this.aktToken == ScannerToken.bezeichner) {
        this.programmname = this.scanner.BezeichnerGeben()
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.addError(
          'Bezeichner erwartet',
          this.scanner.PositionGeben()
        )
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.addError(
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
            this.fehler.addError(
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
          this.fehler.addError(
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
        this.fehler.addError(
          'unzulässige Zeichen am Programmende',
          this.scanner.PositionGeben()
        )
      }
    } else {
      this.fehler.addError("'programm' erwartet", this.scanner.PositionGeben())
    }
  }

  /**
   * Parses a comma-separated identifier list and checks for duplicate names.
   *
   * @param _lokaleBezeichner - Value supplied as lokaleBezeichner.
   *
   * @returns The collected result values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L101|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3779|Original Javascript source code}
   */
  NamenslisteAuswerten(
    _lokaleBezeichner: ReadonlyMap<string, Bezeichner>
  ): string[] {
    let name
    let namen = []

    this.aktToken = this.scanner.NächstesToken() //Skip var // attribut
    if (this.aktToken != ScannerToken.bezeichner) {
      this.fehler.addError('Bezeichner erwartet', this.scanner.PositionGeben())
      this.SkipBisZeile()
      this.aktToken = this.scanner.NächstesToken() //Skip '\n'
    } else {
      do {
        name = this.scanner.BezeichnerGeben()
        if (this.bezeichner.has(name) || namen.indexOf(name) != -1) {
          this.fehler.addError(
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
   *
   * @returns The described pseudocode type.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L127|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3811|Original Javascript source code}
   */
  TypenangabeAuswerten(): TypenBeschreibung {
    let name
    let typ = new TypGanzzahl()
    if (this.aktToken == ScannerToken.bezeichner) {
      name = this.scanner.BezeichnerGeben()
      if (
        !this.bezeichner.has(name) ||
        this.bezeichner.get(name)?.ArtGeben() != Bezeichnerart.typ
      ) {
        this.fehler.addError(
          'Typenbezeichner erwartet',
          this.scanner.PositionGeben()
        )
      } else {
        typ = this.bezeichner.get(name)?.TypGeben() ?? typ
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
            this.bezeichner.get(name)?.ArtGeben() != Bezeichnerart.typ
          ) {
            this.fehler.addError(
              'Typenbezeichner erwartet',
              this.scanner.PositionGeben()
            )
          } else {
            elementtyp = this.bezeichner.get(name)?.TypGeben() ?? elementtyp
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
                  this.fehler.addError(
                    'Die Elementanzahl muss größer 0 und kleiner als 32768 sein.',
                    this.scanner.PositionGeben()
                  )
                }
                this.aktToken = this.scanner.NächstesToken()
                if (this.aktToken == ScannerToken.eckigezu) {
                  this.aktToken = this.scanner.NächstesToken()
                } else {
                  this.fehler.addError(
                    "']' erwartet",
                    this.scanner.PositionGeben()
                  )
                  this.SkipBisZeile()
                }
              } else {
                this.fehler.addError(
                  'Zahl erwartet',
                  this.scanner.PositionGeben()
                )
                this.SkipBisZeile()
              }
            } else {
              this.fehler.addError("'[' erwartet", this.scanner.PositionGeben())
              this.SkipBisZeile()
            }
          } else {
            this.fehler.addError("'>' erwartet", this.scanner.PositionGeben())
            this.SkipBisZeile()
          }
        }
      } else {
        this.fehler.addError("'<' erwartet", this.scanner.PositionGeben())
        this.SkipBisZeile()
      }
      typ = new TypFeld(elementAnzahl, elementtyp)
    }
    return typ
  }

  /**
   * Parses a method signature, local declarations, and method body.
   *
   * @returns The compiled method identifier.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L196|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L3906|Original Javascript source code}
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
      this.fehler.addError(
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
      this.fehler.addError("'(' erwartet", this.scanner.PositionGeben())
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
        this.fehler.addError("':' erwartet", this.scanner.PositionGeben())
      }
      if (this.aktToken == ScannerToken.komma) {
        this.aktToken = this.scanner.NächstesToken() //skip ','
      } else if (this.aktToken != ScannerToken.klammerzu) {
        this.fehler.addError("')' erwartet", this.scanner.PositionGeben())
        if (this.aktToken != ScannerToken.zeile) {
          this.aktToken = this.scanner.NächstesToken() //skip was auch immer
        }
      }
    }
    if (this.aktToken == ScannerToken.klammerzu) {
      this.aktToken = this.scanner.NächstesToken() //skip ')'
    } else {
      this.fehler.addError("')' erwartet", this.scanner.PositionGeben())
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
      this.fehler.addError(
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
          this.fehler.addError(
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
        this.fehler.addError(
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
   *
   * @returns The collected result values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L313|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4053|Original Javascript source code}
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
        this.fehler.addError(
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
   *
   * @param ergebnisName - Value supplied as ergebnisName.
   *
   * @returns The parsed assignment statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L357|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4097|Original Javascript source code}
   */
  Zuweisung(ergebnisName: string): Zuweisung {
    let index = null
    if (this.aktToken == ScannerToken.eckigeauf) {
      this.aktToken = this.scanner.NächstesToken()
      index = this.AusdruckOder()
      if (this.aktToken == ScannerToken.eckigezu) {
        this.aktToken = this.scanner.NächstesToken()
      } else {
        this.fehler.addError("']' erwartet", this.scanner.PositionGeben())
      }
    }
    if (this.aktToken == ScannerToken.zuweisung) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.addError("'=' erwartet", this.scanner.PositionGeben())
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
   *
   * @param methodenName - Method or procedure name.
   *
   * @returns The parsed procedure call.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L386|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4132|Original Javascript source code}
   */
  Prozeduraufruf(methodenName: string): ProzedurAufruf {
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
      this.fehler.addError("')' erwartet", this.scanner.PositionGeben())
      this.SkipBisZeile()
    } else {
      this.aktToken = this.scanner.NächstesToken() //Skip ')'
    }
    return new ProzedurAufruf(pos, zeile, methodenName, parameter)
  }

  /**
   * Parses a chain of logical OR expressions.
   *
   * @returns The parsed expression.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L410|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4153|Original Javascript source code}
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
   *
   * @returns The parsed expression.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L419|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4167|Original Javascript source code}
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
   *
   * @returns The parsed expression.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L428|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4181|Original Javascript source code}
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
   *
   * @returns The parsed expression.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L441|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4196|Original Javascript source code}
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
   *
   * @returns The parsed expression.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L455|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4211|Original Javascript source code}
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
   *
   * @returns The parsed expression.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L469|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4227|Original Javascript source code}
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
          this.fehler.addError("')' erwartet", this.scanner.PositionGeben())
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
            this.fehler.addError("']' erwartet", this.scanner.PositionGeben())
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
        this.fehler.addError("')' erwartet", this.scanner.PositionGeben())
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
      this.fehler.addError(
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
   *
   * @returns The parsed statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L545|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4336|Original Javascript source code}
   */
  BedingteAnweisung(): Anweisung {
    this.aktToken = this.scanner.NächstesToken() // Skip falls
    const pos = this.scanner.PositionGeben()
    const zeile = this.scanner.ZeileGeben()
    const bedingungFalls = this.AusdruckOder()
    if (this.aktToken == ScannerToken.dann_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.addError("'dann' erwartet", this.scanner.PositionGeben())
    }
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.addError(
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
        this.fehler.addError("'dann' erwartet", this.scanner.PositionGeben())
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
      } else {
        this.fehler.addError(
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
        this.fehler.addError(
          'Zeilenwechsel erwartet',
          this.scanner.PositionGeben()
        )
      }
      anweisungenSonst = this.Block()
    }
    if (this.aktToken != ScannerToken.endefalls_token) {
      this.fehler.addError("'endefalls' erwartet", this.scanner.PositionGeben())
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
   *
   * @returns The parsed statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L604|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4412|Original Javascript source code}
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
      this.fehler.addError(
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
        this.fehler.addError('Zahl erwartet', this.scanner.PositionGeben())
      }
      let ok = true
      for (const l of label) {
        if (l.indexOf(zahl) != -1) {
          this.fehler.addError(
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
          this.fehler.addError('Zahl erwartet', this.scanner.PositionGeben())
        }
        ok = true
        for (const l of label) {
          if (l.indexOf(zahl) != -1) {
            this.fehler.addError(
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
        this.fehler.addError("':' erwartet", this.scanner.PositionGeben())
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken() //Skip unterscheide
      } else {
        this.fehler.addError(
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
        this.fehler.addError("':' erwartet", this.scanner.PositionGeben())
      }
      if (this.aktToken == ScannerToken.zeile) {
        this.aktToken = this.scanner.NächstesToken() //Skip unterscheide
      } else {
        this.fehler.addError(
          'Zeilenwechsel erwartet',
          this.scanner.PositionGeben()
        )
      }
      anweisungenSonst = this.Block()
    }
    if (this.aktToken == ScannerToken.endeunterscheide_token) {
      this.aktToken = this.scanner.NächstesToken() //Skip endeunterscheide
    } else {
      this.fehler.addError(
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
   *
   * @returns The parsed statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L706|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4537|Original Javascript source code}
   */
  WiederholungEingang(): Anweisung {
    const pos = this.scanner.PositionGeben()
    const zeile = this.scanner.ZeileGeben()
    const bedingung = this.AusdruckOder()
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.addError(
        'Zeilenwechsel erwartet',
        this.scanner.PositionGeben()
      )
    }
    const anweisungen = this.Block()
    if (this.aktToken != ScannerToken.endewiederhole_token) {
      this.fehler.addError(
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
   *
   * @returns The parsed statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L726|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4561|Original Javascript source code}
   */
  WiederholungEnde(): Anweisung {
    const anweisungen = this.Block()
    if (this.aktToken == ScannerToken.bis_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.addError("'bis' erwartet", this.scanner.PositionGeben())
    }
    const pos = this.scanner.PositionGeben()
    const zeile = this.scanner.ZeileGeben()
    const bedingung = this.AusdruckOder()
    return new WiederholungEnde(pos, zeile, bedingung, anweisungen)
  }

  /**
   * Parses a counted loop with bounds and an optional nonzero step.
   *
   * @returns The parsed statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L740|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4577|Original Javascript source code}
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
      this.fehler.addError('Bezeichner erwartet', this.scanner.PositionGeben())
      zählerName = 'dummy'
    }
    const pos = this.scanner.PositionGeben()
    const zeile = this.scanner.ZeileGeben()
    if (this.aktToken == ScannerToken.von_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.addError("'von' erwartet", this.scanner.PositionGeben())
    }
    const start = this.AusdruckOder()
    if (this.aktToken == ScannerToken.bis_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.addError("'bis' erwartet", this.scanner.PositionGeben())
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
        this.fehler.addError('Zahl erwartet', this.scanner.PositionGeben())
        schritt = 1
      }
      if (negativ) {
        schritt = -schritt
      }
      if (schritt == 0) {
        this.fehler.addError(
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
      this.fehler.addError(
        'Zeilenwechsel erwartet',
        this.scanner.PositionGeben()
      )
    }
    const anweisungen = this.Block()
    if (this.aktToken == ScannerToken.endezähle_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.addError("'endezähle' erwartet", this.scanner.PositionGeben())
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
   *
   * @returns The parsed statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L820|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4676|Original Javascript source code}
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
      this.fehler.addError("'alle' erwartet", this.scanner.PositionGeben())
    }
    if (this.aktToken == ScannerToken.bezeichner) {
      werteName = this.scanner.BezeichnerGeben()
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.addError('Bezeichner erwartet', this.scanner.PositionGeben())
      werteName = 'dummy'
    }
    const pos = this.scanner.PositionGeben()
    const zeile = this.scanner.ZeileGeben()
    if (this.aktToken == ScannerToken.in_token) {
      this.aktToken = this.scanner.NächstesToken()
    } else {
      this.fehler.addError("'in' erwartet", this.scanner.PositionGeben())
    }
    const werte = this.AusdruckOder()
    if (this.aktToken == ScannerToken.zeile) {
      this.aktToken = this.scanner.NächstesToken() //Skip Zeilenwechsel
    } else {
      this.fehler.addError(
        'Zeilenwechsel erwartet',
        this.scanner.PositionGeben()
      )
    }
    const anweisungen = this.Block()
    if (this.aktToken != ScannerToken.endefür_token) {
      this.fehler.addError("'endefür' erwartet", this.scanner.PositionGeben())
    }
    this.aktToken = this.scanner.NächstesToken()
    this.aktTiefe -= 1
    return new WiederholungAlle(pos, zeile, werteName, werte, anweisungen)
  }

  /**
   * Parses a method return statement and its optional result expression.
   *
   * @returns The parsed return statement.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L867|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4729|Original Javascript source code}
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L879|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4740|Original Javascript source code}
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
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/PSEUDOCODE/ParserErweitert.java#L892|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/Pseudocode.js#L4753|Original Javascript source code}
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
