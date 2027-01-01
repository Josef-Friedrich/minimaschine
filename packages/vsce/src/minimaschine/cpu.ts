/**
 * @module
 *
 * Implements the Minimaschine CPU execution engines and reports machine and
 * display state through observers.
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/CPUs.js
 */

import { addressingModes, getMnemonic } from './assembly-instructions.js'
import {
  MicroStepCode,
  MicroStepNg,
  microSteps
} from './cpu-execution-constants.js'
import {
  getMachineInstruction,
  illegalOpcode,
  machineInstructions
} from './machine-instructions.js'
import type { Memory, MemoryObserver } from './memory.js'
import { Register } from './register.js'

export { microSteps } from './cpu-execution-constants.js'

interface MemoryCell {
  /**
   * 0 - 65535
   */
  address: number
  value: number
}

/**
 * The corresponding German word ist `Speicherauszüge`.
 */
class MemoryPreview {
  cpu: Cpu

  constructor(cpu: Cpu) {
    this.cpu = cpu
  }

  /**
   * Der Speicherinhalt der nächsten vier Speicherzellen einschließlich des
   * Werts des Programmzählers; so sind der aktuelle und der folgende Befehl
   * uninterpretiert sichtbar
   *
   * Der Programmzähler wird im Mikroschritt `fetch_operator` um eins
   * hochgezählt und im `fetch_operand` nochmals um eins. Erst im Mikroschritt
   * `complete` erscheint der neue Programmzähler
   *
   * Während des Mikroschritte bleibt dieser Auszug beim Programmzähler zu
   * Beginn.
   */
  get programCounter(): MemoryCell[] {
    return []
  }

  /**
   * Der Speicherinhalt um den Wert des letzten Adressteils.
   *
   * Wird beispielsweise der Befehl `LOAD 100` assembliert, so werden ab dem
   * Mikroschritt `exec_1` die Speicherzellen 100 und 101 angezeigt.
   */
  get operandAddress(): MemoryCell[] {
    return []
  }

  /**
   * Der Speicherinhalt über dem Wert des Stackpointers.
   *
   * Es werden drei Speicherzelleninhalten angezeigt.
   */
  get stackPointer(): MemoryCell[] {
    return []
  }
}

/**
 * Receives machine display updates and control-state notifications.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuBeobachter.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L38|Original Javascript source code}
 */
export interface CpuObserver {
  /**
   * Receives formatted register, memory, flag, bus, and micro-step values.
   *
   * @param update - Formatted CPU display state.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuBeobachter.java#L4|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L61|Original Javascript source code}
   */
  onDisplayUpdate(update: CpuDisplayUpdate): void

  /**
   * Enables or disables the controls associated with CPU execution.
   *
   * @param value - Whether execution controls should be enabled.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuBeobachter.java#L32|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L31|Original Javascript source code}
   */
  setExecutionControlsEnabled(value: boolean): void

  /**
   * Receives a runtime error produced by the CPU.
   *
   * @param text - Error message to display.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuBeobachter.java#L30|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L22|Original Javascript source code}
   */
  reportError(text: string): void
}

/**
 * Formatted values for one CPU display update.
 *
 * Optional properties represent values that are not available for a display
 * update; absent values are not encoded as empty strings.
 */
export interface CpuDisplayUpdate {
  /**
   * Formatted value on the data bus, when active.
   */
  dataValue?: string

  /**
   * Formatted value on the address bus, when active.
   */
  addressValue?: string

  /**
   * First formatted ALU input, when available.
   */
  alu1?: string

  /**
   * Second formatted ALU input, when available.
   */
  alu2?: string

  /**
   * Formatted ALU result, when available.
   */
  alu3?: string

  /**
   * Formatted accumulator value.
   */
  ac: string

  /**
   * Formatted stack pointer value.
   */
  sp: string

  /**
   * Whether the equality flag is set.
   */
  eqflag: boolean

  /**
   * Whether the less-than flag is set.
   */
  ltflag: boolean

  /**
   * Whether the overflow flag is set.
   */
  ovflag: boolean

  /**
   * Whether the carry flag is set.
   */
  crflag: boolean

  /**
   * Instruction mnemonic or encoded instruction value, if available.
   */
  ir1?: string

  /**
   * Formatted address or operand portion of the instruction.
   */
  ir2: string

  /**
   * Formatted program counter value.
   */
  pc: string

  /**
   * Addresses displayed in the program-memory view.
   */
  programAddresses: string[]

  /**
   * Values displayed in the program-memory view.
   */
  programMemory: string[]

  /**
   * Addresses displayed in the data-memory view.
   */
  dataAddresses: string[]

  /**
   * Values displayed in the data-memory view.
   */
  dataMemory: string[]

  /**
   * Addresses displayed in the stack-memory view.
   */
  stackAddresses: string[]

  /**
   * Values displayed in the stack-memory view.
   */
  stackMemory: string[]

  /**
   * Name of the current micro-step, when available.
   */
  microStep?: string

  /**
   * Current control-bus activity label, when available.
   *
   * For example `lesen` or `schreiben`.
   *
   * The corresponding original German identifier is named `steuerbusAnzeige`.
   */
  controlBusDisplay?: string

  /**
   * Symbol for the current ALU operation, when available.
   */
  aluOp?: string
}

/**
 * Optional, unformatted values and memory-window changes for a CPU display
 * update. Omitted values leave memory windows unchanged and indicate
 * unavailable bus, ALU, or micro-step values. The mnemonic is shown by
 * default.
 */
export interface CpuDisplayUpdateOptions extends Pick<
  CpuDisplayUpdate,
  | 'dataValue'
  | 'addressValue'
  | 'alu1'
  | 'alu2'
  | 'alu3'
  | 'microStep'
  | 'aluOp'
> {
  /**
   * Whether to show the instruction mnemonic instead of its encoded value.
   */
  showMnemonic?: boolean

  /**
   * New program-memory window start address.
   */
  programWindowStartAddress?: number

  /**
   * New data-memory window start address.
   */
  dataWindowStartAddress?: number

  /**
   * New stack-memory window start address.
   */
  stackWindowStartAddress?: number
}

/**
 * Shared registers, execution options, and display behavior for CPU variants.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L38|Original Javascript source code}
 */
export abstract class Cpu {
  /**
   * The less-than, negative or `N` flag.
   *
   * The corresponding original German identifier is named `ltflag`.
   */
  declare ltFlag: boolean

  /**
   * The equality, zero or `Z` flag.
   *
   * The corresponding original German identifier is named `eqflag`.
   */
  declare eqFlag: boolean

  /**
   * The overflow or `V` flag.
   *
   * The corresponding original German identifier is named `ovflag`.
   */
  declare ovFlag: boolean

  /**
   * The carry or `C` flag.
   *
   * The corresponding original German identifier is named `crflag`.
   */
  declare crFlag: boolean

  /**
   * Opcode of the current instruction.
   *
   * The corresponding original German identifier is named `befehlscode`.
   */
  declare opcode: number

  /**
   * Addressing mode of the current instruction operand.
   *
   * The corresponding original German identifier is named `adressmodus`.
   */
  declare addressingMode: number

  /**
   * Addressing mode captured when the current instruction was fetched.
   *
   * The corresponding original German identifier is named ``.
   */
  declare initialAddressingMode: number

  /**
   * Current effective operand address or immediate value.
   *
   * The corresponding original German identifier is named ``.
   */
  declare address: number

  /**
   * Starting address of the last program-memory display window.
   *
   * The corresponding original German identifier is named `progAdrAlt`.
   */
  declare programWindowStartAddress: number

  /**
   * Starting address of the last data-memory display window.
   *
   * The corresponding original German identifier is named `dataAdrAlt`.
   */
  declare dataWindowStartAddress: number

  /**
   * Starting address of the last stack-memory display window.
   *
   * The corresponding original German identifier is named `stackAdrAlt`.
   */
  declare stackWindowStartAddress: number

  /**
   * Addresses currently shown in the program-memory display window.
   *
   * The corresponding original German identifier is named `progadr`.
   */
  declare programAddresses: string[]

  /**
   * Values currently shown in the program-memory display window.
   *
   * The corresponding original German identifier is named `progmem`.
   */
  declare programMemory: string[]

  /**
   * Addresses currently shown in the data-memory display window.
   *
   * The corresponding original German identifier is named `dataadr`.
   */
  declare dataAddresses: string[]

  /**
   * Values currently shown in the data-memory display window.
   *
   * The corresponding original German identifier is named `datamem`.
   */
  declare dataMemory: string[]

  /**
   * Addresses currently shown in the stack-memory display window.
   *
   * The corresponding original German identifier is named `stackadr`.
   */
  declare stackAddresses: string[]

  /**
   * Values currently shown in the stack-memory display window.
   *
   * The corresponding original German identifier is named `stackmem`.
   */
  declare stackMemory: string[]

  /**
   * Memory accessed by this CPU.
   *
   * The corresponding original German identifier is named `speicher`.
   */
  declare memory: Memory

  /**
   * Program counter register.
   *
   * The corresponding original German identifier is named `pc`.
   */
  declare programCounter: Register

  /**
   * Accumulator register.
   *
   * The corresponding original German identifier is named `a`.
   */
  declare accumulator: Register

  /**
   * Stack pointer register.
   *
   * The corresponding original German identifier is named `sp`.
   */
  declare stackPointer: Register

  /**
   * Observers notified of CPU display and control-state changes.
   *
   * The corresponding original German identifier is named `beobachter`.
   */
  declare observers: CpuObserver[]

  /**
   * Maximum duration for continuous execution, in seconds.
   *
   * The corresponding original German identifier is named `schranke`.
   */
  declare public executionTimeLimit: number

  /**
   * Whether displayed numeric values use hexadecimal notation.
   *
   * The corresponding original German identifier is named `hexaAnzeige`.
   */
  private _hexadecimalDisplay: boolean

  /**
   * Whether displayed numeric values use unsigned decimal notation.
   *
   * The corresponding original German identifier is named `unsignedAnzeige`.
   */
  private _unsignedDisplay: boolean

  /**
   * Whether at least one display snapshot has been emitted.
   *
   * The corresponding original German identifier is named `letzterDa`.
   */
  declare hasDisplaySnapshot: boolean

  /**
   * Whether instructions from the extended instruction set are enabled.
   *
   * The corresponding original German identifier is named `erweitert`.
   */
  declare public extendedMode: boolean

  /**
   * Current control-bus activity label displayed to observers.
   *
   * For example `lesen` or `schreiben`.
   *
   * The corresponding original German identifier is named `steuerbusAnzeige`.
   */
  declare controlBusDisplay: string

  /**
   * Data-bus value from the most recent display update.
   *
   * The corresponding original German identifier is named `datenWert_letzter`.
   */
  declare lastDataBusValue?: string

  /**
   * Address-bus value from the most recently emitted display update.
   *
   * The corresponding original German identifier is named `adressWert_letzter`.
   */
  declare lastAddressBusValue?: string

  /**
   * First ALU display value from the most recent update.
   *
   * The corresponding original German identifier is named `alu1_letzter`.
   */
  declare lastAluInput1?: string

  /**
   * Second ALU display value from the most recent update.
   *
   * The corresponding original German identifier is named `alu2_letzter`.
   */
  declare lastAluInput2?: string

  /**
   * ALU result display value from the most recent update.
   *
   * The corresponding original German identifier is named `alu3_letzter`.
   */
  declare lastAluResult?: string

  /**
   * Micro-step label from the most recent display update.
   *
   * The corresponding original German identifier is named `mikro_letzter`.
   */
  declare lastMicroStep?: string

  /**
   * Whether the last display update requested mnemonic instruction output.
   *
   * The corresponding original German identifier is named `opMnemo_letzter`.
   */
  declare lastDisplayUsesMnemonic: boolean

  /**
   * ALU operation label from the most recent update.
   *
   * The corresponding original German identifier is named `aluOp_Letzter`.
   */
  declare lastAluOperation?: string

  /**
   * Creates a CPU attached to memory and initializes its architectural state.
   *
   * @param memory - Memory used by this CPU.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L96|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L39|Original Javascript source code}
   */
  constructor(memory: Memory) {
    this.ltFlag = false
    this.eqFlag = false
    this.ovFlag = false
    this.crFlag = false
    this.opcode = -1
    this.addressingMode = addressingModes.none
    this.initialAddressingMode = addressingModes.none
    this.address = 0
    this.programWindowStartAddress = 0
    this.dataWindowStartAddress = 0
    this.stackWindowStartAddress = -2
    this.programAddresses = ['', '', '', '']
    this.programMemory = ['', '', '', '']
    this.dataAddresses = ['', '']
    this.dataMemory = ['', '']
    this.stackAddresses = ['', '', '']
    this.stackMemory = ['', '', '']
    this.memory = memory
    this.programCounter = new Register()
    this.accumulator = new Register()
    this.stackPointer = new Register()
    this.stackPointer.value = -2
    this.observers = []
    this.executionTimeLimit = 1
    this._hexadecimalDisplay = false
    this._unsignedDisplay = false
    this.hasDisplaySnapshot = false
    this.extendedMode = false
    this.controlBusDisplay = ''
    this.lastDataBusValue = undefined
    this.lastAddressBusValue = undefined
    this.lastAluInput1 = undefined
    this.lastAluInput2 = undefined
    this.lastAluResult = undefined
    this.lastMicroStep = undefined
    this.lastDisplayUsesMnemonic = false
    this.lastAluOperation = undefined
    this.reset()
  }

  /**
   * Registers a display observer for future machine updates.
   *
   * @param observer - Observer to notify of display and control-state changes.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L114|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L81|Original Javascript source code}
   */
  registerObserver(observer: CpuObserver): void {
    this.observers.push(observer)
  }

  /**
   * Whether displayed numeric values use hexadecimal notation.
   */
  get hexadecimalDisplay(): boolean {
    return this._hexadecimalDisplay
  }

  /**
   * Selects hexadecimal display and refreshes the current display state.
   *
   * @param enabled - Whether hexadecimal notation should be used.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L123|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L85|Original Javascript source code}
   */
  set hexadecimalDisplay(enabled: boolean) {
    this._hexadecimalDisplay = enabled
    this.refreshDisplay()
  }

  /**
   * Whether displayed numeric values use unsigned decimal notation.
   */
  get unsignedDisplay(): boolean {
    return this._unsignedDisplay
  }

  /**
   * Selects unsigned display and refreshes the current display state.
   *
   * @param enabled - Whether unsigned decimal notation should be used.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L128|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L90|Original Javascript source code}
   */
  set unsignedDisplay(enabled: boolean) {
    this._unsignedDisplay = enabled
    this.refreshDisplay()
  }

  /**
   * Formats a 16-bit value as four hexadecimal digits.
   *
   * @param decimalValue - Numeric value, or a string containing one, to format.
   *
   * @returns The value as four lowercase hexadecimal digits.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L137|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L99|Original Javascript source code}
   */
  formatHexadecimal(decimalValue: number | string): string {
    let value = Number(decimalValue)
    if (value < 0) {
      value += 65536
    }
    let res = '0000' + value.toString(16)
    return res.substring(res.length - 4, res.length)
  }

  /**
   * Formats a 16-bit value using its unsigned decimal representation.
   *
   * @param decimalValue - Numeric value, or a string containing one, to format.
   *
   * @returns The unsigned decimal representation of the value.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L151|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L108|Original Javascript source code}
   */
  formatUnsigned(decimalValue: number | string): string {
    let value = Number(decimalValue)
    if (value < 0) {
      value += 65536
    }
    return '' + value
  }

  /**
   * Converts a signed 16-bit value to its unsigned numeric equivalent.
   *
   * @param value - Signed 16-bit value to convert.
   *
   * @returns The equivalent unsigned value in the range 0 through 65535.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L164|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L116|Original Javascript source code}
   */
  toUnsigned(value: number): number {
    if (value >= 0) {
      return value
    } else {
      return value + 65536
    }
  }

  /**
   * Sends a formatted CPU and memory snapshot to all registered observers.
   *
   * @param options - Optional unformatted values and memory-window changes.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L168|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L124|Original Javascript source code}
   */
  publishDisplayUpdate(options: CpuDisplayUpdateOptions): void {
    let dataValue = options.dataValue || undefined
    let addressValue = options.addressValue || undefined
    let alu1 = options.alu1 || undefined
    let alu2 = options.alu2 || undefined
    let alu3 = options.alu3 || undefined
    const showMnemonic = options.showMnemonic ?? true
    const microStep = options.microStep || undefined
    const aluOp = options.aluOp || undefined
    this.hasDisplaySnapshot = true
    this.lastDataBusValue = dataValue
    this.lastAddressBusValue = addressValue
    this.lastAluInput1 = alu1
    this.lastAluInput2 = alu2
    this.lastAluResult = alu3
    this.lastMicroStep = microStep
    this.lastDisplayUsesMnemonic = showMnemonic
    this.lastAluOperation = aluOp
    let accumulatorValue = '' + this.accumulator.value
    let addressPart = '' + this.address
    let instructionCode = '' + (this.opcode + this.addressingMode * 256)
    let programCounterValue = '' + this.programCounter.value
    if (this.hexadecimalDisplay) {
      if (dataValue !== undefined) {
        dataValue = this.formatHexadecimal(dataValue)
      }
      if (alu1 !== undefined) {
        alu1 = this.formatHexadecimal(alu1)
      }
      if (alu2 !== undefined) {
        alu2 = this.formatHexadecimal(alu2)
      }
      if (alu3 !== undefined) {
        alu3 = this.formatHexadecimal(alu3)
      }
      accumulatorValue = this.formatHexadecimal(accumulatorValue)
      addressPart = this.formatHexadecimal(addressPart)
      instructionCode = this.formatHexadecimal(instructionCode)
      programCounterValue = this.formatHexadecimal(programCounterValue)
      if (
        addressValue !== undefined &&
        addressValue.length > 0 &&
        addressValue != ' '
      ) {
        addressValue =
          addressValue + ' [' + this.formatHexadecimal(addressValue) + ']'
      }
    } else if (this.unsignedDisplay) {
      if (dataValue !== undefined) {
        dataValue = this.formatUnsigned(dataValue)
      }
      if (alu1 !== undefined) {
        alu1 = this.formatUnsigned(alu1)
      }
      if (alu2 !== undefined) {
        alu2 = this.formatUnsigned(alu2)
      }
      if (alu3 !== undefined) {
        alu3 = this.formatUnsigned(alu3)
      }
      accumulatorValue = this.formatUnsigned(accumulatorValue)
      addressPart = this.formatUnsigned(addressPart)
      instructionCode = this.formatUnsigned(instructionCode)
      programCounterValue = this.formatUnsigned(programCounterValue)
      if (
        addressValue !== undefined &&
        addressValue.length > 0 &&
        addressValue != ' '
      ) {
        addressValue =
          addressValue + ' [' + this.formatUnsigned(addressValue) + ']'
      }
    }
    if (options.programWindowStartAddress !== undefined) {
      this.programWindowStartAddress = options.programWindowStartAddress
    }
    if (options.dataWindowStartAddress !== undefined) {
      this.dataWindowStartAddress = options.dataWindowStartAddress
    }
    if (options.stackWindowStartAddress !== undefined) {
      this.stackWindowStartAddress = options.stackWindowStartAddress
    }
    for (let i = 0; i < this.programMemory.length; i++) {
      this.programAddresses[i] =
        '' +
        (this.programWindowStartAddress + i < 0
          ? 65536 + (this.programWindowStartAddress + i)
          : this.programWindowStartAddress + i)
      if (this.hexadecimalDisplay) {
        this.programMemory[i] =
          '0000' +
          this.memory
            .getUnsignedWord(this.programWindowStartAddress + i)
            .toString(16)
        this.programMemory[i] = this.programMemory[i].substring(
          this.programMemory[i].length - 4,
          this.programMemory[i].length
        )
      } else if (this.unsignedDisplay) {
        this.programMemory[i] =
          '' + this.memory.getUnsignedWord(this.programWindowStartAddress + i)
      } else {
        this.programMemory[i] =
          '' + this.memory.getSignedWord(this.programWindowStartAddress + i)
      }
    }
    for (let i = 0; i < this.dataMemory.length; i++) {
      this.dataAddresses[i] =
        '' +
        (this.dataWindowStartAddress + i < 0
          ? 65536 + (this.dataWindowStartAddress + i)
          : this.dataWindowStartAddress + i)
      if (this.hexadecimalDisplay) {
        this.dataMemory[i] =
          '0000' +
          this.memory
            .getUnsignedWord(this.dataWindowStartAddress + i)
            .toString(16)
        this.dataMemory[i] = this.dataMemory[i].substring(
          this.dataMemory[i].length - 4,
          this.dataMemory[i].length
        )
      } else if (this.unsignedDisplay) {
        this.dataMemory[i] =
          '' + this.memory.getUnsignedWord(this.dataWindowStartAddress + i)
      } else {
        this.dataMemory[i] =
          '' + this.memory.getSignedWord(this.dataWindowStartAddress + i)
      }
    }
    for (let i = 0; i < this.stackMemory.length; i++) {
      this.stackAddresses[i] =
        '' +
        (this.stackWindowStartAddress + i < 0
          ? 65536 + (this.stackWindowStartAddress + i)
          : this.stackWindowStartAddress + i)
      if (this.hexadecimalDisplay) {
        this.stackMemory[i] =
          '0000' +
          this.memory
            .getUnsignedWord(this.stackWindowStartAddress + i)
            .toString(16)
        this.stackMemory[i] = this.stackMemory[i].substring(
          this.stackMemory[i].length - 4,
          this.stackMemory[i].length
        )
      } else if (this.unsignedDisplay) {
        this.stackMemory[i] =
          '' + this.memory.getUnsignedWord(this.stackWindowStartAddress + i)
      } else {
        this.stackMemory[i] =
          '' + this.memory.getSignedWord(this.stackWindowStartAddress + i)
      }
    }
    let mnemonic = getMnemonic(this.opcode)
    switch (this.initialAddressingMode) {
      case addressingModes.immediate:
        mnemonic += 'I'
        break
      case addressingModes.indirect:
        mnemonic += '()'
        break
      case addressingModes.offset:
        mnemonic += 'x(SP)'
        break
      case addressingModes.offsetIndirect:
        mnemonic += '@x(SP)'
        break
      case addressingModes.offsetImmediate:
        mnemonic += '$x(SP)'
        break
    }
    for (const observer of this.observers) {
      const instructionRegister = showMnemonic ? mnemonic : instructionCode
      observer.onDisplayUpdate({
        ...(dataValue !== undefined ? { dataValue } : {}),
        ...(addressValue !== undefined ? { addressValue } : {}),
        ...(alu1 !== undefined ? { alu1 } : {}),
        ...(alu2 !== undefined ? { alu2 } : {}),
        ...(alu3 !== undefined ? { alu3 } : {}),
        ac: accumulatorValue,
        sp:
          this.stackPointer.value < 0
            ? '' + (this.stackPointer.value + 65536)
            : '' + this.stackPointer.value,
        eqflag: this.eqFlag,
        ltflag: this.ltFlag,
        ovflag: this.ovFlag,
        crflag: this.crFlag,
        ...(instructionRegister !== '' ? { ir1: instructionRegister } : {}),
        ir2: addressPart,
        pc: programCounterValue,
        programAddresses: this.programAddresses,
        programMemory: this.programMemory,
        dataAddresses: this.dataAddresses,
        dataMemory: this.dataMemory,
        stackAddresses: this.stackAddresses,
        stackMemory: this.stackMemory,
        ...(microStep !== undefined ? { microStep } : {}),
        ...(this.controlBusDisplay !== ''
          ? { controlBusDisplay: this.controlBusDisplay }
          : {}),
        ...(aluOp !== undefined ? { aluOp } : {})
      })
    }
  }

  /**
   * Re-emits the most recent display state using the current formatting mode.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L305|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L313|Original Javascript source code}
   */
  refreshDisplay(): void {
    if (this.hasDisplaySnapshot) {
      this.publishDisplayUpdate({
        ...(this.lastDataBusValue !== undefined
          ? { dataValue: this.lastDataBusValue }
          : {}),
        ...(this.lastAddressBusValue !== undefined
          ? { addressValue: this.lastAddressBusValue }
          : {}),
        ...(this.lastAluInput1 !== undefined
          ? { alu1: this.lastAluInput1 }
          : {}),
        ...(this.lastAluInput2 !== undefined
          ? { alu2: this.lastAluInput2 }
          : {}),
        ...(this.lastAluResult !== undefined
          ? { alu3: this.lastAluResult }
          : {}),
        showMnemonic: this.lastDisplayUsesMnemonic,
        ...(this.lastMicroStep !== undefined
          ? { microStep: this.lastMicroStep }
          : {}),
        ...(this.lastAluOperation !== undefined
          ? { aluOp: this.lastAluOperation }
          : {})
      })
    }
  }

  /**
   * Reports a runtime error to all registered observers.
   *
   * @param text - Error message to send to observers.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L323|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L331|Original Javascript source code}
   */
  reportError(text: string): void {
    for (const observer of this.observers) {
      observer.reportError(text)
    }
  }

  /**
   * Marks the current instruction invalid when its opcode or mode is illegal.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L329|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L337|Original Javascript source code}
   */
  validateOpcode(): void {
    switch (this.opcode) {
      case machineInstructions.noop.opcode:
      case machineInstructions.reset.opcode:
      case machineInstructions.halt.opcode:
      case machineInstructions.not.opcode:
      case machineInstructions.loadc.opcode:
        if (this.addressingMode != addressingModes.none || this.address != 0) {
          this.opcode = illegalOpcode
        }
        break
      case machineInstructions.add.opcode:
      case machineInstructions.sub.opcode:
      case machineInstructions.mul.opcode:
      case machineInstructions.div.opcode:
      case machineInstructions.mod.opcode:
      case machineInstructions.cmp.opcode:
      case machineInstructions.divu.opcode:
      case machineInstructions.modu.opcode:
      case machineInstructions.mulh.opcode:
      case machineInstructions.mulhu.opcode:
      case machineInstructions.load.opcode:
      case machineInstructions.and.opcode:
      case machineInstructions.or.opcode:
      case machineInstructions.xor.opcode:
      case machineInstructions.shl.opcode:
      case machineInstructions.shr.opcode:
      case machineInstructions.shra.opcode:
        if (this.addressingMode == addressingModes.none) {
          this.opcode = illegalOpcode
        }
        break
      case machineInstructions.store.opcode:
        if (
          this.addressingMode == addressingModes.none ||
          this.addressingMode == addressingModes.immediate ||
          this.addressingMode == addressingModes.offsetImmediate
        ) {
          this.opcode = illegalOpcode
        }
        break
      case machineInstructions.jgt.opcode:
      case machineInstructions.jge.opcode:
      case machineInstructions.jlt.opcode:
      case machineInstructions.jle.opcode:
      case machineInstructions.jeq.opcode:
      case machineInstructions.jne.opcode:
      case machineInstructions.jmp.opcode:
      case machineInstructions.jov.opcode:
      case machineInstructions.joc.opcode:
      case machineInstructions.jhi.opcode:
      case machineInstructions.jhs.opcode:
      case machineInstructions.jlo.opcode:
      case machineInstructions.jls.opcode:
        if (
          this.addressingMode == addressingModes.none ||
          this.addressingMode == addressingModes.immediate
        ) {
          this.opcode = illegalOpcode
        }
        break
      default:
        if (this.extendedMode) {
          switch (this.opcode) {
            case machineInstructions.push.opcode:
            case machineInstructions.pop.opcode:
            case machineInstructions.rts.opcode:
              if (
                this.addressingMode != addressingModes.none ||
                this.address != 0
              ) {
                this.opcode = illegalOpcode
              }
              break
            case machineInstructions.rsv.opcode:
            case machineInstructions.rel.opcode:
              if (this.addressingMode != addressingModes.immediate) {
                this.opcode = illegalOpcode
              }
              break
            case machineInstructions.jsr.opcode:
              if (
                this.addressingMode == addressingModes.none ||
                this.addressingMode == addressingModes.immediate
              ) {
                this.opcode = illegalOpcode
              }
              break
            default:
              this.opcode = illegalOpcode
          }
        } else {
          this.opcode = illegalOpcode
        }
    }
  }

  /**
   * Runs instructions until halt, an invalid opcode, or the time limit.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L480|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L436|Original Javascript source code}
   */
  run(): void {
    const endTime = Date.now() + this.executionTimeLimit * 1000
    do {
      this.step()
    } while (
      this.opcode != machineInstructions.halt.opcode &&
      this.opcode != illegalOpcode &&
      endTime > Date.now()
    )
    if (
      this.opcode != machineInstructions.halt.opcode &&
      this.opcode != illegalOpcode
    ) {
      this.reportError('Programmabbruch wegen Zeitüberschreitung')
    }
    for (const observer of this.observers) {
      observer.setExecutionControlsEnabled(false)
    }
  }

  /**
   * Reads or computes an operand according to its addressing mode.
   *
   * @param address - Encoded operand address or immediate value.
   * @param addressingMode - Addressing mode that determines how to read the
   *   operand.
   *
   * @returns The signed operand value, or the computed address for
   *   address-valued modes.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L500|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L462|Original Javascript source code}
   */
  getOperandValue(address: number, addressingMode: number): number {
    this.controlBusDisplay = 'lesen'
    switch (addressingMode) {
      case addressingModes.absolute:
        return this.memory.getSignedWord(address)
      case addressingModes.immediate:
        this.controlBusDisplay = ''
        return address
      case addressingModes.indirect:
        return this.memory.getSignedWord(this.memory.getUnsignedWord(address))
      case addressingModes.offset:
        return this.memory.getSignedWord(address + this.stackPointer.value)
      case addressingModes.offsetIndirect:
        return this.memory.getSignedWord(
          this.memory.getUnsignedWord(address + this.stackPointer.value)
        )
      case addressingModes.offsetImmediate:
        return address + this.stackPointer.value
    }
    return 0
  }

  /**
   * Restores registers, flags, and display state to their initial values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L521|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L488|Original Javascript source code}
   */
  reset(): void {
    this.programCounter.value = 0
    this.accumulator.value = 0
    this.stackPointer.value = -2
    this.ltFlag = false
    this.eqFlag = false
    this.ovFlag = false
    this.crFlag = false
    this.opcode = -1
    this.addressingMode = addressingModes.none
    this.initialAddressingMode = addressingModes.none
    this.address = 0
    for (let i = 0; i < this.programMemory.length; i++) {
      this.programAddresses[i] = ''
      this.programMemory[i] = ''
    }
    for (let i = 0; i < this.dataMemory.length; i++) {
      this.dataAddresses[i] = ''
      this.dataMemory[i] = ''
    }
    for (let i = 0; i < this.stackMemory.length; i++) {
      this.stackAddresses[i] = ''
      this.stackMemory[i] = ''
    }
    this.programWindowStartAddress = 0
    this.dataWindowStartAddress = 0
    this.stackWindowStartAddress = -2
    this.controlBusDisplay = ''
    this.publishDisplayUpdate({})
    for (const observer of this.observers) {
      observer.setExecutionControlsEnabled(true)
    }
  }

  /**
   * Copies architectural state and display settings to another CPU variant.
   *
   * @param targetCpu - CPU that receives this CPU's architectural state and
   *   settings.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuDetail.java#L816|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L1884|Original Javascript source code}
   */
  copyStateTo(targetCpu: Cpu): void {
    if (this != targetCpu) {
      targetCpu.programCounter.value = this.programCounter.value
      targetCpu.accumulator.value = this.accumulator.value
      targetCpu.stackPointer.value = this.stackPointer.value
      targetCpu.ltFlag = this.ltFlag
      targetCpu.eqFlag = this.eqFlag
      targetCpu.ovFlag = this.ovFlag
      targetCpu.crFlag = this.crFlag
      targetCpu.opcode = this.opcode
      targetCpu.addressingMode = this.addressingMode
      targetCpu.initialAddressingMode = this.initialAddressingMode
      targetCpu.address = this.address
      targetCpu.programWindowStartAddress = this.programWindowStartAddress
      targetCpu.dataWindowStartAddress = this.dataWindowStartAddress
      targetCpu.stackWindowStartAddress = this.stackWindowStartAddress
      targetCpu.extendedMode = this.extendedMode
      targetCpu.controlBusDisplay = this.controlBusDisplay
      targetCpu._unsignedDisplay = this._unsignedDisplay
      targetCpu._hexadecimalDisplay = this._hexadecimalDisplay
    }
  }

  /**
   * Sets the maximum duration for continuous program execution, in seconds.
   *
   * @param newTimeLimit - Execution time limit in seconds.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L615|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L578|Original Javascript source code}
   */
  setExecutionTimeLimit(newTimeLimit: number): void {
    this.executionTimeLimit = newTimeLimit
  }

  /**
   * Registers an observer with the memory used by this CPU.
   *
   * @param observer - Memory observer to register.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L619|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L582|Original Javascript source code}
   */
  registerMemoryObserver(observer: MemoryObserver): void {
    this.memory.registerObserver(observer)
  }

  /**
   * Executes one instruction; each CPU variant defines its own step logic.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L496|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L457|Original Javascript source code}
   */
  abstract step(): void

  abstract executeMicroStep(): void
}

/**
 * CPU implementation that exposes instruction execution as micro-steps.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuDetail.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L596|Original Javascript source code}
 */
export class DetailedCpu extends Cpu {
  /**
   * First operand supplied to the ALU.
   */
  declare operand1: number

  /**
   * Second operand supplied to the ALU.
   */
  declare operand2: number

  /**
   * Intermediate result produced during instruction execution.
   */
  declare result: number

  /**
   * Current stage in the detailed CPU's micro-operation state machine.
   *
   * - 0: `complete`
   * - 1: `fetch_operator`
   * - 2: `fetch_operand`
   * - 3: `fetch_indir`
   * - 4: `decode`
   * - 5: `exec_1`
   * - 6: `exec_2`
   */
  declare microStepState: MicroStepCode

  /**
   * Program counter value captured before the current memory fetch.
   */
  declare previousProgramCounter: number

  /**
   * Encoded instruction word fetched from memory.
   */
  declare instructionWord: number

  /**
   * Creates a detailed CPU attached to the supplied memory.
   *
   * @param memory - Memory used by this CPU.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuDetail.java#L10|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L597|Original Javascript source code}
   */
  constructor(memory: Memory) {
    super(memory)
    this.operand1 = 0
    this.operand2 = 0
    this.result = 0
    this.microStepState = microSteps.fetchOpcode
    this.previousProgramCounter = 0
    this.instructionWord = 0
  }

  get microStepNg(): MicroStepNg {
    switch (this.microStepState) {
      case 0:
        return 'complete'

      case 1:
        return 'fetch_operator'

      case 2:
        return 'fetch_operand'

      case 3:
        return 'fetch_indir'

      case 4:
        return 'decode'

      case 5:
        return 'exec_1'

      case 6:
        return 'exec_2'

      default:
        throw new Error('Unknown microStepState')
    }
  }

  /**
   * Restores registers, flags, and display state to their initial values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuDetail.java#L15|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L607|Original Javascript source code}
   */
  reset(): void {
    this.microStepState = microSteps.fetchOpcode
    this.previousProgramCounter = 0
    super.reset()
  }

  /**
   * Executes micro-operations until one full instruction has completed.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuDetail.java#L22|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L613|Original Javascript source code}
   */
  step(): void {
    do {
      this.executeMicroStep()
    } while (this.microStepState != microSteps.fetchOpcode)
    this.publishDisplayUpdate({
      ...(this.programCounter.value !== -1
        ? { programWindowStartAddress: this.programCounter.value }
        : {}),
      ...(this.stackPointer.value !== -1
        ? { stackWindowStartAddress: this.stackPointer.value }
        : {})
    })
  }

  /**
   * Executes the next stage of instruction fetch, decode, or execution.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuDetail.java#L31|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L632|Original Javascript source code}
   */
  executeMicroStep(): void {
    switch (this.microStepState) {
      case microSteps.complete:
        this.microStepState = microSteps.fetchOpcode
        this.controlBusDisplay = ''
        this.publishDisplayUpdate({
          ...(this.programCounter.value !== -1
            ? { programWindowStartAddress: this.programCounter.value }
            : {}),
          ...(this.stackPointer.value !== -1
            ? { stackWindowStartAddress: this.stackPointer.value }
            : {}),
          microStep: 'complete'
        })
        if (
          this.opcode == machineInstructions.halt.opcode ||
          this.opcode == illegalOpcode
        ) {
          for (const observer of this.observers) {
            observer.setExecutionControlsEnabled(false)
          }
        }
        break
      case microSteps.fetchOpcode:
        this.controlBusDisplay = 'lesen'
        this.previousProgramCounter = this.programCounter.value
        this.instructionWord = this.memory.getUnsignedWord(
          this.previousProgramCounter
        )
        this.programCounter.increment(1)
        this.addressingMode = Math.trunc(this.instructionWord / 256)
        this.opcode = this.instructionWord % 256
        this.initialAddressingMode = this.addressingMode
        this.microStepState = microSteps.fetchOperand
        this.publishDisplayUpdate({
          dataValue: '' + this.instructionWord,
          addressValue:
            '' +
            (this.previousProgramCounter < 0
              ? 65536 + this.previousProgramCounter
              : this.previousProgramCounter),
          showMnemonic: false,
          ...(this.previousProgramCounter !== -1
            ? { programWindowStartAddress: this.previousProgramCounter }
            : {}),
          ...(this.stackPointer.value !== -1
            ? { stackWindowStartAddress: this.stackPointer.value }
            : {}),
          microStep: 'fetch_operator'
        })
        break
      case microSteps.fetchOperand:
        this.controlBusDisplay = 'lesen'
        this.previousProgramCounter = this.programCounter.value
        this.address = this.memory.getSignedWord(this.previousProgramCounter)
        this.programCounter.increment(1)
        if (
          this.addressingMode == addressingModes.offset ||
          this.addressingMode == addressingModes.offsetIndirect
        ) {
          const aluInput1Value = '' + this.address
          this.address = this.address + this.stackPointer.value
          if (this.addressingMode == addressingModes.offsetIndirect) {
            this.microStepState = microSteps.fetchIndirect
          } else {
            this.microStepState = microSteps.decode
          }
          this.addressingMode = addressingModes.absolute
          this.publishDisplayUpdate({
            dataValue: '' + this.address + '(SP)',
            addressValue:
              '' +
              (this.previousProgramCounter < 0
                ? 65536 + this.previousProgramCounter
                : this.previousProgramCounter),
            alu1: aluInput1Value,
            alu2: '' + this.stackPointer.value,
            alu3: '' + this.address,
            showMnemonic: false,
            microStep: 'fetch_operand'
          })
        } else if (this.addressingMode == addressingModes.offsetImmediate) {
          const aluInput1Value = '' + this.address
          this.address = this.address + this.stackPointer.value
          this.addressingMode = addressingModes.immediate
          this.microStepState = microSteps.decode
          this.publishDisplayUpdate({
            dataValue: '$' + this.address + '(SP)',
            addressValue:
              '' +
              (this.previousProgramCounter < 0
                ? 65536 + this.previousProgramCounter
                : this.previousProgramCounter),
            alu1: aluInput1Value,
            alu2: '' + this.stackPointer.value,
            alu3: '' + this.address,
            showMnemonic: false,
            microStep: 'fetch_operand'
          })
        } else {
          if (this.addressingMode == addressingModes.indirect) {
            this.microStepState = microSteps.fetchIndirect
            this.addressingMode = addressingModes.absolute
          } else {
            this.microStepState = microSteps.decode
          }
          this.publishDisplayUpdate({
            dataValue: '' + this.address,
            addressValue:
              '' +
              (this.previousProgramCounter < 0
                ? 65536 + this.previousProgramCounter
                : this.previousProgramCounter),
            showMnemonic: false,
            microStep: 'fetch_operand'
          })
        }
        break
      case microSteps.fetchIndirect:
        this.controlBusDisplay = 'lesen'
        this.microStepState = microSteps.decode
        const previousAddress = this.address
        this.address = this.memory.getSignedWord(this.address)
        this.publishDisplayUpdate({
          dataValue: '' + this.address,
          addressValue: '' + previousAddress,
          showMnemonic: false,
          microStep: 'fetch_indir'
        })
        break
      case microSteps.decode:
        this.controlBusDisplay = ''
        this.validateOpcode()
        this.microStepState = microSteps.executeFirst
        this.publishDisplayUpdate({
          microStep: 'decode'
        })
        break
      case microSteps.executeFirst:
        this.executeFirstStage()
        break
      case microSteps.executeSecond:
        this.executeSecondStage()
        break
    }
  }

  /**
   * Performs the first execution stage for the decoded instruction.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuDetail.java#L134|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L786|Original Javascript source code}
   */
  executeFirstStage(): void {
    const instruction = getMachineInstruction(this.opcode)
    if (
      instruction &&
      (this.extendedMode ||
        ![
          machineInstructions.push.opcode,
          machineInstructions.pop.opcode,
          machineInstructions.rsv.opcode,
          machineInstructions.rel.opcode,
          machineInstructions.rts.opcode,
          machineInstructions.jsr.opcode
        ].some((opcode) => opcode === this.opcode))
    ) {
      instruction.executeOnFirstStage(this)
      this.operand1 = this.accumulator.value
      this.operand2 = this.getOperandValue(this.address, this.addressingMode)
      if (instruction.executeOnSecondStage) {
        this.microStepState = microSteps.executeSecond
      } else {
        this.microStepState = microSteps.complete
      }
      this.publishDisplayUpdate({
        alu1: '' + this.operand1,
        alu2: instruction.aluOpSymbol ? '' + this.operand2 : undefined,
        aluOp: instruction.aluOpSymbol,
        microStep: 'exec_1'
      })
    } else {
      this.controlBusDisplay = ''
      this.microStepState = microSteps.complete
      this.publishDisplayUpdate({ showMnemonic: false, microStep: 'exec_1' })
      this.reportError('Illegaler Befehlscode')
      this.opcode = illegalOpcode
    }
  }

  /**
   * Performs any second execution stage required by the decoded instruction.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuDetail.java#L491|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L1370|Original Javascript source code}
   */
  executeSecondStage(): void {
    this.controlBusDisplay = ''
    const instruction = getMachineInstruction(this.opcode)
    instruction?.executeOnSecondStage?.(this)
    this.microStepState = microSteps.complete
    this.publishDisplayUpdate({
      alu1: '' + this.operand1,
      alu2: instruction?.aluOpSymbol ? '' + this.operand2 : undefined,
      alu3: instruction?.aluOpSymbol ? '' + this.accumulator.value : undefined,
      aluOp: instruction?.aluOpSymbol,
      microStep: 'exec_2'
    })
  }

  /**
   * Copies shared CPU state and detailed execution state to another CPU.
   *
   * @param targetCpu - CPU that receives this CPU's architectural state and
   *   settings.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuDetail.java#L816|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L1884|Original Javascript source code}
   */
  copyStateTo(targetCpu: Cpu): void {
    if (this != targetCpu) {
      while (this.microStepState != microSteps.complete) {
        this.executeMicroStep()
      }
    }
    super.copyStateTo(targetCpu)
  }
}

/**
 * CPU implementation that executes each instruction in one visible step.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuEinfach.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L1894|Original Javascript source code}
 */
export class SimpleCpu extends Cpu {
  /**
   * Creates a simple CPU attached to the supplied memory.
   *
   * @param memory - Memory used by this CPU.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuEinfach.java#L4|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L1895|Original Javascript source code}
   */
  constructor(memory: Memory) {
    super(memory)
  }

  /**
   * Executes one complete instruction and publishes the resulting state.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuEinfach.java#L9|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L1899|Original Javascript source code}
   */
  step(): void {
    this.opcode = this.memory.getUnsignedWord(this.programCounter.value)
    this.programCounter.increment(1)
    this.addressingMode = Math.trunc(this.opcode / 256)
    this.opcode = this.opcode % 256
    this.initialAddressingMode = this.addressingMode
    this.address = this.memory.getSignedWord(this.programCounter.value)
    this.validateOpcode()
    this.programCounter.increment(1)
    const instruction = getMachineInstruction(this.opcode)
    if (instruction) {
      instruction.executeOnFirstStage(this)
      instruction.executeOnSecondStage?.(this)
    } else {
      this.reportError('Illegaler Befehlscode')
      this.opcode = illegalOpcode
    }
    this.publishDisplayUpdate({
      ...(this.programCounter.value - 2 !== -1
        ? { programWindowStartAddress: this.programCounter.value - 2 }
        : {}),
      ...((this.addressingMode == addressingModes.absolute
        ? this.address
        : -1) !== -1
        ? {
            dataWindowStartAddress:
              this.addressingMode == addressingModes.absolute
                ? this.address
                : -1
          }
        : {}),
      ...(this.stackPointer.value !== -1
        ? { stackWindowStartAddress: this.stackPointer.value }
        : {})
    })
    if (
      this.opcode == machineInstructions.halt.opcode ||
      this.opcode == illegalOpcode
    ) {
      for (const observer of this.observers) {
        observer.setExecutionControlsEnabled(false)
      }
    }
  }

  /**
   * Does nothing because this CPU executes instructions as complete steps.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuEinfach.java#L510|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L2371|Original Javascript source code}
   */
  executeMicroStep(): void {
    // Nothing to do.
  }
}
