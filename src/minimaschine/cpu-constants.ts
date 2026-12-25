/**
 * @module
 *
 * Defines Minimaschine instruction opcodes, addressing modes, and assembler
 * instruction metadata.
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/CpuKonstanten.js
 */

interface InstructionGroup {
  name: string
  nameDe: string
}

export const instructionGroups = {
  memory: {
    name: 'Memory instructions',
    nameDe: 'Speicherbefehle'
  } as InstructionGroup,
  arithmetic: {
    name: 'Arithmetic instructions',
    nameDe: 'Arithmetikbefehle'
  } as InstructionGroup,
  bitManipulation: {
    name: 'Bit manipulation instructions',
    nameDe: 'Bitmanipulationsbefehle'
  } as InstructionGroup,
  jumps: {
    name: 'Jump instructions',
    nameDe: 'Sprungbefehle'
  } as InstructionGroup,
  alternativeJumps: {
    name: 'Alternative jump instruction notation',
    nameDe: 'Alternative Notation der Sprungbefehle'
  } as InstructionGroup,
  unsignedJumps: {
    name: 'Conditional jumps for unsigned arithmetic',
    nameDe: 'Bedingte Sprungbefehle für vorzeichenlose Arithmetik'
  } as InstructionGroup,
  miscellaneous: {
    name: 'Other instructions',
    nameDe: 'Sonstige Befehle'
  } as InstructionGroup,
  stackPointer: {
    name: 'Stack pointer extension instructions',
    nameDe: 'Erweiterungsbefehle für den Stackpointer'
  } as InstructionGroup,
  storage: {
    name: 'Memory organization',
    nameDe: 'Speicherorganisation'
  } as InstructionGroup
} as const

export type InstructionGroupID = keyof typeof instructionGroups

/**
 * Specifies the type of the operand.
 */
export type OperandType =
  /**
   * The operator does not support any operand.
   */
  | 'NONE'

  /**
   * The operand is the address of a memory cell.
   */
  | 'ADDRESS'

  /**
   * The operand is a number that the operator uses immediately, rather than an
   * address of a memory cell.
   */
  | 'IMMEDIATE'

interface DocumentedAssemblyInstruction {
  /**
   * The name of the operator in upper case letters, for example `LOAD`.
   */
  name: string

  /**
   * The name of the operand in English.
   */
  operand: OperandType

  /**
   * The description of the operator in English.
   */
  description: string

  /**
   * The description of the operator in German.
   */
  descriptionDe: string
  group: InstructionGroupID
}

/**
 * The keys in this record are written in UPPERCASE letters on purpose to
 * distinguish the assembly instructions (UPPERCASE) from the machine
 * instructions (lowercase) more clearly.
 */
export const documentedAssemblyInstructions: Record<
  string,
  DocumentedAssemblyInstruction
> = {
  LOAD: {
    name: 'LOAD',
    operand: 'ADDRESS',
    description:
      'Loads the value at the specified address into the accumulator.',
    descriptionDe: 'Lädt den Wert der angegebenen Adresse in den Akkumulator.',
    group: 'memory'
  },
  LOADI: {
    name: 'LOADI',
    operand: 'IMMEDIATE',
    description:
      'Loads the specified number into the accumulator. Negative values are allowed; addresses are not.',
    descriptionDe:
      'Lädt die angegebene Zahl in den Akkumulator. Negative Werte sind möglich. Adressen sind nicht zulässig.',
    group: 'memory'
  },
  STORE: {
    name: 'STORE',
    operand: 'ADDRESS',
    description: 'Stores the accumulator value at the specified address.',
    descriptionDe:
      'Speichert den Wert im Akkumulator an der angegebenen Adresse.',
    group: 'memory'
  },
  ADD: {
    name: 'ADD',
    operand: 'ADDRESS',
    description: 'Adds the value at the specified address to the accumulator.',
    descriptionDe: 'Addiert den Wert der angegebenen Adresse zum Akkumulator.',
    group: 'arithmetic'
  },
  SUB: {
    name: 'SUB',
    operand: 'ADDRESS',
    description:
      'Subtracts the value at the specified address from the accumulator.',
    descriptionDe:
      'Subtrahiert den Wert der angegebenen Adresse vom Akkumulator.',
    group: 'arithmetic'
  },
  MUL: {
    name: 'MUL',
    operand: 'ADDRESS',
    description:
      'Multiplies the value at the specified address by the accumulator.',
    descriptionDe:
      'Multipliziert den Wert der angegebenen Adresse zum Akkumulator.',
    group: 'arithmetic'
  },
  DIV: {
    name: 'DIV',
    operand: 'ADDRESS',
    description:
      'Divides the accumulator by the value at the specified address.',
    descriptionDe:
      'Dividiert den Wert im Akkumulator durch den Wert der angegebenen Adresse.',
    group: 'arithmetic'
  },
  MOD: {
    name: 'MOD',
    operand: 'ADDRESS',
    description:
      'Divides the accumulator by the value at the specified address and stores the remainder in the accumulator.',
    descriptionDe:
      'Dividiert den Wert im Akkumulator durch den Wert der angegebenen Adresse und speichert den Rest im Akkumulator.',
    group: 'arithmetic'
  },
  DIVU: {
    name: 'DIVU',
    operand: 'ADDRESS',
    description:
      'Divides the accumulator by the value at the specified address using unsigned arithmetic.',
    descriptionDe:
      'Dividiert den Akkumulator durch den Wert an der angegebenen Adresse unter Verwendung vorzeichenloser Arithmetik.',
    group: 'arithmetic'
  },
  MODU: {
    name: 'MODU',
    operand: 'ADDRESS',
    description:
      'Divides the accumulator by the value at the specified address using unsigned arithmetic and stores the remainder in the accumulator.',
    descriptionDe:
      'Dividiert den Akkumulator durch den Wert an der angegebenen Adresse unter Verwendung vorzeichenloser Arithmetik und speichert den Rest im Akkumulator.',
    group: 'arithmetic'
  },
  MULH: {
    name: 'MULH',
    operand: 'ADDRESS',
    description:
      'Multiplies the accumulator by the value at the specified address and stores the upper 16 bits in the accumulator.',
    descriptionDe:
      'Multipliziert den Wert von der angegebenen Adresse zum Akkumulator und speichert die oberen 16 Bit im Akkumulator.',
    group: 'arithmetic'
  },
  MULHU: {
    name: 'MULHU',
    operand: 'ADDRESS',
    description:
      'Multiplies the accumulator by the value at the specified address using unsigned arithmetic and stores the upper 16 bits in the accumulator.',
    descriptionDe:
      'Multipliziert den Akkumulator mit dem Wert an der angegebenen Adresse unter Verwendung vorzeichenloser Arithmetik und speichert die oberen 16 Bit im Akkumulator.',
    group: 'arithmetic'
  },
  CMP: {
    name: 'CMP',
    operand: 'ADDRESS',
    description:
      'Compares the value at the specified address with the accumulator and sets the `Z` and `N` flags accordingly. Unlike `SUB`, the accumulator remains unchanged.',
    descriptionDe:
      'Vergleicht den Wert der angegebenen Adresse mit dem Akkumulator und setzt `Z`- und `N`-Flag entsprechend. Im Gegensatz zu `SUB` wird der Akkumulator nicht verändert.',
    group: 'arithmetic'
  },
  ADDI: {
    name: 'ADDI',
    operand: 'IMMEDIATE',
    description: 'Adds the specified value to the accumulator.',
    descriptionDe: 'Addiert den angegebenen Wert zum Akkumulator.',
    group: 'arithmetic'
  },
  SUBI: {
    name: 'SUBI',
    operand: 'IMMEDIATE',
    description: 'Subtracts the specified value from the accumulator.',
    descriptionDe: 'Subtrahiert den angegebenen Wert vom Akkumulator.',
    group: 'arithmetic'
  },
  MULI: {
    name: 'MULI',
    operand: 'IMMEDIATE',
    description: 'Multiplies the specified value into the accumulator.',
    descriptionDe: 'Multipliziert den angegebenen Wert zum Akkumulator.',
    group: 'arithmetic'
  },
  DIVI: {
    name: 'DIVI',
    operand: 'IMMEDIATE',
    description: 'Divides the value in the accumulator by the specified value.',
    descriptionDe:
      'Dividiert den Wert im Akkumulator durch den angegebenen Wert.',
    group: 'arithmetic'
  },
  MODI: {
    name: 'MODI',
    operand: 'IMMEDIATE',
    description:
      'Divides the accumulator by the specified value and stores the remainder in the accumulator.',
    descriptionDe:
      'Dividiert den Wert im Akkumulator durch den angegebenen Wert und speichert den Rest im Akkumulator.',
    group: 'arithmetic'
  },
  DIVUI: {
    name: 'DIVUI',
    operand: 'IMMEDIATE',
    description:
      'Divides the accumulator by the specified value using unsigned arithmetic.',
    descriptionDe:
      'Dividiert den Akkumulator durch den angegebenen Wert unter Verwendung vorzeichenloser Arithmetik.',
    group: 'arithmetic'
  },
  MODUI: {
    name: 'MODUI',
    operand: 'IMMEDIATE',
    description:
      'Divides the accumulator by the specified value using unsigned arithmetic and stores the remainder in the accumulator.',
    descriptionDe:
      'Dividiert den Akkumulator durch den angegebenen Wert unter Verwendung vorzeichenloser Arithmetik und speichert den Rest im Akkumulator.',
    group: 'arithmetic'
  },
  MULHI: {
    name: 'MULHI',
    operand: 'IMMEDIATE',
    description:
      'Multiplies the accumulator by the specified value and stores the upper 16 bits in the accumulator.',
    descriptionDe:
      'Multipliziert den angegebenen Wert zum Akkumulator und speicher die oberen 16 Bit im Akkumulator.',
    group: 'arithmetic'
  },
  MULHUI: {
    name: 'MULHUI',
    operand: 'IMMEDIATE',
    description:
      'Multiplies the accumulator by the specified value using unsigned arithmetic and stores the upper 16 bits in the accumulator.',
    descriptionDe:
      'Multipliziert den Akkumulator mit dem angegebenen Wert unter Verwendung vorzeichenloser Arithmetik und speichert die oberen 16 Bit im Akkumulator.',
    group: 'arithmetic'
  },
  CMPI: {
    name: 'CMPI',
    operand: 'IMMEDIATE',
    description:
      'Compares the specified value with the accumulator and sets the `Z` and `N` flags accordingly. Unlike `SUBI`, the accumulator is not modified.',
    descriptionDe:
      'Vergleicht den angegebenen Wert mit dem Akkumulator und setzt `Z`- und `N`-Flag entsprechend. Im Gegensatz zu `SUBI` wird der Akkumulator nicht verändert.',
    group: 'arithmetic'
  },
  AND: {
    name: 'AND',
    operand: 'ADDRESS',
    description:
      'Performs a bitwise `AND` of the accumulator and the value at the specified address.',
    descriptionDe:
      'Bitweise logische `UND`-Verknüpfung des Werts der angegebenen Adresse mit dem Akkumulator.',
    group: 'bitManipulation'
  },
  OR: {
    name: 'OR',
    operand: 'ADDRESS',
    description:
      'Performs a bitwise `OR` of the accumulator and the value at the specified address.',
    descriptionDe:
      'Bitweise logische `OODER`-Verknüpfung des Werts der angegebenen Adresse mit dem Akkumulator.',
    group: 'bitManipulation'
  },
  XOR: {
    name: 'XOR',
    operand: 'ADDRESS',
    description:
      'Performs a bitwise exclusive `OR` of the accumulator and the value at the specified address.',
    descriptionDe:
      'Bitweise logische Exklusiv-`ODER`-Verknüpfung des Werts der angegebenen Adresse mit dem Akkumulator.',
    group: 'bitManipulation'
  },
  NOT: {
    name: 'NOT',
    operand: 'NONE',
    description: 'Inverts the bits of the accumulator.',
    descriptionDe: 'Bitweise logische Invertierung des Werts im Akkumulator.',
    group: 'bitManipulation'
  },
  SHL: {
    name: 'SHL',
    operand: 'ADDRESS',
    description:
      'Shifts the accumulator left by the number of bits stored at the specified address, filling vacated bits with zeros.',
    descriptionDe:
      'Die Bitfolge im Akkumulator wird um die unter der angegebenen Adresse gespeicherte Anzahl Bits nach links geschoben. Frei werdende Bits werden mit `0`-Werten belegt.',
    group: 'bitManipulation'
  },
  SHR: {
    name: 'SHR',
    operand: 'ADDRESS',
    description:
      'Shifts the accumulator right by the number of bits stored at the specified address, filling vacated bits with zeros.',
    descriptionDe:
      'Die Bitfolge im Akkumulator wird um die unter der angegebenen Adresse gespeicherte Anzahl Bits nach rechts geschoben. Frei werdende Bits werden mit `0`-Werten belegt.',
    group: 'bitManipulation'
  },
  SHRA: {
    name: 'SHRA',
    operand: 'ADDRESS',
    description:
      'Shifts the accumulator right by the number of bits stored at the specified address, filling vacated bits with the original leading bit to preserve the sign.',
    descriptionDe:
      'Die Bitfolge im Akkumulator wird um die unter der angegebenen Adresse gespeicherte Anzahl Bits nach rechts geschoben. Frei werdende Bits werden mit dem ursprünglich vordersten Bit belegt (Vorzeichenerhalt).',
    group: 'bitManipulation'
  },
  ANDI: {
    name: 'ANDI',
    operand: 'IMMEDIATE',
    description:
      'Bitwise logical `AND` operation of the specified number with the accumulator.',
    descriptionDe:
      'Bitweise logische `UND`-Verknüpfung der angegebenen Zahl mit dem Akkumulator.',
    group: 'bitManipulation'
  },
  ORI: {
    name: 'ORI',
    operand: 'IMMEDIATE',
    description:
      'Bitwise logical `OR` operation of the specified number with the accumulator.',
    descriptionDe:
      'Bitweise logische `ODER`-Verknüpfung der angegebenen Zahl mit dem Akkumulator.',
    group: 'bitManipulation'
  },
  XORI: {
    name: 'XORI',
    operand: 'IMMEDIATE',
    description:
      'Performs a bitwise exclusive OR of the accumulator and the specified number.',
    descriptionDe:
      'Bitweise logische Exklusiv-Oder-Verknüpfung der angegebenen Zahl mit dem Akkumulator.',
    group: 'bitManipulation'
  },
  SHLI: {
    name: 'SHLI',
    operand: 'IMMEDIATE',
    description:
      'Shifts the accumulator left by the specified number of bits, filling vacated bits with zeros.',
    descriptionDe:
      'Die Bitfolge im Akkumulator wird um die angegebene Anzahl Bits nach links geschoben. Frei werdende Bits werden mit `0`-Werten belegt.',
    group: 'bitManipulation'
  },
  SHRI: {
    name: 'SHRI',
    operand: 'IMMEDIATE',
    description:
      'Shifts the accumulator right by the specified number of bits, filling vacated bits with zeros.',
    descriptionDe:
      'Die Bitfolge im Akkumulator wird um die angegebene Anzahl Bits nach rechts geschoben. Frei werdende Bits werden mit `0`-Werten belegt.',
    group: 'bitManipulation'
  },
  SHRAI: {
    name: 'SHRAI',
    operand: 'IMMEDIATE',
    description:
      'Shifts the accumulator right by the specified number of bits, filling vacated bits with the original leading bit to preserve the sign.',
    descriptionDe:
      'Die Bitfolge im Akkumulator wird um die angegebene Anzahl Bits nach rechts geschoben. Frei werdende Bits werden mit dem ursprünglich vordersten Bit belegt (Vorzeichenerhalt).',
    group: 'bitManipulation'
  },
  JMPP: {
    name: 'JMPP',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was positive (`> 0`), i.e. neither the `N` nor the `Z` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation positiv (`> 0`) war, d.h. weder `N` noch `Z`-Flag sind gesetzt.',
    group: 'jumps'
  },
  JMPNN: {
    name: 'JMPNN',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was nonnegative (`≥ 0`), i.e. the `N` flag is not set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht negativ (`≥ 0`) war, d.h. das `N`-Flag ist nicht gesetzt.',
    group: 'jumps'
  },
  JMPN: {
    name: 'JMPN',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was negative (`< 0`), i.e. the `N` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation negativ (`< 0`) war, d.h. das `N`-Flag ist gesetzt.',
    group: 'jumps'
  },
  JMPNP: {
    name: 'JMPNP',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was nonpositive (`≤ 0`), i.e. the `N` or `Z` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht positiv (`≤ 0`) war, d.h. das `N`-Flag oder das `Z`-Flag ist gesetzt.',
    group: 'jumps'
  },
  JMPZ: {
    name: 'JMPZ',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was zero (`= 0`), i.e. the `Z` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation null (`= 0`) war, d.h. das `Z`-Flag ist gesetzt.',
    group: 'jumps'
  },
  JMPNZ: {
    name: 'JMPNZ',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was nonzero (`≠ 0`), i.e. the `Z` flag is not set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht null (`≠ 0`) war, d.h. das `Z`-Flag ist nicht gesetzt.',
    group: 'jumps'
  },
  JMPV: {
    name: 'JMPV',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last operation caused a signed overflow, i.e. the `V` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn die letzte Operation einen vorzeichenbehafteten Überlauf verursacht hat, d.h. das `V`-Flag ist gesetzt.',
    group: 'jumps'
  },
  JMPC: {
    name: 'JMPC',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last operation caused an unsigned overflow, i.e. the `C` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn die letzte Operation einen vorzeichenlosen Überlauf verursacht hat, d.h. das `C`-Flag ist gesetzt.',
    group: 'jumps'
  },
  JMP: {
    name: 'JMP',
    operand: 'ADDRESS',
    description: 'Jumps to the specified address.',
    descriptionDe: 'Springt zur angegebenen Adresse.',
    group: 'jumps'
  },
  JGT: {
    name: 'JGT',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was positive (`> 0`), i.e. neither the `N` nor the `Z` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation positiv (`> 0`) war, d.h. weder `N` noch `Z`-Flag sind gesetzt.',
    group: 'alternativeJumps'
  },
  JGE: {
    name: 'JGE',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was nonnegative (`≥ 0`), i.e. the `N` flag is not set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht negativ (`≥ 0`) war, d.h. das `N`-Flag ist nicht gesetzt.',
    group: 'alternativeJumps'
  },
  JLT: {
    name: 'JLT',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was negative (`< 0`), i.e. the `N` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation negativ (`< 0`) war, d.h. das `N`-Flag ist gesetzt.',
    group: 'alternativeJumps'
  },
  JLE: {
    name: 'JLE',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was nonpositive (`≤ 0`), i.e. the `N` or `Z` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht positiv (`≤ 0`) war, d.h. das `N`-Flag oder das `Z`-Flag ist gesetzt.',
    group: 'alternativeJumps'
  },
  JEQ: {
    name: 'JEQ',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was zero (`= 0`), i.e. the `Z` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation null (`= 0`) war, d.h. das `Z`-Flag ist gesetzt.',
    group: 'alternativeJumps'
  },
  JNE: {
    name: 'JNE',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was nonzero (`≠ 0`), i.e. the `Z` flag is not set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht null (`≠ 0`) war, d.h. das `Z`-Flag ist nicht gesetzt.',
    group: 'alternativeJumps'
  },
  JOV: {
    name: 'JOV',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last operation caused a signed overflow, i.e. the `V` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn die letzte Operation einen vorzeichenbehafteten Überlauf verursacht hat, d.h. das `V`-Flag ist gesetzt.',
    group: 'alternativeJumps'
  },
  JOC: {
    name: 'JOC',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last operation caused an unsigned overflow, i.e. the `C` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn die letzte Operation einen vorzeichenlosen Überlauf verursacht hat, d.h. das `C`-Flag ist gesetzt.',
    group: 'alternativeJumps'
  },
  JHI: {
    name: 'JHI',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if neither the `C` nor the `Z` flag is set (unsigned higher).',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation positiv (`> 0`) war, d.h. weder `C` noch `Z`-Flag sind gesetzt.',
    group: 'unsignedJumps'
  },
  JHS: {
    name: 'JHS',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the `C` flag is not set (unsigned higher or same).',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht negativ (`≥ 0`) war, d.h. das `C`-Flag ist nicht gesetzt.',
    group: 'unsignedJumps'
  },
  JLO: {
    name: 'JLO',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the `C` flag is set (unsigned lower).',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation negativ (`< 0`) war, d.h. das `C`-Flag ist gesetzt.',
    group: 'unsignedJumps'
  },
  JLS: {
    name: 'JLS',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the `C` or `Z` flag is set (unsigned lower or same).',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht positiv (`≤ 0`) war, d.h. das `C`-Flag oder das `Z`-Flag ist gesetzt.',
    group: 'unsignedJumps'
  },
  HALT: {
    name: 'HALT',
    operand: 'NONE',
    description: 'Stops the processor. This instruction has no address.',
    descriptionDe: 'Hält den Prozessor an. Dieser Befehl hat keine Adresse.',
    group: 'miscellaneous'
  },
  HOLD: {
    name: 'HOLD',
    operand: 'NONE',
    description: 'Synonym for `HALT`.',
    descriptionDe: 'Synonym für `HALT`.',
    group: 'miscellaneous'
  },
  RESET: {
    name: 'RESET',
    operand: 'NONE',
    description:
      'Resets the processor to its initial state. This instruction has no address.',
    descriptionDe:
      'Setzt den Prozessor auf den Startzustand zurück. Dieser Befehl hat keine Adresse.',
    group: 'miscellaneous'
  },
  NOOP: {
    name: 'NOOP',
    operand: 'NONE',
    description:
      'Does nothing (NO OPeration). This instruction has no address.',
    descriptionDe:
      'Tut einfach nichts (NO OPeration). Dieser Befehl hat keine Adresse.',
    group: 'miscellaneous'
  },
  LOADC: {
    name: 'LOADC',
    operand: 'NONE',
    description:
      'Loads the carry flag into the accumulator (`1` for true, `0` for false). This instruction has no address.',
    descriptionDe:
      'Lädt den Wert des Carry-Flags in den Akkumulator (`1` für WAHR, `0` für FALSE). Dieser Befehl hat keine Adresse.',
    group: 'miscellaneous'
  },
  JSR: {
    name: 'JSR',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address and saves the next PC on the stack (subroutine call). The stack pointer is decremented by `1`.',
    descriptionDe:
      'Springt zu der angegebenen Adresse und speichert den Folge-`PC` auf dem Stack (Unterprogrammaufruf). Der Stackpointer wird dazu um `1` erniedrigt.',
    group: 'stackPointer'
  },
  RTS: {
    name: 'RTS',
    operand: 'NONE',
    description:
      'Jumps to the address in the memory cell addressed by the stack pointer (subroutine return). The stack pointer is then incremented by `1`.',
    descriptionDe:
      'Springt zu der Adresse in der Speicherzelle, auf die der Stackpointer zeigt (Unterprogramm-Rücksprung). Der Stackpointer wird anschließend um `1` erhöht.',
    group: 'stackPointer'
  },
  PUSH: {
    name: 'PUSH',
    operand: 'NONE',
    description:
      'Decrements the stack pointer by `1` and stores the accumulator value at the resulting address.',
    descriptionDe:
      'Erniedrigt den Stackpointer um `1` und speichert den Akkumulatorwert an der nun durch den Stackpointer gegebenen Adresse.',
    group: 'stackPointer'
  },
  POP: {
    name: 'POP',
    operand: 'NONE',
    description:
      'Loads the contents of the memory cell addressed by the stack pointer into the accumulator and increments the stack pointer by `1`.',
    descriptionDe:
      'Lädt den Inhalt der durch den Stackpointer gegebenen Adresse in den Akkumulator und erhöht den Stackpointer um `1`.',
    group: 'stackPointer'
  },
  RSV: {
    name: 'RSV',
    operand: 'IMMEDIATE',
    description:
      'Decrements the stack pointer by the immediate value in the address field to reserve space (for example, `RSV $1`).',
    descriptionDe:
      'Erniedrigt den Stackpointer um den im Adressteil gegebenen unmittelbaren Wert (Platz reservieren), zum Beispiel `RSV $1`.',
    group: 'stackPointer'
  },
  REL: {
    name: 'REL',
    operand: 'IMMEDIATE',
    description:
      'Increments the stack pointer by the immediate value in the address field to release space (for example, `REL $1`).',
    descriptionDe:
      'Erhöht den Stackpointer um den im Adressteil gegebenen unmittelbaren Wert (Platz freigeben), zum Beispiel `REL $1`.',
    group: 'stackPointer'
  },
  CALL: {
    name: 'CALL',
    operand: 'ADDRESS',
    description: 'Alternative notation for `JSR`.',
    descriptionDe: 'Alternative Notation zu `JSR`.',
    group: 'stackPointer'
  },
  RETURN: {
    name: 'RETURN',
    operand: 'NONE',
    description: 'Alternative notation for `RTS`.',
    descriptionDe: 'Alternative Notation zu `RTS`.',
    group: 'stackPointer'
  },
  WORD: {
    name: 'WORD',
    operand: 'IMMEDIATE',
    description:
      'Initializes a memory cell with the specified number; negative values are allowed.',
    descriptionDe:
      'Besetzt eine Speicherzelle mit der angegebenen Zahl, negative Werte sind möglich.',
    group: 'storage'
  }
} as const

/**
 * Numeric opcode values used by the Minimaschine instruction set.
 *
 * The keys in this record are written in lowercase letters on purpose to
 * distinguish the machine instructions (lowercase) from the assemble
 * instruction (UPPERCASE) more clearly.
 *
 * @see
 * {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L8|Original Java source code}
 * @see
 * {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L4|Original Javascript source code}
 */
export const instructions = {
  noop: 0,
  reset: 1,
  jsr: 5,
  rts: 6,
  rsv: 7,
  rel: 8,
  add: 10,
  sub: 11,
  mul: 12,
  div: 13,
  mod: 14,
  cmp: 15,
  divu: 16,
  modu: 17,
  mulh: 18,
  mulhu: 19,
  load: 20,
  store: 21,
  loadc: 22,
  push: 25,
  pop: 26,
  jgt: 30,
  jge: 31,
  jlt: 32,
  jle: 33,
  jeq: 34,
  jne: 35,
  jmp: 36,
  jov: 37,
  joc: 38,
  jhi: 40,
  jhs: 41,
  jlo: 42,
  jls: 43,
  and: 50,
  or: 51,
  xor: 52,
  shl: 53,
  shr: 54,
  shra: 55,
  not: 56,
  halt: 99,
  ill: -1
} as const

/**
 * Encoded addressing mode values stored alongside instruction opcodes.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L51|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L49|Original Javascript source code}
 */
export const addressingModes = {
  none: 0,

  /**
   * Direct addressing, in the form `<address>`: the address component specifies
   * the address of the memory cell to be accessed.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD 67
   *   ```
   */
  absolute: 1,

  /**
   * Immediate addressing, in the form `$<address>`: the address component is
   * the operand; Immediate addressing mode puts the actual constant value right
   * inside the machine instruction itself “immediate“ pseudo-instructions
   * ending in `I` have the same effect.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD $67
   *   ```
   *
   *   or
   *
   *   ```
   *   LOADI 67
   *   ```
   */
  immediate: 2,

  /**
   * Indirect addressing, in the form `(<address>)`: the address component
   * specifies a memory cell that contains the address of the memory cell to be
   * accessed.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD (67)
   *   ```
   */
  indirect: 3,

  /**
   * Offset addressing in the form `<address>(SP)`: the sum of the address and
   * the stack pointer value specifies the address of the memory cell to be
   * accessed.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD 67(SP)
   *   ```
   */
  offset: 4,

  /**
   * Offset-indirect addressing in the form `@<address>(SP)`: the sum of the
   * address and the stack pointer value specifies a memory cell that contains
   * the address of the memory cell to be accessed.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD @67(SP)
   *   ```
   */
  offsetIndirect: 5,

  /**
   * Immediate-offset addressing in the form `$<address>(SP)`: the address
   * component — i.e., the sum of the stack pointer value and the address —
   * serves as the operand.
   *
   * @example
   *   For example
   *
   *   ```
   *   LOAD $67(SP)
   *   ```
   */
  offsetImmediate: 6
} as const

/**
 * Maps assembler mnemonics to opcodes and opcodes back to display mnemonics.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L5|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L58|Original Javascript source code}
 */
export class AssemblerInstructions {
  declare private instructions: Map<string, number>

  declare private reversed: Map<number, string>

  /**
   * Builds the instruction lookup tables, including supported aliases.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L8|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L59|Original Javascript source code}
   */
  constructor() {
    this.instructions = new Map()
    this.reversed = new Map()
    const i = instructions
    this.instructions.set('NOOP', i.noop)
    this.instructions.set('HOLD', i.halt)
    this.instructions.set('HALT', i.halt)
    this.instructions.set('RESET', i.reset)
    this.instructions.set('PUSH', i.push)
    this.instructions.set('POP', i.pop)
    this.instructions.set('RSV', i.rsv)
    this.instructions.set('REL', i.rel)
    this.instructions.set('JSR', i.jsr)
    this.instructions.set('RTS', i.rts)
    this.instructions.set('NOT', i.not)
    this.instructions.set('ADD', i.add)
    this.instructions.set('SUB', i.sub)
    this.instructions.set('MUL', i.mul)
    this.instructions.set('DIV', i.div)
    this.instructions.set('MOD', i.mod)
    this.instructions.set('CMP', i.cmp)
    this.instructions.set('DIVU', i.divu)
    this.instructions.set('MODU', i.modu)
    this.instructions.set('MULH', i.mulh)
    this.instructions.set('MULHU', i.mulhu)
    this.instructions.set('AND', i.and)
    this.instructions.set('OR', i.or)
    this.instructions.set('XOR', i.xor)
    this.instructions.set('SHL', i.shl)
    this.instructions.set('SHR', i.shr)
    this.instructions.set('SHRA', i.shra)
    this.instructions.set('LOAD', i.load)
    this.instructions.set('LOADC', i.loadc)
    this.instructions.set('STORE', i.store)
    this.instructions.set('JGT', i.jgt)
    this.instructions.set('JGE', i.jge)
    this.instructions.set('JLT', i.jlt)
    this.instructions.set('JLE', i.jle)
    this.instructions.set('JEQ', i.jeq)
    this.instructions.set('JNE', i.jne)
    this.instructions.set('JOV', i.jov)
    this.instructions.set('JOC', i.joc)
    this.instructions.set('JHI', i.jhi)
    this.instructions.set('JHS', i.jhs)
    this.instructions.set('JLO', i.jlo)
    this.instructions.set('JLS', i.jls)

    // Alternative names for conditional jumps
    this.instructions.set('JMPP', i.jgt)
    this.instructions.set('JMPNN', i.jge)
    this.instructions.set('JMPN', i.jlt)
    this.instructions.set('JMPNP', i.jle)
    this.instructions.set('JMPZ', i.jeq)
    this.instructions.set('JMPNZ', i.jne)
    this.instructions.set('JMP', i.jmp)
    this.instructions.set('JMPV', i.jov)
    this.instructions.set('JMPC', i.joc)

    // Alternative formats
    this.instructions.set('ADDI', i.add + 300)
    this.instructions.set('SUBI', i.sub + 300)
    this.instructions.set('MULI', i.mul + 300)
    this.instructions.set('DIVI', i.div + 300)
    this.instructions.set('MODI', i.mod + 300)
    this.instructions.set('CMPI', i.cmp + 300)
    this.instructions.set('DIVUI', i.divu + 300)
    this.instructions.set('MODUI', i.modu + 300)
    this.instructions.set('MULHI', i.mulh + 300)
    this.instructions.set('MULHUI', i.mulhu + 300)
    this.instructions.set('ANDI', i.and + 300)
    this.instructions.set('ORI', i.or + 300)
    this.instructions.set('XORI', i.xor + 300)
    this.instructions.set('SHLI', i.shl + 300)
    this.instructions.set('SHRI', i.shr + 300)
    this.instructions.set('SHRAI', i.shra + 300)
    this.instructions.set('LOADI', i.load + 300)
    this.instructions.set('CALL', i.jsr)
    this.instructions.set('RETURN', i.rts)

    this.instructions.set('WORD', -256)

    this.instructions.set('noop', i.noop)
    this.instructions.set('hold', i.halt)
    this.instructions.set('halt', i.halt)
    this.instructions.set('reset', i.reset)
    this.instructions.set('push', i.push)
    this.instructions.set('pop', i.pop)
    this.instructions.set('rsv', i.rsv)
    this.instructions.set('rel', i.rel)
    this.instructions.set('jsr', i.jsr)
    this.instructions.set('rts', i.rts)
    this.instructions.set('not', i.not)
    this.instructions.set('add', i.add)
    this.instructions.set('sub', i.sub)
    this.instructions.set('mul', i.mul)
    this.instructions.set('div', i.div)
    this.instructions.set('mod', i.mod)
    this.instructions.set('cmp', i.cmp)
    this.instructions.set('divu', i.divu)
    this.instructions.set('modu', i.modu)
    this.instructions.set('mulh', i.mulh)
    this.instructions.set('mulhu', i.mulhu)
    this.instructions.set('and', i.and)
    this.instructions.set('or', i.or)
    this.instructions.set('xor', i.xor)
    this.instructions.set('shl', i.shl)
    this.instructions.set('shr', i.shr)
    this.instructions.set('shra', i.shra)
    this.instructions.set('load', i.load)
    this.instructions.set('loadc', i.loadc)
    this.instructions.set('store', i.store)
    this.instructions.set('jgt', i.jgt)
    this.instructions.set('jge', i.jge)
    this.instructions.set('jlt', i.jlt)
    this.instructions.set('jle', i.jle)
    this.instructions.set('jeq', i.jeq)
    this.instructions.set('jne', i.jne)
    this.instructions.set('jov', i.jov)
    this.instructions.set('joc', i.joc)
    this.instructions.set('jhi', i.jhi)
    this.instructions.set('jhs', i.jhs)
    this.instructions.set('jlo', i.jlo)
    this.instructions.set('jls', i.jls)

    this.instructions.set('jmpp', i.jgt)
    this.instructions.set('jmpnn', i.jge)
    this.instructions.set('jmpn', i.jlt)
    this.instructions.set('jmpnp', i.jle)
    this.instructions.set('jmpz', i.jeq)
    this.instructions.set('jmpnz', i.jne)
    this.instructions.set('jmp', i.jmp)
    this.instructions.set('jmpv', i.jov)
    this.instructions.set('jmpc', i.joc)

    // Alternative formats
    this.instructions.set('addi', i.add + 300)
    this.instructions.set('subi', i.sub + 300)
    this.instructions.set('muli', i.mul + 300)
    this.instructions.set('divi', i.div + 300)
    this.instructions.set('modi', i.mod + 300)
    this.instructions.set('cmpi', i.cmp + 300)
    this.instructions.set('divui', i.divu + 300)
    this.instructions.set('modui', i.modu + 300)
    this.instructions.set('mulhi', i.mulh + 300)
    this.instructions.set('mulhui', i.mulhu + 300)
    this.instructions.set('andi', i.and + 300)
    this.instructions.set('ori', i.or + 300)
    this.instructions.set('xori', i.xor + 300)
    this.instructions.set('shli', i.shl + 300)
    this.instructions.set('shri', i.shr + 300)
    this.instructions.set('shrai', i.shra + 300)
    this.instructions.set('loadi', i.load + 300)
    this.instructions.set('word', -256)
    this.instructions.set('call', i.jsr)
    this.instructions.set('return', i.rts)

    this.reversed.set(i.noop, 'NOOP')
    this.reversed.set(i.halt, 'HALT')
    this.reversed.set(i.reset, 'RESET')
    this.reversed.set(i.push, 'PUSH')
    this.reversed.set(i.pop, 'POP')
    this.reversed.set(i.rsv, 'RSV')
    this.reversed.set(i.rel, 'REL')
    this.reversed.set(i.jsr, 'JSR')
    this.reversed.set(i.rts, 'RTS')
    this.reversed.set(i.not, 'NOT')
    this.reversed.set(i.add, 'ADD')
    this.reversed.set(i.sub, 'SUB')
    this.reversed.set(i.mul, 'MUL')
    this.reversed.set(i.div, 'DIV')
    this.reversed.set(i.mod, 'MOD')
    this.reversed.set(i.cmp, 'CMP')
    this.reversed.set(i.divu, 'DIVU')
    this.reversed.set(i.modu, 'MODU')
    this.reversed.set(i.mulh, 'MULH')
    this.reversed.set(i.mulhu, 'MULHU')
    this.reversed.set(i.and, 'AND')
    this.reversed.set(i.or, 'OR')
    this.reversed.set(i.xor, 'XOR')
    this.reversed.set(i.shl, 'SHL')
    this.reversed.set(i.shr, 'SHR')
    this.reversed.set(i.shra, 'SHRA')
    this.reversed.set(i.load, 'LOAD')
    this.reversed.set(i.loadc, 'LOADC')
    this.reversed.set(i.store, 'STORE')
    this.reversed.set(i.jgt, 'JMPP')
    this.reversed.set(i.jge, 'JMPNN')
    this.reversed.set(i.jlt, 'JMPN')
    this.reversed.set(i.jle, 'JMPNP')
    this.reversed.set(i.jeq, 'JMPZ')
    this.reversed.set(i.jne, 'JMPNZ')
    this.reversed.set(i.jmp, 'JMP')
    this.reversed.set(i.jov, 'JMPV')
    this.reversed.set(i.joc, 'JMPC')
    this.reversed.set(i.jhi, 'JHI')
    this.reversed.set(i.jhs, 'JHS')
    this.reversed.set(i.jlo, 'JLO')
    this.reversed.set(i.jls, 'JLS')
  }

  /**
   * Reports whether a mnemonic is recognized by the assembler.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L201|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L255|Original Javascript source code}
   */
  hasMnemonic(name: string): boolean {
    return this.instructions.has(name)
  }

  /**
   * Returns the opcode associated with a mnemonic, if it is known.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L205|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L259|Original Javascript source code}
   */
  getOpcode(name: string): number | undefined {
    return this.instructions.get(name)
  }

  /**
   * Returns the canonical display mnemonic for an opcode.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L209|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L263|Original Javascript source code}
   */
  getMnemonic(op: number): string {
    if (op == -1) {
      return ''
    } else {
      return this.reversed.get(op) ?? '---'
    }
  }
}

/**
 * Shared assembler mnemonic lookup.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/AssemblerBefehle.java#L10|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuKonstanten.js#L273|Original Javascript source code}
 */
export const assemblerInstructions = new AssemblerInstructions()
