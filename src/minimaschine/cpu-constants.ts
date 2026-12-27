/**
 * @module
 *
 * Defines Minimaschine instruction opcodes, addressing modes, and assembler
 * instruction metadata.
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/CpuKonstanten.js
 */

import {
  type MachineInstructionID,
  machineInstructions
} from './machine-instructions.js'

export { addressingModes } from './cpu-execution-constants.js'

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

  /**
   * The name of the machine instruction (for example `load`) or the opcode
   * itself (for example `-256` by `word`)
   */
  machineInstruction: MachineInstructionID | number

  /**
   * Add `300` to the opcode
   */
  isImmediate?: boolean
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
    group: 'memory',
    machineInstruction: 'load'
  },
  LOADI: {
    name: 'LOADI',
    operand: 'IMMEDIATE',
    description:
      'Loads the specified number into the accumulator. Negative values are allowed; addresses are not.',
    descriptionDe:
      'Lädt die angegebene Zahl in den Akkumulator. Negative Werte sind möglich. Adressen sind nicht zulässig.',
    group: 'memory',
    machineInstruction: 'load',
    isImmediate: true
  },
  STORE: {
    name: 'STORE',
    operand: 'ADDRESS',
    description: 'Stores the accumulator value at the specified address.',
    descriptionDe:
      'Speichert den Wert im Akkumulator an der angegebenen Adresse.',
    group: 'memory',
    machineInstruction: 'store'
  },
  ADD: {
    name: 'ADD',
    operand: 'ADDRESS',
    description: 'Adds the value at the specified address to the accumulator.',
    descriptionDe: 'Addiert den Wert der angegebenen Adresse zum Akkumulator.',
    group: 'arithmetic',
    machineInstruction: 'add'
  },
  SUB: {
    name: 'SUB',
    operand: 'ADDRESS',
    description:
      'Subtracts the value at the specified address from the accumulator.',
    descriptionDe:
      'Subtrahiert den Wert der angegebenen Adresse vom Akkumulator.',
    group: 'arithmetic',
    machineInstruction: 'sub'
  },
  MUL: {
    name: 'MUL',
    operand: 'ADDRESS',
    description:
      'Multiplies the value at the specified address by the accumulator.',
    descriptionDe:
      'Multipliziert den Wert der angegebenen Adresse zum Akkumulator.',
    group: 'arithmetic',
    machineInstruction: 'mul'
  },
  DIV: {
    name: 'DIV',
    operand: 'ADDRESS',
    description:
      'Divides the accumulator by the value at the specified address.',
    descriptionDe:
      'Dividiert den Wert im Akkumulator durch den Wert der angegebenen Adresse.',
    group: 'arithmetic',
    machineInstruction: 'div'
  },
  MOD: {
    name: 'MOD',
    operand: 'ADDRESS',
    description:
      'Divides the accumulator by the value at the specified address and stores the remainder in the accumulator.',
    descriptionDe:
      'Dividiert den Wert im Akkumulator durch den Wert der angegebenen Adresse und speichert den Rest im Akkumulator.',
    group: 'arithmetic',
    machineInstruction: 'mod'
  },
  DIVU: {
    name: 'DIVU',
    operand: 'ADDRESS',
    description:
      'Divides the accumulator by the value at the specified address using unsigned arithmetic.',
    descriptionDe:
      'Dividiert den Akkumulator durch den Wert an der angegebenen Adresse unter Verwendung vorzeichenloser Arithmetik.',
    group: 'arithmetic',
    machineInstruction: 'divu'
  },
  MODU: {
    name: 'MODU',
    operand: 'ADDRESS',
    description:
      'Divides the accumulator by the value at the specified address using unsigned arithmetic and stores the remainder in the accumulator.',
    descriptionDe:
      'Dividiert den Akkumulator durch den Wert an der angegebenen Adresse unter Verwendung vorzeichenloser Arithmetik und speichert den Rest im Akkumulator.',
    group: 'arithmetic',
    machineInstruction: 'modu'
  },
  MULH: {
    name: 'MULH',
    operand: 'ADDRESS',
    description:
      'Multiplies the accumulator by the value at the specified address and stores the upper 16 bits in the accumulator.',
    descriptionDe:
      'Multipliziert den Wert von der angegebenen Adresse zum Akkumulator und speichert die oberen 16 Bit im Akkumulator.',
    group: 'arithmetic',
    machineInstruction: 'mulh'
  },
  MULHU: {
    name: 'MULHU',
    operand: 'ADDRESS',
    description:
      'Multiplies the accumulator by the value at the specified address using unsigned arithmetic and stores the upper 16 bits in the accumulator.',
    descriptionDe:
      'Multipliziert den Akkumulator mit dem Wert an der angegebenen Adresse unter Verwendung vorzeichenloser Arithmetik und speichert die oberen 16 Bit im Akkumulator.',
    group: 'arithmetic',
    machineInstruction: 'mulhu'
  },
  CMP: {
    name: 'CMP',
    operand: 'ADDRESS',
    description:
      'Compares the value at the specified address with the accumulator and sets the `Z` and `N` flags accordingly. Unlike `SUB`, the accumulator remains unchanged.',
    descriptionDe:
      'Vergleicht den Wert der angegebenen Adresse mit dem Akkumulator und setzt `Z`- und `N`-Flag entsprechend. Im Gegensatz zu `SUB` wird der Akkumulator nicht verändert.',
    group: 'arithmetic',
    machineInstruction: 'cmp'
  },
  ADDI: {
    name: 'ADDI',
    operand: 'IMMEDIATE',
    description: 'Adds the specified value to the accumulator.',
    descriptionDe: 'Addiert den angegebenen Wert zum Akkumulator.',
    group: 'arithmetic',
    machineInstruction: 'add',
    isImmediate: true
  },
  SUBI: {
    name: 'SUBI',
    operand: 'IMMEDIATE',
    description: 'Subtracts the specified value from the accumulator.',
    descriptionDe: 'Subtrahiert den angegebenen Wert vom Akkumulator.',
    group: 'arithmetic',
    machineInstruction: 'sub',
    isImmediate: true
  },
  MULI: {
    name: 'MULI',
    operand: 'IMMEDIATE',
    description: 'Multiplies the specified value into the accumulator.',
    descriptionDe: 'Multipliziert den angegebenen Wert zum Akkumulator.',
    group: 'arithmetic',
    machineInstruction: 'mul',
    isImmediate: true
  },
  DIVI: {
    name: 'DIVI',
    operand: 'IMMEDIATE',
    description: 'Divides the value in the accumulator by the specified value.',
    descriptionDe:
      'Dividiert den Wert im Akkumulator durch den angegebenen Wert.',
    group: 'arithmetic',
    machineInstruction: 'div',
    isImmediate: true
  },
  MODI: {
    name: 'MODI',
    operand: 'IMMEDIATE',
    description:
      'Divides the accumulator by the specified value and stores the remainder in the accumulator.',
    descriptionDe:
      'Dividiert den Wert im Akkumulator durch den angegebenen Wert und speichert den Rest im Akkumulator.',
    group: 'arithmetic',
    machineInstruction: 'mod',
    isImmediate: true
  },
  DIVUI: {
    name: 'DIVUI',
    operand: 'IMMEDIATE',
    description:
      'Divides the accumulator by the specified value using unsigned arithmetic.',
    descriptionDe:
      'Dividiert den Akkumulator durch den angegebenen Wert unter Verwendung vorzeichenloser Arithmetik.',
    group: 'arithmetic',
    machineInstruction: 'divu',
    isImmediate: true
  },
  MODUI: {
    name: 'MODUI',
    operand: 'IMMEDIATE',
    description:
      'Divides the accumulator by the specified value using unsigned arithmetic and stores the remainder in the accumulator.',
    descriptionDe:
      'Dividiert den Akkumulator durch den angegebenen Wert unter Verwendung vorzeichenloser Arithmetik und speichert den Rest im Akkumulator.',
    group: 'arithmetic',
    machineInstruction: 'modu',
    isImmediate: true
  },
  MULHI: {
    name: 'MULHI',
    operand: 'IMMEDIATE',
    description:
      'Multiplies the accumulator by the specified value and stores the upper 16 bits in the accumulator.',
    descriptionDe:
      'Multipliziert den angegebenen Wert zum Akkumulator und speicher die oberen 16 Bit im Akkumulator.',
    group: 'arithmetic',
    machineInstruction: 'mulh',
    isImmediate: true
  },
  MULHUI: {
    name: 'MULHUI',
    operand: 'IMMEDIATE',
    description:
      'Multiplies the accumulator by the specified value using unsigned arithmetic and stores the upper 16 bits in the accumulator.',
    descriptionDe:
      'Multipliziert den Akkumulator mit dem angegebenen Wert unter Verwendung vorzeichenloser Arithmetik und speichert die oberen 16 Bit im Akkumulator.',
    group: 'arithmetic',
    machineInstruction: 'mulhu',
    isImmediate: true
  },
  CMPI: {
    name: 'CMPI',
    operand: 'IMMEDIATE',
    description:
      'Compares the specified value with the accumulator and sets the `Z` and `N` flags accordingly. Unlike `SUBI`, the accumulator is not modified.',
    descriptionDe:
      'Vergleicht den angegebenen Wert mit dem Akkumulator und setzt `Z`- und `N`-Flag entsprechend. Im Gegensatz zu `SUBI` wird der Akkumulator nicht verändert.',
    group: 'arithmetic',
    machineInstruction: 'cmp',
    isImmediate: true
  },
  AND: {
    name: 'AND',
    operand: 'ADDRESS',
    description:
      'Performs a bitwise `AND` of the accumulator and the value at the specified address.',
    descriptionDe:
      'Bitweise logische `UND`-Verknüpfung des Werts der angegebenen Adresse mit dem Akkumulator.',
    group: 'bitManipulation',
    machineInstruction: 'and'
  },
  OR: {
    name: 'OR',
    operand: 'ADDRESS',
    description:
      'Performs a bitwise `OR` of the accumulator and the value at the specified address.',
    descriptionDe:
      'Bitweise logische `OODER`-Verknüpfung des Werts der angegebenen Adresse mit dem Akkumulator.',
    group: 'bitManipulation',
    machineInstruction: 'or'
  },
  XOR: {
    name: 'XOR',
    operand: 'ADDRESS',
    description:
      'Performs a bitwise exclusive `OR` of the accumulator and the value at the specified address.',
    descriptionDe:
      'Bitweise logische Exklusiv-`ODER`-Verknüpfung des Werts der angegebenen Adresse mit dem Akkumulator.',
    group: 'bitManipulation',
    machineInstruction: 'xor'
  },
  NOT: {
    name: 'NOT',
    operand: 'NONE',
    description: 'Inverts the bits of the accumulator.',
    descriptionDe: 'Bitweise logische Invertierung des Werts im Akkumulator.',
    group: 'bitManipulation',
    machineInstruction: 'not'
  },
  SHL: {
    name: 'SHL',
    operand: 'ADDRESS',
    description:
      'Shifts the accumulator left by the number of bits stored at the specified address, filling vacated bits with zeros.',
    descriptionDe:
      'Die Bitfolge im Akkumulator wird um die unter der angegebenen Adresse gespeicherte Anzahl Bits nach links geschoben. Frei werdende Bits werden mit `0`-Werten belegt.',
    group: 'bitManipulation',
    machineInstruction: 'shl'
  },
  SHR: {
    name: 'SHR',
    operand: 'ADDRESS',
    description:
      'Shifts the accumulator right by the number of bits stored at the specified address, filling vacated bits with zeros.',
    descriptionDe:
      'Die Bitfolge im Akkumulator wird um die unter der angegebenen Adresse gespeicherte Anzahl Bits nach rechts geschoben. Frei werdende Bits werden mit `0`-Werten belegt.',
    group: 'bitManipulation',
    machineInstruction: 'shr'
  },
  SHRA: {
    name: 'SHRA',
    operand: 'ADDRESS',
    description:
      'Shifts the accumulator right by the number of bits stored at the specified address, filling vacated bits with the original leading bit to preserve the sign.',
    descriptionDe:
      'Die Bitfolge im Akkumulator wird um die unter der angegebenen Adresse gespeicherte Anzahl Bits nach rechts geschoben. Frei werdende Bits werden mit dem ursprünglich vordersten Bit belegt (Vorzeichenerhalt).',
    group: 'bitManipulation',
    machineInstruction: 'shra'
  },
  ANDI: {
    name: 'ANDI',
    operand: 'IMMEDIATE',
    description:
      'Bitwise logical `AND` operation of the specified number with the accumulator.',
    descriptionDe:
      'Bitweise logische `UND`-Verknüpfung der angegebenen Zahl mit dem Akkumulator.',
    group: 'bitManipulation',
    machineInstruction: 'and',
    isImmediate: true
  },
  ORI: {
    name: 'ORI',
    operand: 'IMMEDIATE',
    description:
      'Bitwise logical `OR` operation of the specified number with the accumulator.',
    descriptionDe:
      'Bitweise logische `ODER`-Verknüpfung der angegebenen Zahl mit dem Akkumulator.',
    group: 'bitManipulation',
    machineInstruction: 'or',
    isImmediate: true
  },
  XORI: {
    name: 'XORI',
    operand: 'IMMEDIATE',
    description:
      'Performs a bitwise exclusive OR of the accumulator and the specified number.',
    descriptionDe:
      'Bitweise logische Exklusiv-Oder-Verknüpfung der angegebenen Zahl mit dem Akkumulator.',
    group: 'bitManipulation',
    machineInstruction: 'xor',
    isImmediate: true
  },
  SHLI: {
    name: 'SHLI',
    operand: 'IMMEDIATE',
    description:
      'Shifts the accumulator left by the specified number of bits, filling vacated bits with zeros.',
    descriptionDe:
      'Die Bitfolge im Akkumulator wird um die angegebene Anzahl Bits nach links geschoben. Frei werdende Bits werden mit `0`-Werten belegt.',
    group: 'bitManipulation',
    machineInstruction: 'shl',
    isImmediate: true
  },
  SHRI: {
    name: 'SHRI',
    operand: 'IMMEDIATE',
    description:
      'Shifts the accumulator right by the specified number of bits, filling vacated bits with zeros.',
    descriptionDe:
      'Die Bitfolge im Akkumulator wird um die angegebene Anzahl Bits nach rechts geschoben. Frei werdende Bits werden mit `0`-Werten belegt.',
    group: 'bitManipulation',
    machineInstruction: 'shr',
    isImmediate: true
  },
  SHRAI: {
    name: 'SHRAI',
    operand: 'IMMEDIATE',
    description:
      'Shifts the accumulator right by the specified number of bits, filling vacated bits with the original leading bit to preserve the sign.',
    descriptionDe:
      'Die Bitfolge im Akkumulator wird um die angegebene Anzahl Bits nach rechts geschoben. Frei werdende Bits werden mit dem ursprünglich vordersten Bit belegt (Vorzeichenerhalt).',
    group: 'bitManipulation',
    machineInstruction: 'shra',
    isImmediate: true
  },
  JMPP: {
    name: 'JMPP',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was positive (`> 0`), i.e. neither the `N` nor the `Z` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation positiv (`> 0`) war, d.h. weder `N` noch `Z`-Flag sind gesetzt.',
    group: 'jumps',
    machineInstruction: 'jgt'
  },
  JMPNN: {
    name: 'JMPNN',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was nonnegative (`≥ 0`), i.e. the `N` flag is not set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht negativ (`≥ 0`) war, d.h. das `N`-Flag ist nicht gesetzt.',
    group: 'jumps',
    machineInstruction: 'jge'
  },
  JMPN: {
    name: 'JMPN',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was negative (`< 0`), i.e. the `N` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation negativ (`< 0`) war, d.h. das `N`-Flag ist gesetzt.',
    group: 'jumps',
    machineInstruction: 'jlt'
  },
  JMPNP: {
    name: 'JMPNP',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was nonpositive (`≤ 0`), i.e. the `N` or `Z` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht positiv (`≤ 0`) war, d.h. das `N`-Flag oder das `Z`-Flag ist gesetzt.',
    group: 'jumps',
    machineInstruction: 'jle'
  },
  JMPZ: {
    name: 'JMPZ',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was zero (`= 0`), i.e. the `Z` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation null (`= 0`) war, d.h. das `Z`-Flag ist gesetzt.',
    group: 'jumps',
    machineInstruction: 'jeq'
  },
  JMPNZ: {
    name: 'JMPNZ',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was nonzero (`≠ 0`), i.e. the `Z` flag is not set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht null (`≠ 0`) war, d.h. das `Z`-Flag ist nicht gesetzt.',
    group: 'jumps',
    machineInstruction: 'jne'
  },
  JMPV: {
    name: 'JMPV',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last operation caused a signed overflow, i.e. the `V` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn die letzte Operation einen vorzeichenbehafteten Überlauf verursacht hat, d.h. das `V`-Flag ist gesetzt.',
    group: 'jumps',
    machineInstruction: 'jov'
  },
  JMPC: {
    name: 'JMPC',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last operation caused an unsigned overflow, i.e. the `C` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn die letzte Operation einen vorzeichenlosen Überlauf verursacht hat, d.h. das `C`-Flag ist gesetzt.',
    group: 'jumps',
    machineInstruction: 'joc'
  },
  JMP: {
    name: 'JMP',
    operand: 'ADDRESS',
    description: 'Jumps to the specified address.',
    descriptionDe: 'Springt zur angegebenen Adresse.',
    group: 'jumps',
    machineInstruction: 'jmp'
  },
  JGT: {
    name: 'JGT',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was positive (`> 0`), i.e. neither the `N` nor the `Z` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation positiv (`> 0`) war, d.h. weder `N` noch `Z`-Flag sind gesetzt.',
    group: 'alternativeJumps',
    machineInstruction: 'jgt'
  },
  JGE: {
    name: 'JGE',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was nonnegative (`≥ 0`), i.e. the `N` flag is not set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht negativ (`≥ 0`) war, d.h. das `N`-Flag ist nicht gesetzt.',
    group: 'alternativeJumps',
    machineInstruction: 'jge'
  },
  JLT: {
    name: 'JLT',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was negative (`< 0`), i.e. the `N` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation negativ (`< 0`) war, d.h. das `N`-Flag ist gesetzt.',
    group: 'alternativeJumps',
    machineInstruction: 'jlt'
  },
  JLE: {
    name: 'JLE',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was nonpositive (`≤ 0`), i.e. the `N` or `Z` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht positiv (`≤ 0`) war, d.h. das `N`-Flag oder das `Z`-Flag ist gesetzt.',
    group: 'alternativeJumps',
    machineInstruction: 'jle'
  },
  JEQ: {
    name: 'JEQ',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was zero (`= 0`), i.e. the `Z` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation null (`= 0`) war, d.h. das `Z`-Flag ist gesetzt.',
    group: 'alternativeJumps',
    machineInstruction: 'jeq'
  },
  JNE: {
    name: 'JNE',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last result was nonzero (`≠ 0`), i.e. the `Z` flag is not set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht null (`≠ 0`) war, d.h. das `Z`-Flag ist nicht gesetzt.',
    group: 'alternativeJumps',
    machineInstruction: 'jne'
  },
  JOV: {
    name: 'JOV',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last operation caused a signed overflow, i.e. the `V` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn die letzte Operation einen vorzeichenbehafteten Überlauf verursacht hat, d.h. das `V`-Flag ist gesetzt.',
    group: 'alternativeJumps',
    machineInstruction: 'jov'
  },
  JOC: {
    name: 'JOC',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the last operation caused an unsigned overflow, i.e. the `C` flag is set.',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn die letzte Operation einen vorzeichenlosen Überlauf verursacht hat, d.h. das `C`-Flag ist gesetzt.',
    group: 'alternativeJumps',
    machineInstruction: 'joc'
  },
  JHI: {
    name: 'JHI',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if neither the `C` nor the `Z` flag is set (unsigned higher).',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation positiv (`> 0`) war, d.h. weder `C` noch `Z`-Flag sind gesetzt.',
    group: 'unsignedJumps',
    machineInstruction: 'jhi'
  },
  JHS: {
    name: 'JHS',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the `C` flag is not set (unsigned higher or same).',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht negativ (`≥ 0`) war, d.h. das `C`-Flag ist nicht gesetzt.',
    group: 'unsignedJumps',
    machineInstruction: 'jhs'
  },
  JLO: {
    name: 'JLO',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the `C` flag is set (unsigned lower).',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation negativ (`< 0`) war, d.h. das `C`-Flag ist gesetzt.',
    group: 'unsignedJumps',
    machineInstruction: 'jlo'
  },
  JLS: {
    name: 'JLS',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address if the `C` or `Z` flag is set (unsigned lower or same).',
    descriptionDe:
      'Springt zur angegebenen Adresse, wenn das Ergebnis der letzen Operation nicht positiv (`≤ 0`) war, d.h. das `C`-Flag oder das `Z`-Flag ist gesetzt.',
    group: 'unsignedJumps',
    machineInstruction: 'jls'
  },
  HALT: {
    name: 'HALT',
    operand: 'NONE',
    description: 'Stops the processor. This instruction has no address.',
    descriptionDe: 'Hält den Prozessor an. Dieser Befehl hat keine Adresse.',
    group: 'miscellaneous',
    machineInstruction: 'halt'
  },
  HOLD: {
    name: 'HOLD',
    operand: 'NONE',
    description: 'Synonym for `HALT`.',
    descriptionDe: 'Synonym für `HALT`.',
    group: 'miscellaneous',
    machineInstruction: 'halt'
  },
  RESET: {
    name: 'RESET',
    operand: 'NONE',
    description:
      'Resets the processor to its initial state. This instruction has no address.',
    descriptionDe:
      'Setzt den Prozessor auf den Startzustand zurück. Dieser Befehl hat keine Adresse.',
    group: 'miscellaneous',
    machineInstruction: 'reset'
  },
  NOOP: {
    name: 'NOOP',
    operand: 'NONE',
    description:
      'Does nothing (NO OPeration). This instruction has no address.',
    descriptionDe:
      'Tut einfach nichts (NO OPeration). Dieser Befehl hat keine Adresse.',
    group: 'miscellaneous',
    machineInstruction: 'noop'
  },
  LOADC: {
    name: 'LOADC',
    operand: 'NONE',
    description:
      'Loads the carry flag into the accumulator (`1` for true, `0` for false). This instruction has no address.',
    descriptionDe:
      'Lädt den Wert des Carry-Flags in den Akkumulator (`1` für WAHR, `0` für FALSE). Dieser Befehl hat keine Adresse.',
    group: 'miscellaneous',
    machineInstruction: 'loadc'
  },
  JSR: {
    name: 'JSR',
    operand: 'ADDRESS',
    description:
      'Jumps to the specified address and saves the next PC on the stack (subroutine call). The stack pointer is decremented by `1`.',
    descriptionDe:
      'Springt zu der angegebenen Adresse und speichert den Folge-`PC` auf dem Stack (Unterprogrammaufruf). Der Stackpointer wird dazu um `1` erniedrigt.',
    group: 'stackPointer',
    machineInstruction: 'jsr'
  },
  RTS: {
    name: 'RTS',
    operand: 'NONE',
    description:
      'Jumps to the address in the memory cell addressed by the stack pointer (subroutine return). The stack pointer is then incremented by `1`.',
    descriptionDe:
      'Springt zu der Adresse in der Speicherzelle, auf die der Stackpointer zeigt (Unterprogramm-Rücksprung). Der Stackpointer wird anschließend um `1` erhöht.',
    group: 'stackPointer',
    machineInstruction: 'rts'
  },
  PUSH: {
    name: 'PUSH',
    operand: 'NONE',
    description:
      'Decrements the stack pointer by `1` and stores the accumulator value at the resulting address.',
    descriptionDe:
      'Erniedrigt den Stackpointer um `1` und speichert den Akkumulatorwert an der nun durch den Stackpointer gegebenen Adresse.',
    group: 'stackPointer',
    machineInstruction: 'push'
  },
  POP: {
    name: 'POP',
    operand: 'NONE',
    description:
      'Loads the contents of the memory cell addressed by the stack pointer into the accumulator and increments the stack pointer by `1`.',
    descriptionDe:
      'Lädt den Inhalt der durch den Stackpointer gegebenen Adresse in den Akkumulator und erhöht den Stackpointer um `1`.',
    group: 'stackPointer',
    machineInstruction: 'pop'
  },
  RSV: {
    name: 'RSV',
    operand: 'IMMEDIATE',
    description:
      'Decrements the stack pointer by the immediate value in the address field to reserve space (for example, `RSV $1`).',
    descriptionDe:
      'Erniedrigt den Stackpointer um den im Adressteil gegebenen unmittelbaren Wert (Platz reservieren), zum Beispiel `RSV $1`.',
    group: 'stackPointer',
    machineInstruction: 'rsv'
  },
  REL: {
    name: 'REL',
    operand: 'IMMEDIATE',
    description:
      'Increments the stack pointer by the immediate value in the address field to release space (for example, `REL $1`).',
    descriptionDe:
      'Erhöht den Stackpointer um den im Adressteil gegebenen unmittelbaren Wert (Platz freigeben), zum Beispiel `REL $1`.',
    group: 'stackPointer',
    machineInstruction: 'rel'
  },
  CALL: {
    name: 'CALL',
    operand: 'ADDRESS',
    description: 'Alternative notation for `JSR`.',
    descriptionDe: 'Alternative Notation zu `JSR`.',
    group: 'stackPointer',
    machineInstruction: 'jsr'
  },
  RETURN: {
    name: 'RETURN',
    operand: 'NONE',
    description: 'Alternative notation for `RTS`.',
    descriptionDe: 'Alternative Notation zu `RTS`.',
    group: 'stackPointer',
    machineInstruction: 'rts'
  },
  WORD: {
    name: 'WORD',
    operand: 'IMMEDIATE',
    description:
      'Initializes a memory cell with the specified number; negative values are allowed.',
    descriptionDe:
      'Besetzt eine Speicherzelle mit der angegebenen Zahl, negative Werte sind möglich.',
    group: 'storage',
    machineInstruction: -256
  }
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
    const i = machineInstructions
    this.instructions.set('NOOP', i.noop.opcode)
    this.instructions.set('HOLD', i.halt.opcode)
    this.instructions.set('HALT', i.halt.opcode)
    this.instructions.set('RESET', i.reset.opcode)
    this.instructions.set('PUSH', i.push.opcode)
    this.instructions.set('POP', i.pop.opcode)
    this.instructions.set('RSV', i.rsv.opcode)
    this.instructions.set('REL', i.rel.opcode)
    this.instructions.set('JSR', i.jsr.opcode)
    this.instructions.set('RTS', i.rts.opcode)
    this.instructions.set('NOT', i.not.opcode)
    this.instructions.set('ADD', i.add.opcode)
    this.instructions.set('SUB', i.sub.opcode)
    this.instructions.set('MUL', i.mul.opcode)
    this.instructions.set('DIV', i.div.opcode)
    this.instructions.set('MOD', i.mod.opcode)
    this.instructions.set('CMP', i.cmp.opcode)
    this.instructions.set('DIVU', i.divu.opcode)
    this.instructions.set('MODU', i.modu.opcode)
    this.instructions.set('MULH', i.mulh.opcode)
    this.instructions.set('MULHU', i.mulhu.opcode)
    this.instructions.set('AND', i.and.opcode)
    this.instructions.set('OR', i.or.opcode)
    this.instructions.set('XOR', i.xor.opcode)
    this.instructions.set('SHL', i.shl.opcode)
    this.instructions.set('SHR', i.shr.opcode)
    this.instructions.set('SHRA', i.shra.opcode)
    this.instructions.set('LOAD', i.load.opcode)
    this.instructions.set('LOADC', i.loadc.opcode)
    this.instructions.set('STORE', i.store.opcode)
    this.instructions.set('JGT', i.jgt.opcode)
    this.instructions.set('JGE', i.jge.opcode)
    this.instructions.set('JLT', i.jlt.opcode)
    this.instructions.set('JLE', i.jle.opcode)
    this.instructions.set('JEQ', i.jeq.opcode)
    this.instructions.set('JNE', i.jne.opcode)
    this.instructions.set('JOV', i.jov.opcode)
    this.instructions.set('JOC', i.joc.opcode)
    this.instructions.set('JHI', i.jhi.opcode)
    this.instructions.set('JHS', i.jhs.opcode)
    this.instructions.set('JLO', i.jlo.opcode)
    this.instructions.set('JLS', i.jls.opcode)

    // Alternative names for conditional jumps
    this.instructions.set('JMPP', i.jgt.opcode)
    this.instructions.set('JMPNN', i.jge.opcode)
    this.instructions.set('JMPN', i.jlt.opcode)
    this.instructions.set('JMPNP', i.jle.opcode)
    this.instructions.set('JMPZ', i.jeq.opcode)
    this.instructions.set('JMPNZ', i.jne.opcode)
    this.instructions.set('JMP', i.jmp.opcode)
    this.instructions.set('JMPV', i.jov.opcode)
    this.instructions.set('JMPC', i.joc.opcode)

    // Alternative formats
    this.instructions.set('ADDI', i.add.opcode + 300)
    this.instructions.set('SUBI', i.sub.opcode + 300)
    this.instructions.set('MULI', i.mul.opcode + 300)
    this.instructions.set('DIVI', i.div.opcode + 300)
    this.instructions.set('MODI', i.mod.opcode + 300)
    this.instructions.set('CMPI', i.cmp.opcode + 300)
    this.instructions.set('DIVUI', i.divu.opcode + 300)
    this.instructions.set('MODUI', i.modu.opcode + 300)
    this.instructions.set('MULHI', i.mulh.opcode + 300)
    this.instructions.set('MULHUI', i.mulhu.opcode + 300)
    this.instructions.set('ANDI', i.and.opcode + 300)
    this.instructions.set('ORI', i.or.opcode + 300)
    this.instructions.set('XORI', i.xor.opcode + 300)
    this.instructions.set('SHLI', i.shl.opcode + 300)
    this.instructions.set('SHRI', i.shr.opcode + 300)
    this.instructions.set('SHRAI', i.shra.opcode + 300)
    this.instructions.set('LOADI', i.load.opcode + 300)
    this.instructions.set('CALL', i.jsr.opcode)
    this.instructions.set('RETURN', i.rts.opcode)

    this.instructions.set('WORD', -256)

    this.instructions.set('noop', i.noop.opcode)
    this.instructions.set('hold', i.halt.opcode)
    this.instructions.set('halt', i.halt.opcode)
    this.instructions.set('reset', i.reset.opcode)
    this.instructions.set('push', i.push.opcode)
    this.instructions.set('pop', i.pop.opcode)
    this.instructions.set('rsv', i.rsv.opcode)
    this.instructions.set('rel', i.rel.opcode)
    this.instructions.set('jsr', i.jsr.opcode)
    this.instructions.set('rts', i.rts.opcode)
    this.instructions.set('not', i.not.opcode)
    this.instructions.set('add', i.add.opcode)
    this.instructions.set('sub', i.sub.opcode)
    this.instructions.set('mul', i.mul.opcode)
    this.instructions.set('div', i.div.opcode)
    this.instructions.set('mod', i.mod.opcode)
    this.instructions.set('cmp', i.cmp.opcode)
    this.instructions.set('divu', i.divu.opcode)
    this.instructions.set('modu', i.modu.opcode)
    this.instructions.set('mulh', i.mulh.opcode)
    this.instructions.set('mulhu', i.mulhu.opcode)
    this.instructions.set('and', i.and.opcode)
    this.instructions.set('or', i.or.opcode)
    this.instructions.set('xor', i.xor.opcode)
    this.instructions.set('shl', i.shl.opcode)
    this.instructions.set('shr', i.shr.opcode)
    this.instructions.set('shra', i.shra.opcode)
    this.instructions.set('load', i.load.opcode)
    this.instructions.set('loadc', i.loadc.opcode)
    this.instructions.set('store', i.store.opcode)
    this.instructions.set('jgt', i.jgt.opcode)
    this.instructions.set('jge', i.jge.opcode)
    this.instructions.set('jlt', i.jlt.opcode)
    this.instructions.set('jle', i.jle.opcode)
    this.instructions.set('jeq', i.jeq.opcode)
    this.instructions.set('jne', i.jne.opcode)
    this.instructions.set('jov', i.jov.opcode)
    this.instructions.set('joc', i.joc.opcode)
    this.instructions.set('jhi', i.jhi.opcode)
    this.instructions.set('jhs', i.jhs.opcode)
    this.instructions.set('jlo', i.jlo.opcode)
    this.instructions.set('jls', i.jls.opcode)

    this.instructions.set('jmpp', i.jgt.opcode)
    this.instructions.set('jmpnn', i.jge.opcode)
    this.instructions.set('jmpn', i.jlt.opcode)
    this.instructions.set('jmpnp', i.jle.opcode)
    this.instructions.set('jmpz', i.jeq.opcode)
    this.instructions.set('jmpnz', i.jne.opcode)
    this.instructions.set('jmp', i.jmp.opcode)
    this.instructions.set('jmpv', i.jov.opcode)
    this.instructions.set('jmpc', i.joc.opcode)

    // Alternative formats
    this.instructions.set('addi', i.add.opcode + 300)
    this.instructions.set('subi', i.sub.opcode + 300)
    this.instructions.set('muli', i.mul.opcode + 300)
    this.instructions.set('divi', i.div.opcode + 300)
    this.instructions.set('modi', i.mod.opcode + 300)
    this.instructions.set('cmpi', i.cmp.opcode + 300)
    this.instructions.set('divui', i.divu.opcode + 300)
    this.instructions.set('modui', i.modu.opcode + 300)
    this.instructions.set('mulhi', i.mulh.opcode + 300)
    this.instructions.set('mulhui', i.mulhu.opcode + 300)
    this.instructions.set('andi', i.and.opcode + 300)
    this.instructions.set('ori', i.or.opcode + 300)
    this.instructions.set('xori', i.xor.opcode + 300)
    this.instructions.set('shli', i.shl.opcode + 300)
    this.instructions.set('shri', i.shr.opcode + 300)
    this.instructions.set('shrai', i.shra.opcode + 300)
    this.instructions.set('loadi', i.load.opcode + 300)
    this.instructions.set('word', -256)
    this.instructions.set('call', i.jsr.opcode)
    this.instructions.set('return', i.rts.opcode)

    this.reversed.set(i.noop.opcode, 'NOOP')
    this.reversed.set(i.halt.opcode, 'HALT')
    this.reversed.set(i.reset.opcode, 'RESET')
    this.reversed.set(i.push.opcode, 'PUSH')
    this.reversed.set(i.pop.opcode, 'POP')
    this.reversed.set(i.rsv.opcode, 'RSV')
    this.reversed.set(i.rel.opcode, 'REL')
    this.reversed.set(i.jsr.opcode, 'JSR')
    this.reversed.set(i.rts.opcode, 'RTS')
    this.reversed.set(i.not.opcode, 'NOT')
    this.reversed.set(i.add.opcode, 'ADD')
    this.reversed.set(i.sub.opcode, 'SUB')
    this.reversed.set(i.mul.opcode, 'MUL')
    this.reversed.set(i.div.opcode, 'DIV')
    this.reversed.set(i.mod.opcode, 'MOD')
    this.reversed.set(i.cmp.opcode, 'CMP')
    this.reversed.set(i.divu.opcode, 'DIVU')
    this.reversed.set(i.modu.opcode, 'MODU')
    this.reversed.set(i.mulh.opcode, 'MULH')
    this.reversed.set(i.mulhu.opcode, 'MULHU')
    this.reversed.set(i.and.opcode, 'AND')
    this.reversed.set(i.or.opcode, 'OR')
    this.reversed.set(i.xor.opcode, 'XOR')
    this.reversed.set(i.shl.opcode, 'SHL')
    this.reversed.set(i.shr.opcode, 'SHR')
    this.reversed.set(i.shra.opcode, 'SHRA')
    this.reversed.set(i.load.opcode, 'LOAD')
    this.reversed.set(i.loadc.opcode, 'LOADC')
    this.reversed.set(i.store.opcode, 'STORE')
    this.reversed.set(i.jgt.opcode, 'JMPP')
    this.reversed.set(i.jge.opcode, 'JMPNN')
    this.reversed.set(i.jlt.opcode, 'JMPN')
    this.reversed.set(i.jle.opcode, 'JMPNP')
    this.reversed.set(i.jeq.opcode, 'JMPZ')
    this.reversed.set(i.jne.opcode, 'JMPNZ')
    this.reversed.set(i.jmp.opcode, 'JMP')
    this.reversed.set(i.jov.opcode, 'JMPV')
    this.reversed.set(i.joc.opcode, 'JMPC')
    this.reversed.set(i.jhi.opcode, 'JHI')
    this.reversed.set(i.jhs.opcode, 'JHS')
    this.reversed.set(i.jlo.opcode, 'JLO')
    this.reversed.set(i.jls.opcode, 'JLS')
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
