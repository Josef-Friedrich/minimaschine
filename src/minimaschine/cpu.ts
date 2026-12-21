/**
 * @module
 *
 * Implements the Minimaschine CPU execution engines and reports machine and
 * display state through observers.
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/CPUs.js
 */

import {
  assemblerbefehle,
  CpuAdrArten,
  CpuBefehle,
  type AssemblerBefehle
} from './cpu-konstanten.js'
import type { Memory, MemoryObserver } from './memory.js'
import { Register } from './register.js'

/**
 * Receives machine display updates and control-state notifications.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuBeobachter.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L38|Original Javascript source code}
 */
interface CpuObserver {
  /**
   * Receives formatted register, memory, flag, bus, and micro-step values.
   *
   * @param dataValue - Formatted value on the data bus.
   * @param addressValue - Formatted value on the address bus.
   * @param alu1 - First formatted ALU input.
   * @param alu2 - Second formatted ALU input.
   * @param alu3 - Formatted ALU result.
   * @param ac - Formatted accumulator value.
   * @param sp - Formatted stack pointer value.
   * @param eqflag - Whether the equality flag is set.
   * @param ltflag - Whether the less-than flag is set.
   * @param ovflag - Whether the overflow flag is set.
   * @param crflag - Whether the carry flag is set.
   * @param ir1 - Instruction mnemonic or encoded instruction value, if
   *   available.
   * @param ir2 - Formatted address or operand portion of the instruction.
   * @param pc - Formatted program counter value.
   * @param programAddresses - Addresses displayed in the program-memory view.
   * @param programMemory - Values displayed in the program-memory view.
   * @param dataAddresses - Addresses displayed in the data-memory view.
   * @param dataMemory - Values displayed in the data-memory view.
   * @param stackAddresses - Addresses displayed in the stack-memory view.
   * @param stackMemory - Values displayed in the stack-memory view.
   * @param microStep - Name of the current micro-step.
   * @param controlBusDisplay - Current control-bus activity label.
   * @param aluOp - Symbol for the current ALU operation.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/CpuBeobachter.java#L4|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L61|Original Javascript source code}
   */
  onDisplayUpdate(
    dataValue: string,
    addressValue: string,
    alu1: string,
    alu2: string,
    alu3: string,
    ac: string,
    sp: string,
    eqflag: boolean,
    ltflag: boolean,
    ovflag: boolean,
    crflag: boolean,
    ir1: string | undefined,
    ir2: string,
    pc: string,
    programAddresses: string[],
    programMemory: string[],
    dataAddresses: string[],
    dataMemory: string[],
    stackAddresses: string[],
    stackMemory: string[],
    microStep: string,
    controlBusDisplay: string,
    aluOp: string
  ): void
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
 * Shared registers, execution options, and display behavior for CPU variants.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L38|Original Javascript source code}
 */
export abstract class Cpu {
  /**
   * Less-than flag or negative.
   */
  declare ltFlag: boolean

  /**
   * Equality flag or zero flag.
   */
  declare eqFlag: boolean

  /**
   * Overflow flag.
   */
  declare ovFlag: boolean

  /**
   * Carry flag.
   */
  declare crFlag: boolean

  /**
   * Opcode of the current instruction.
   */
  declare opcode: number

  /**
   * Addressing mode of the current instruction operand.
   */
  declare addressingMode: number

  /**
   * Addressing mode captured when the current instruction was fetched.
   */
  declare initialAddressingMode: number

  /**
   * Current effective operand address or immediate value.
   */
  declare address: number

  /**
   * Starting address of the last program-memory display window.
   */
  declare programWindowStartAddress: number

  /**
   * Starting address of the last data-memory display window.
   */
  declare dataWindowStartAddress: number

  /**
   * Starting address of the last stack-memory display window.
   */
  declare stackWindowStartAddress: number

  /**
   * Addresses currently shown in the program-memory display window.
   */
  declare programAddresses: string[]

  /**
   * Values currently shown in the program-memory display window.
   */
  declare programMemory: string[]

  /**
   * Addresses currently shown in the data-memory display window.
   */
  declare dataAddresses: string[]

  /**
   * Values currently shown in the data-memory display window.
   */
  declare dataMemory: string[]

  /**
   * Addresses currently shown in the stack-memory display window.
   */
  declare stackAddresses: string[]

  /**
   * Values currently shown in the stack-memory display window.
   */
  declare stackMemory: string[]

  /**
   * Memory accessed by this CPU.
   */
  declare memory: Memory

  /**
   * Program counter register.
   */
  declare progamCounter: Register

  /**
   * Accumulator register.
   */
  declare accumulator: Register

  /**
   * Stack pointer register.
   */
  declare stackPointer: Register

  /**
   * Instruction mnemonic table used to format opcodes.
   */
  declare mnemonics: AssemblerBefehle

  /**
   * Observers notified of CPU display and control-state changes.
   */
  declare observers: CpuObserver[]

  /**
   * Maximum duration for continuous execution, in seconds.
   */
  declare executionTimeLimit: number

  /**
   * Whether displayed numeric values use hexadecimal notation.
   */
  declare hexadecimalDisplay: boolean

  /**
   * Whether displayed numeric values use unsigned decimal notation.
   */
  declare unsignedDisplay: boolean

  /**
   * Whether at least one display snapshot has been emitted.
   */
  declare hasDisplaySnapshot: boolean

  /**
   * Whether instructions from the extended instruction set are enabled.
   */
  declare extendedMode: boolean

  /**
   * Current control-bus activity label displayed to observers.
   */
  declare controlBusDisplay: string

  /**
   * Data-bus value from the most recent display update.
   */
  declare lastDataBusValue: string

  /**
   * Address-bus value from the most recently emitted display update.
   */
  declare lastAddressBusValue: string

  /**
   * First ALU display value from the most recent update.
   */
  declare lastAluInput1: string

  /**
   * Second ALU display value from the most recent update.
   */
  declare lastAluInput2: string

  /**
   * ALU result display value from the most recent update.
   */
  declare lastAluResult: string

  /**
   * Micro-step label from the most recent display update.
   */
  declare lastMicroStep: string

  /**
   * Whether the last display update requested mnemonic instruction output.
   */
  declare lastDisplayUsesMnemonic: boolean

  /**
   * ALU operation label from the most recent update.
   */
  declare lastAluOperation: string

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
    this.addressingMode = CpuAdrArten.keineadr
    this.initialAddressingMode = CpuAdrArten.keineadr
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
    this.progamCounter = new Register()
    this.accumulator = new Register()
    this.stackPointer = new Register()
    this.stackPointer.value = -2
    this.mnemonics = assemblerbefehle
    this.observers = []
    this.executionTimeLimit = 5
    this.hexadecimalDisplay = false
    this.unsignedDisplay = false
    this.hasDisplaySnapshot = false
    this.extendedMode = false
    this.controlBusDisplay = ''
    this.lastDataBusValue = ''
    this.lastAddressBusValue = ''
    this.lastAluInput1 = ''
    this.lastAluInput2 = ''
    this.lastAluResult = ''
    this.lastMicroStep = ''
    this.lastDisplayUsesMnemonic = false
    this.lastAluOperation = ''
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
   * Selects hexadecimal display and refreshes the current display state.
   *
   * @param enabled - Whether hexadecimal notation should be used.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L123|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L85|Original Javascript source code}
   */
  setHexadecimalDisplay(enabled: boolean): void {
    this.hexadecimalDisplay = enabled
    this.refreshDisplay()
  }

  /**
   * Selects unsigned display and refreshes the current display state.
   *
   * @param enabled - Whether unsigned decimal notation should be used.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L128|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L90|Original Javascript source code}
   */
  setUnsignedDisplay(enabled: boolean): void {
    this.unsignedDisplay = enabled
    this.refreshDisplay()
  }

  /**
   * Enables or disables the extended instruction set.
   *
   * @param extendedMode - Whether extended instructions should be enabled.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L133|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L95|Original Javascript source code}
   */
  setExtendedMode(extendedMode: boolean): void {
    this.extendedMode = extendedMode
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
   * @param dataValue - Data-bus value to display.
   * @param addressValue - Address-bus value to display.
   * @param alu1 - First ALU input to display.
   * @param alu2 - Second ALU input to display.
   * @param alu3 - ALU result to display.
   * @param showMnemonic - Whether to display the instruction mnemonic.
   * @param newProgramWindowStart - New program-memory window start address, or
   *   `-1` to keep it.
   * @param newDataWindowStart - New data-memory window start address, or `-1`
   *   to keep it.
   * @param newStackWindowStart - New stack-memory window start address, or `-1`
   *   to keep it.
   * @param microStep - Micro-step label to display.
   * @param aluOp - ALU operation symbol to display.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/Cpu.java#L168|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L124|Original Javascript source code}
   */
  publishDisplayUpdate(
    dataValue: string,
    addressValue: string,
    alu1: string,
    alu2: string,
    alu3: string,
    showMnemonic: boolean,
    newProgramWindowStart: number,
    newDataWindowStart: number,
    newStackWindowStart: number,
    microStep: string,
    aluOp: string
  ): void {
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
    let programCounterValue = '' + this.progamCounter.value
    if (this.hexadecimalDisplay) {
      dataValue = this.formatHexadecimal(dataValue)
      alu1 = this.formatHexadecimal(alu1)
      alu2 = this.formatHexadecimal(alu2)
      alu3 = this.formatHexadecimal(alu3)
      accumulatorValue = this.formatHexadecimal(accumulatorValue)
      addressPart = this.formatHexadecimal(addressPart)
      instructionCode = this.formatHexadecimal(instructionCode)
      programCounterValue = this.formatHexadecimal(programCounterValue)
      if (addressValue.length > 0 && addressValue != ' ') {
        addressValue =
          addressValue + ' [' + this.formatHexadecimal(addressValue) + ']'
      }
    } else if (this.unsignedDisplay) {
      dataValue = this.formatUnsigned(dataValue)
      alu1 = this.formatUnsigned(alu1)
      alu2 = this.formatUnsigned(alu2)
      alu3 = this.formatUnsigned(alu3)
      accumulatorValue = this.formatUnsigned(accumulatorValue)
      addressPart = this.formatUnsigned(addressPart)
      instructionCode = this.formatUnsigned(instructionCode)
      programCounterValue = this.formatUnsigned(programCounterValue)
      if (addressValue.length > 0 && addressValue != ' ') {
        addressValue =
          addressValue + ' [' + this.formatUnsigned(addressValue) + ']'
      }
    }
    if (newProgramWindowStart != -1) {
      this.programWindowStartAddress = newProgramWindowStart
    }
    if (newDataWindowStart != -1) {
      this.dataWindowStartAddress = newDataWindowStart
    }
    if (newStackWindowStart != -1) {
      this.stackWindowStartAddress = newStackWindowStart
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
    let mnemonic = this.mnemonics.MnemonicGeben(this.opcode)
    switch (this.initialAddressingMode) {
      case CpuAdrArten.immedadr:
        mnemonic += 'I'
        break
      case CpuAdrArten.indadr:
        mnemonic += '()'
        break
      case CpuAdrArten.offsetadr:
        mnemonic += 'x(SP)'
        break
      case CpuAdrArten.offsetindadr:
        mnemonic += '@x(SP)'
        break
      case CpuAdrArten.offsetimmedadr:
        mnemonic += '$x(SP)'
        break
    }
    for (const observer of this.observers) {
      /*
			b.Befehlsmeldung(this.datenWert, this.adressWert, this.alu1, this.alu2, this.alu3, this.akkuWert,
							 this.sp.WertGeben() < 0 ? "" + (this.sp.WertGeben() + 65536) : "" + this.sp.WertGeben(),
							 this.eqflag, this.ltflag, this.ovflag, this.crflag,
							 this.opMnemo ? this.op : this.befehlsCode,
							 this.adressTeil, this.pcWert, this.progadr, this.progmem, this.dataadr, this.datamem,
							 this.stackadr, this.stackmem, this.mikro, this.steuerbusAnzeige, this.aluOp);
			 */
      observer.onDisplayUpdate(
        dataValue,
        addressValue,
        alu1,
        alu2,
        alu3,
        accumulatorValue,
        this.stackPointer.value < 0
          ? '' + (this.stackPointer.value + 65536)
          : '' + this.stackPointer.value,
        this.eqFlag,
        this.ltFlag,
        this.ovFlag,
        this.crFlag,
        showMnemonic ? mnemonic : instructionCode,
        addressPart,
        programCounterValue,
        this.programAddresses,
        this.programMemory,
        this.dataAddresses,
        this.dataMemory,
        this.stackAddresses,
        this.stackMemory,
        microStep,
        this.controlBusDisplay,
        aluOp
      )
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
      this.publishDisplayUpdate(
        this.lastDataBusValue,
        this.lastAddressBusValue,
        this.lastAluInput1,
        this.lastAluInput2,
        this.lastAluResult,
        this.lastDisplayUsesMnemonic,
        -1,
        -1,
        -1,
        this.lastMicroStep,
        this.lastAluOperation
      )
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
      case CpuBefehle.noop:
      case CpuBefehle.reset:
      case CpuBefehle.halt:
      case CpuBefehle.not:
      case CpuBefehle.loadc:
        if (this.addressingMode != CpuAdrArten.keineadr || this.address != 0) {
          this.opcode = CpuBefehle.ill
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
      case CpuBefehle.and:
      case CpuBefehle.or:
      case CpuBefehle.xor:
      case CpuBefehle.shl:
      case CpuBefehle.shr:
      case CpuBefehle.shra:
        if (this.addressingMode == CpuAdrArten.keineadr) {
          this.opcode = CpuBefehle.ill
        }
        break
      case CpuBefehle.store:
        if (
          this.addressingMode == CpuAdrArten.keineadr ||
          this.addressingMode == CpuAdrArten.immedadr ||
          this.addressingMode == CpuAdrArten.offsetimmedadr
        ) {
          this.opcode = CpuBefehle.ill
        }
        break
      case CpuBefehle.jgt:
      case CpuBefehle.jge:
      case CpuBefehle.jlt:
      case CpuBefehle.jle:
      case CpuBefehle.jeq:
      case CpuBefehle.jne:
      case CpuBefehle.jmp:
      case CpuBefehle.jov:
      case CpuBefehle.joc:
      case CpuBefehle.jhi:
      case CpuBefehle.jhs:
      case CpuBefehle.jlo:
      case CpuBefehle.jls:
        if (
          this.addressingMode == CpuAdrArten.keineadr ||
          this.addressingMode == CpuAdrArten.immedadr
        ) //V3.2
        {
          this.opcode = CpuBefehle.ill
        }
        break
      default:
        if (this.extendedMode) {
          switch (this.opcode) {
            case CpuBefehle.push:
            case CpuBefehle.pop:
            case CpuBefehle.rts:
              if (
                this.addressingMode != CpuAdrArten.keineadr ||
                this.address != 0
              ) {
                this.opcode = CpuBefehle.ill
              }
              break
            case CpuBefehle.rsv:
            case CpuBefehle.rel:
              if (this.addressingMode != CpuAdrArten.immedadr) {
                this.opcode = CpuBefehle.ill
              }
              break
            case CpuBefehle.jsr:
              if (
                this.addressingMode == CpuAdrArten.keineadr ||
                this.addressingMode == CpuAdrArten.immedadr
              ) //V3.2
              {
                this.opcode = CpuBefehle.ill
              }
              break
            default:
              this.opcode = CpuBefehle.ill
          }
        } else {
          this.opcode = CpuBefehle.ill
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
      this.opcode != CpuBefehle.halt &&
      this.opcode != CpuBefehle.ill &&
      endTime > Date.now()
    )
    if (this.opcode != CpuBefehle.halt && this.opcode != CpuBefehle.ill) {
      this.reportError('Programmabbruch wegen Zeitüberschreitung')
    }
    for (const observer of this.observers) {
      observer.setExecutionControlsEnabled(false)
    }
  }

  /*
	abstract step();

	abstract executeMicroStep();
	 */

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
      case CpuAdrArten.absadr:
        return this.memory.getSignedWord(address)
      case CpuAdrArten.immedadr:
        this.controlBusDisplay = ''
        return address
      case CpuAdrArten.indadr:
        return this.memory.getSignedWord(this.memory.getUnsignedWord(address))
      case CpuAdrArten.offsetadr:
        return this.memory.getSignedWord(address + this.stackPointer.value)
      case CpuAdrArten.offsetindadr:
        return this.memory.getSignedWord(
          this.memory.getUnsignedWord(address + this.stackPointer.value)
        )
      case CpuAdrArten.offsetimmedadr:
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
    this.progamCounter.value = 0
    this.accumulator.value = 0
    this.stackPointer.value = -2
    this.ltFlag = false
    this.eqFlag = false
    this.ovFlag = false
    this.crFlag = false
    this.opcode = -1
    this.addressingMode = CpuAdrArten.keineadr
    this.initialAddressingMode = CpuAdrArten.keineadr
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
    this.publishDisplayUpdate('', '', '', '', '', true, -1, -1, -1, '', '')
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
      targetCpu.progamCounter.value = this.progamCounter.value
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
      targetCpu.unsignedDisplay = this.unsignedDisplay
      targetCpu.hexadecimalDisplay = this.hexadecimalDisplay
    }
  }

  /*
	public void Assemblieren(String text, FehlerVerwaltung fehler)
	{
		//speicher.SpeicherLoeschen();                               //V1.1
		new Parser(new Scanner(text), speicher, fehler, erweitert). Parse();      //V2.0
	}

	public void Übersetzen(String text, FehlerVerwaltung fehler)
	{
		String asm;
		if (erweitert)
		{
			asm = new MODEL.MINISPRACHE.ParserErweitert(text, fehler).Parse();     //V2.0
		}
		else
		{
			if (text.startsWith("PROGRAM"))
			{
				asm = new MODEL.MINISPRACHE.ParserEinfach(text, fehler).Parse();
			}
			else
			{
				asm = new MODEL.PSEUDOCODE.ParserEinfach(text, fehler).Parse();         //V3.2
			}
		}
		if (!fehler.FehlerAufgetreten())
		{
			speicher.SpeicherLöschen();
			new Parser(new Scanner(asm), speicher, fehler, erweitert).Parse();      //V2.0
		}
	}
     */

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
}

/**
 * Micro-operation states used by the detailed CPU implementation.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/MODEL/MikroSchritte.java#L3|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CPUs.js#L632|Original Javascript source code}
 */
export const microSteps: Record<string, number> = {
  complete: 0,
  fetchOpcode: 1,
  fetchOperand: 2,
  fetchIndirect: 3,
  decode: 4,
  executeFirst: 5,
  executeSecond: 6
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
   */
  declare microStepState: number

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

  /**
   * Resets both shared CPU state and the micro-operation state machine.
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
    this.publishDisplayUpdate(
      '',
      '',
      '',
      '',
      '',
      true,
      this.progamCounter.value,
      -1,
      this.stackPointer.value,
      '',
      ''
    )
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
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          this.progamCounter.value,
          -1,
          this.stackPointer.value,
          'complete',
          ''
        )
        if (this.opcode == CpuBefehle.halt || this.opcode == CpuBefehle.ill) {
          for (const observer of this.observers) {
            observer.setExecutionControlsEnabled(false)
          }
        }
        break
      case microSteps.fetchOpcode:
        this.controlBusDisplay = 'lesen'
        this.previousProgramCounter = this.progamCounter.value
        this.instructionWord = this.memory.getUnsignedWord(
          this.previousProgramCounter
        )
        this.progamCounter.increment(1)
        this.addressingMode = Math.trunc(this.instructionWord / 256)
        this.opcode = this.instructionWord % 256
        this.initialAddressingMode = this.addressingMode
        this.microStepState = microSteps.fetchOperand
        this.publishDisplayUpdate(
          '' + this.instructionWord,
          '' +
            (this.previousProgramCounter < 0
              ? 65536 + this.previousProgramCounter
              : this.previousProgramCounter),
          '',
          '',
          '',
          false,
          this.previousProgramCounter,
          -1,
          this.stackPointer.value,
          'fetch_operator',
          ''
        )
        break
      case microSteps.fetchOperand:
        this.controlBusDisplay = 'lesen'
        this.previousProgramCounter = this.progamCounter.value
        this.address = this.memory.getSignedWord(this.previousProgramCounter)
        this.progamCounter.increment(1)
        if (
          this.addressingMode == CpuAdrArten.offsetadr ||
          this.addressingMode == CpuAdrArten.offsetindadr
        ) {
          const aluInput1Value = '' + this.address
          this.address = this.address + this.stackPointer.value
          if (this.addressingMode == CpuAdrArten.offsetindadr) {
            this.microStepState = microSteps.fetchIndirect
          } else {
            this.microStepState = microSteps.decode
          }
          this.addressingMode = CpuAdrArten.absadr
          this.publishDisplayUpdate(
            '' + this.address + '(SP)',
            '' +
              (this.previousProgramCounter < 0
                ? 65536 + this.previousProgramCounter
                : this.previousProgramCounter),
            aluInput1Value,
            '' + this.stackPointer.value,
            '' + this.address,
            false,
            -1,
            -1,
            -1,
            'fetch_operand',
            ''
          )
        } else if (this.addressingMode == CpuAdrArten.offsetimmedadr) {
          const aluInput1Value = '' + this.address
          this.address = this.address + this.stackPointer.value
          this.addressingMode = CpuAdrArten.immedadr
          this.microStepState = microSteps.decode
          this.publishDisplayUpdate(
            '$' + this.address + '(SP)',
            '' +
              (this.previousProgramCounter < 0
                ? 65536 + this.previousProgramCounter
                : this.previousProgramCounter),
            aluInput1Value,
            '' + this.stackPointer.value,
            '' + this.address,
            false,
            -1,
            -1,
            -1,
            'fetch_operand',
            ''
          )
        } else {
          if (this.addressingMode == CpuAdrArten.indadr) {
            this.microStepState = microSteps.fetchIndirect
            this.addressingMode = CpuAdrArten.absadr
          } else {
            this.microStepState = microSteps.decode
          }
          this.publishDisplayUpdate(
            '' + this.address,
            '' +
              (this.previousProgramCounter < 0
                ? 65536 + this.previousProgramCounter
                : this.previousProgramCounter),
            '',
            '',
            '',
            false,
            -1,
            -1,
            -1,
            'fetch_operand',
            ''
          )
        }
        break
      case microSteps.fetchIndirect:
        this.controlBusDisplay = 'lesen'
        this.microStepState = microSteps.decode
        const previousAddress = this.address
        this.address = this.memory.getSignedWord(this.address)
        this.publishDisplayUpdate(
          '' + this.address,
          '' + previousAddress,
          '',
          '',
          '',
          false,
          -1,
          -1,
          -1,
          'fetch_indir',
          ''
        )
        break
      case microSteps.decode:
        this.controlBusDisplay = ''
        this.validateOpcode()
        this.microStepState = microSteps.executeFirst
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          -1,
          -1,
          -1,
          'decode',
          ''
        )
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
    let previousValue = 0
    this.controlBusDisplay = ''
    switch (this.opcode) {
      case CpuBefehle.noop:
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          -1,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.halt:
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          -1,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.reset:
        this.reset()
        this.memory.clearMemory()
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          -1,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.not:
        this.operand1 = this.accumulator.value
        this.microStepState = microSteps.executeSecond
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.operand1,
          '',
          '',
          true,
          -1,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.add:
      case CpuBefehle.sub:
      case CpuBefehle.mul:
      case CpuBefehle.div:
      case CpuBefehle.mod:
      case CpuBefehle.cmp:
      case CpuBefehle.mulh:
      case CpuBefehle.mulhu:
      case CpuBefehle.divu:
      case CpuBefehle.modu:
      case CpuBefehle.and:
      case CpuBefehle.or:
      case CpuBefehle.xor:
      case CpuBefehle.shl:
      case CpuBefehle.shr:
      case CpuBefehle.shra:
        this.operand1 = this.accumulator.value
        this.operand2 = this.getOperandValue(this.address, this.addressingMode)
        this.microStepState = microSteps.executeSecond
        let aluOp = ''
        if (this.opcode == CpuBefehle.add) {
          aluOp = '+'
        } else if (this.opcode == CpuBefehle.sub) {
          aluOp = '-'
        } else if (
          this.opcode == CpuBefehle.mul ||
          this.opcode == CpuBefehle.mulh ||
          this.opcode == CpuBefehle.mulhu
        ) {
          aluOp = '*'
        } else if (
          this.opcode == CpuBefehle.div ||
          this.opcode == CpuBefehle.divu
        ) {
          aluOp = '/'
        } else if (
          this.opcode == CpuBefehle.mod ||
          this.opcode == CpuBefehle.modu
        ) {
          aluOp = '%'
        } else if (this.opcode == CpuBefehle.cmp) {
          aluOp = '-'
        } else if (this.opcode == CpuBefehle.and) {
          aluOp = '&'
        } else if (this.opcode == CpuBefehle.or) {
          aluOp = '|'
        } else if (this.opcode == CpuBefehle.xor) {
          aluOp = '^'
        } else if (this.opcode == CpuBefehle.shl) {
          aluOp = '<<'
        } else if (this.opcode == CpuBefehle.shr) {
          aluOp = '>>'
        } else if (this.opcode == CpuBefehle.shra) {
          aluOp = '>>'
        }
        if (this.addressingMode == CpuAdrArten.absadr) {
          this.publishDisplayUpdate(
            '' + this.operand2,
            '' + (this.address < 0 ? 65536 + this.address : this.address),
            '' + this.operand1,
            '' + this.operand2,
            '',
            true,
            -1,
            this.address,
            -1,
            'exec_1',
            aluOp
          )
        } else {
          this.publishDisplayUpdate(
            '',
            '',
            '' + this.operand1,
            '' + this.operand2,
            '',
            true,
            -1,
            -1,
            -1,
            'exec_1',
            aluOp
          )
        }
        break
      case CpuBefehle.load:
        this.accumulator.value = this.getOperandValue(
          this.address,
          this.addressingMode
        )
        this.ovFlag = false
        this.crFlag = false
        this.result = this.accumulator.value
        this.ltFlag = this.result < 0
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        if (this.addressingMode == CpuAdrArten.absadr) {
          this.publishDisplayUpdate(
            '' + this.result,
            '' + (this.address < 0 ? 65536 + this.address : this.address),
            '',
            '',
            '',
            true,
            -1,
            this.address,
            -1,
            'exec_1',
            ''
          )
        } else {
          this.publishDisplayUpdate(
            '',
            '',
            '',
            '',
            '',
            true,
            -1,
            -1,
            -1,
            'exec_1',
            ''
          )
        }
        break
      case CpuBefehle.loadc:
        this.accumulator.value = this.crFlag ? 1 : 0
        this.ovFlag = false
        this.crFlag = false
        this.result = this.accumulator.value
        this.ltFlag = false
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          -1,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.store:
        this.controlBusDisplay = 'schreiben'
        this.memory.setWord(this.address, this.accumulator.value)
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '' + this.accumulator.value,
          '' + (this.address < 0 ? 65536 + this.address : this.address),
          '',
          '',
          '',
          true,
          -1,
          this.address,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jgt:
        if (!this.eqFlag && this.ltFlag == this.ovFlag) {
          this.progamCounter.value = this.address
        }
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          this.progamCounter.value,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jge:
        if (this.ltFlag == this.ovFlag) {
          this.progamCounter.value = this.address
        }
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          this.progamCounter.value,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jlt:
        if (this.ltFlag != this.ovFlag) {
          this.progamCounter.value = this.address
        }
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          this.progamCounter.value,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jle:
        if (this.ltFlag != this.ovFlag || this.eqFlag) {
          this.progamCounter.value = this.address
        }
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          this.progamCounter.value,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jeq:
        if (this.eqFlag) {
          this.progamCounter.value = this.address
        }
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          this.progamCounter.value,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jne:
        if (!this.eqFlag) {
          this.progamCounter.value = this.address
        }
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          this.progamCounter.value,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jov:
        if (this.ovFlag) {
          this.progamCounter.value = this.address
        }
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          this.progamCounter.value,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.joc:
        if (this.crFlag) {
          this.progamCounter.value = this.address
        }
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          this.progamCounter.value,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jmp:
        this.progamCounter.value = this.address
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          this.progamCounter.value,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jhi:
        if (!this.eqFlag && !this.crFlag) {
          this.progamCounter.value = this.address
        }
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          this.progamCounter.value,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jhs:
        if (!this.crFlag) {
          this.progamCounter.value = this.address
        }
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          this.progamCounter.value,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jlo:
        if (this.crFlag) {
          this.progamCounter.value = this.address
        }
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          this.progamCounter.value,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jls:
        if (this.crFlag || this.eqFlag) {
          this.progamCounter.value = this.address
        }
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '',
          '',
          '',
          true,
          this.progamCounter.value,
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      default:
        if (this.extendedMode) {
          switch (this.opcode) {
            case CpuBefehle.push:
              this.microStepState = microSteps.executeSecond
              this.result =
                this.stackPointer.value < 0
                  ? this.stackPointer.value + 65536
                  : this.stackPointer.value
              this.publishDisplayUpdate(
                '',
                '',
                '' + this.result,
                '-1',
                '' + (this.result - 1),
                true,
                -1,
                -1,
                -1,
                'exec_1',
                ''
              )
              this.stackPointer.decrement(1)
              break
            case CpuBefehle.pop:
              this.microStepState = microSteps.executeSecond
              this.accumulator.value = this.memory.getSignedWord(
                this.stackPointer.value
              )
              this.ovFlag = false
              this.crFlag = false
              this.result = this.accumulator.value
              this.ltFlag = this.result < 0
              this.eqFlag = this.result == 0
              this.result =
                this.stackPointer.value < 0
                  ? this.stackPointer.value + 65536
                  : this.stackPointer.value
              this.publishDisplayUpdate(
                '' + this.accumulator.value,
                '' + this.result,
                '',
                '',
                '',
                true,
                -1,
                -1,
                this.stackPointer.value,
                'exec_1',
                ''
              )
              break
            case CpuBefehle.rsv:
              this.microStepState = microSteps.complete
              previousValue =
                this.stackPointer.value < 0
                  ? this.stackPointer.value + 65536
                  : this.stackPointer.value
              this.stackPointer.decrement(this.address)
              this.result =
                this.stackPointer.value < 0
                  ? this.stackPointer.value + 65536
                  : this.stackPointer.value
              this.publishDisplayUpdate(
                '',
                '',
                '' + previousValue,
                '' + this.address,
                '' + this.result,
                true,
                -1,
                -1,
                this.stackPointer.value,
                'exec_1',
                ''
              )
              break
            case CpuBefehle.rel:
              this.microStepState = microSteps.complete
              previousValue =
                this.stackPointer.value < 0
                  ? this.stackPointer.value + 65536
                  : this.stackPointer.value
              this.stackPointer.increment(this.address)
              this.result =
                this.stackPointer.value < 0
                  ? this.stackPointer.value + 65536
                  : this.stackPointer.value
              this.publishDisplayUpdate(
                '',
                '',
                '' + previousValue,
                '' + this.address,
                '' + this.result,
                true,
                -1,
                -1,
                this.stackPointer.value,
                'exec_1',
                ''
              )
              break
            case CpuBefehle.rts:
              this.controlBusDisplay = 'lesen'
              this.microStepState = microSteps.executeSecond
              this.result = this.memory.getSignedWord(this.stackPointer.value)
              this.progamCounter.value = this.result
              this.publishDisplayUpdate(
                '' + (this.result < 0 ? this.result + 65536 : this.result),
                '' +
                  (this.stackPointer.value < 0
                    ? this.stackPointer.value + 65536
                    : this.stackPointer.value),
                '',
                '',
                '',
                true,
                this.progamCounter.value,
                -1,
                -1,
                'exec_1',
                ''
              )
              break
            case CpuBefehle.jsr:
              this.microStepState = microSteps.executeSecond
              this.result =
                this.stackPointer.value < 0
                  ? this.stackPointer.value + 65536
                  : this.stackPointer.value
              this.publishDisplayUpdate(
                '',
                '',
                '' + this.result,
                '-1',
                '' + (this.result - 1),
                true,
                -1,
                -1,
                -1,
                'exec_1',
                ''
              )
              this.stackPointer.decrement(1)
              break
            default:
              this.microStepState = microSteps.complete
              this.publishDisplayUpdate(
                '',
                '',
                '',
                '',
                '',
                false,
                -1,
                -1,
                -1,
                'exec_1',
                ''
              )
              this.reportError('Illegaler Befehlscode')
              this.opcode = CpuBefehle.ill
          }
        } else {
          this.microStepState = microSteps.complete
          this.publishDisplayUpdate(
            '',
            '',
            '',
            '',
            '',
            false,
            -1,
            -1,
            -1,
            'exec_1',
            ''
          )
          this.reportError('Illegaler Befehlscode')
          this.opcode = CpuBefehle.ill
        }
        break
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
    switch (this.opcode) {
      case CpuBefehle.not:
        this.result = ~this.operand1
        this.ovFlag = false
        this.crFlag = false
        this.accumulator.value = this.result
        this.result = this.accumulator.value
        this.ltFlag = this.result < 0
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.operand1,
          '',
          '' + this.result,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '~'
        )
        break
      case CpuBefehle.add:
        this.result = this.operand1 + this.operand2
        this.ovFlag = this.result > 32767 || this.result < -32768
        this.crFlag =
          this.toUnsigned(this.operand1) + this.toUnsigned(this.operand2) >
          65535
        this.accumulator.value = this.result
        this.result = this.accumulator.value
        this.ltFlag = this.result < 0
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.operand1,
          '' + this.operand2,
          '' + this.result,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '+'
        )
        break
      case CpuBefehle.sub:
        this.result = this.operand1 - this.operand2
        this.ovFlag = this.result > 32767 || this.result < -32768
        this.crFlag =
          this.toUnsigned(this.operand1) - this.toUnsigned(this.operand2) < 0
        this.accumulator.value = this.result
        this.result = this.accumulator.value
        this.ltFlag = this.result < 0
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.operand1,
          '' + this.operand2,
          '' + this.result,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '-'
        )
        break
      case CpuBefehle.mul:
        this.result = this.operand1 * this.operand2
        this.ovFlag = this.result > 32767 || this.result < -32768
        this.crFlag =
          this.toUnsigned(this.operand1) * this.toUnsigned(this.operand2) >
          65535
        this.accumulator.value = this.result
        this.result = this.accumulator.value
        this.ltFlag = this.result < 0
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.operand1,
          '' + this.operand2,
          '' + this.result,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '*'
        )
        break
      case CpuBefehle.div:
        if (this.operand2 == 0) {
          this.reportError('Division durch 0')
          this.result = this.operand1
          this.ovFlag = true
          this.crFlag = true
        } else {
          this.result = Math.trunc(this.operand1 / this.operand2)
          this.ovFlag = false
          this.crFlag = false
        }
        this.accumulator.value = this.result
        this.result = this.accumulator.value
        this.ltFlag = this.result < 0
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.operand1,
          '' + this.operand2,
          '' + this.result,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '/'
        )
        break
      case CpuBefehle.mod:
        if (this.operand2 == 0) {
          this.reportError('Division durch 0')
          this.result = this.operand1
          this.ovFlag = true
          this.crFlag = true
        } else {
          this.result = this.operand1 % this.operand2
          this.ovFlag = false
          this.crFlag = false
        }
        this.accumulator.value = this.result
        this.result = this.accumulator.value
        this.ltFlag = this.result < 0
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.operand1,
          '' + this.operand2,
          '' + this.result,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '%'
        )
        break
      case CpuBefehle.cmp:
        this.result = this.operand1 - this.operand2
        this.ovFlag = this.result > 32767 || this.result < -32768
        this.crFlag =
          this.toUnsigned(this.operand1) - this.toUnsigned(this.operand2) < 0
        this.ltFlag = (this.result & 0x8000) != 0
        this.eqFlag = this.operand1 == this.operand2
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.operand1,
          '' + this.operand2,
          '',
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '-'
        )
        break
      case CpuBefehle.mulh:
        this.result = Math.trunc((this.operand1 * this.operand2) / 65536)
        this.ovFlag = false
        this.crFlag = false
        this.accumulator.value = this.result
        this.result = this.accumulator.value
        this.ltFlag = this.result < 0
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.operand1,
          '' + this.operand2,
          '' + this.result,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '*'
        )
        break
      case CpuBefehle.mulhu:
        this.result = Math.trunc(
          (this.toUnsigned(this.operand1) * this.toUnsigned(this.operand2)) /
            65536
        )
        this.ovFlag = false
        this.crFlag = false
        this.accumulator.value = this.result
        this.ltFlag = false
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.toUnsigned(this.operand1),
          '' + this.toUnsigned(this.operand2),
          '' + this.result,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '*'
        )
        this.result = this.accumulator.value
        break
      case CpuBefehle.divu:
        if (this.operand2 == 0) {
          this.reportError('Division durch 0')
          this.result = this.operand1
          this.ovFlag = true
          this.crFlag = true
        } else {
          this.result = Math.trunc(
            this.toUnsigned(this.operand1) / this.toUnsigned(this.operand2)
          )
          this.ovFlag = false
          this.crFlag = false
        }
        this.accumulator.value = this.result
        this.ltFlag = false
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.toUnsigned(this.operand1),
          '' + this.toUnsigned(this.operand2),
          '' + this.result,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '/'
        )
        this.result = this.accumulator.value
        break
      case CpuBefehle.modu:
        if (this.operand2 == 0) {
          this.reportError('Division durch 0')
          this.result = this.operand1
          this.ovFlag = true
          this.crFlag = true
        } else {
          this.result =
            this.toUnsigned(this.operand1) % this.toUnsigned(this.operand2)
          this.ovFlag = false
          this.crFlag = false
        }
        this.accumulator.value = this.result
        this.ltFlag = this.result < 0
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.toUnsigned(this.operand1),
          '' + this.toUnsigned(this.operand2),
          '' + this.result,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '%'
        )
        this.result = this.accumulator.value
        break
      case CpuBefehle.and:
        this.result = this.operand1 & this.operand2
        this.ovFlag = false
        this.crFlag = false
        this.accumulator.value = this.result
        this.result = this.accumulator.value
        this.ltFlag = this.result < 0
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.operand1,
          '' + this.operand2,
          '' + this.result,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '&'
        )
        break
      case CpuBefehle.or:
        this.result = this.operand1 | this.operand2
        this.ovFlag = false
        this.crFlag = false
        this.accumulator.value = this.result
        this.result = this.accumulator.value
        this.ltFlag = this.result < 0
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.operand1,
          '' + this.operand2,
          '' + this.result,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '|'
        )
        break
      case CpuBefehle.xor:
        this.result = this.operand1 ^ this.operand2
        this.ovFlag = false
        this.crFlag = false
        this.accumulator.value = this.result
        this.result = this.accumulator.value
        this.ltFlag = this.result < 0
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.operand1,
          '' + this.operand2,
          '' + this.result,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '^'
        )
        break
      case CpuBefehle.shl:
        this.result = this.operand1 << this.operand2
        this.ovFlag = false
        this.crFlag =
          ((this.toUnsigned(this.operand1) << this.operand2) & 0x10000) != 0
        this.accumulator.value = this.result
        this.result = this.accumulator.value
        this.ltFlag = this.result < 0
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.operand1,
          '' + this.operand2,
          '' + this.result,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '<<'
        )
        break
      case CpuBefehle.shr:
        this.result = (this.operand1 & 0x000ffff) >> this.operand2
        this.ovFlag = false
        this.crFlag = false
        this.accumulator.value = this.result
        this.result = this.accumulator.value
        this.ltFlag = this.result < 0
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.operand1,
          '' + this.operand2,
          '' + this.result,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '>>'
        )
        break
      case CpuBefehle.shra:
        this.result = this.operand1 >> this.operand2
        this.ovFlag = false
        this.crFlag = false
        this.accumulator.value = this.result
        this.result = this.accumulator.value
        this.ltFlag = this.result < 0
        this.eqFlag = this.result == 0
        this.microStepState = microSteps.complete
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.operand1,
          '' + this.operand2,
          '' + this.result,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '>>'
        )
        break
      case CpuBefehle.push:
        this.microStepState = microSteps.complete
        this.controlBusDisplay = 'schreiben'
        this.result = this.stackPointer.value
        this.publishDisplayUpdate(
          '' + this.accumulator.value,
          '' + (this.result < 0 ? 65536 + this.result : this.result),
          '',
          '',
          '',
          true,
          -1,
          -1,
          this.result,
          'exec_2',
          ''
        )
        this.memory.setWord(this.result, this.accumulator.value)
        break
      case CpuBefehle.pop:
      case CpuBefehle.rts:
        this.microStepState = microSteps.complete
        this.result =
          this.stackPointer.value < 0
            ? this.stackPointer.value + 65536
            : this.stackPointer.value
        this.publishDisplayUpdate(
          '',
          '',
          '' + this.result,
          '1',
          '' + (this.result + 1),
          true,
          -1,
          -1,
          -1,
          'exec_2',
          ''
        )
        this.stackPointer.increment(1)
        break
      case CpuBefehle.jsr:
        this.microStepState = microSteps.complete
        this.controlBusDisplay = 'schreiben'
        this.memory.setWord(this.stackPointer.value, this.progamCounter.value)
        this.result =
          this.progamCounter.value < 0
            ? this.progamCounter.value + 65536
            : this.progamCounter.value
        this.progamCounter.value = this.address
        this.publishDisplayUpdate(
          '' + this.result,
          '' +
            (this.stackPointer.value < 0
              ? this.stackPointer.value + 65536
              : this.stackPointer.value),
          '',
          '',
          '',
          true,
          this.progamCounter.value,
          -1,
          -1,
          'exec_2',
          ''
        )
        break
    }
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
    let operand1, operand2, res
    let finished = false
    this.opcode = this.memory.getUnsignedWord(this.progamCounter.value)
    this.progamCounter.increment(1)
    this.addressingMode = Math.trunc(this.opcode / 256)
    this.opcode = this.opcode % 256
    this.initialAddressingMode = this.addressingMode
    this.address = this.memory.getSignedWord(this.progamCounter.value)
    this.validateOpcode()
    this.progamCounter.increment(1)
    switch (this.opcode) {
      case CpuBefehle.noop:
        break
      case CpuBefehle.halt:
        break
      case CpuBefehle.reset:
        this.reset()
        this.memory.clearMemory()
        break
      case CpuBefehle.not:
        operand1 = this.accumulator.value
        res = ~operand1
        this.ovFlag = false
        this.crFlag = false
        this.accumulator.value = res
        res = this.accumulator.value
        this.ltFlag = res < 0
        this.eqFlag = res == 0
      case CpuBefehle.add:
        operand1 = this.accumulator.value
        operand2 = this.getOperandValue(this.address, this.addressingMode)
        res = operand1 + operand2
        this.ovFlag = res > 32767 || res < -32768
        this.crFlag =
          this.toUnsigned(operand1) + this.toUnsigned(operand2) > 65535
        this.accumulator.value = res
        res = this.accumulator.value
        this.ltFlag = res < 0
        this.eqFlag = res == 0
        break
      case CpuBefehle.sub:
        operand1 = this.accumulator.value
        operand2 = this.getOperandValue(this.address, this.addressingMode)
        res = operand1 - operand2
        this.ovFlag = res > 32767 || res < -32768
        this.crFlag = this.toUnsigned(operand1) - this.toUnsigned(operand2) < 0
        this.accumulator.value = res
        res = this.accumulator.value
        this.ltFlag = res < 0
        this.eqFlag = res == 0
        break
      case CpuBefehle.mul:
        operand1 = this.accumulator.value
        operand2 = this.getOperandValue(this.address, this.addressingMode)
        res = operand1 * operand2
        this.ovFlag = res > 32767 || res < -32768
        this.crFlag =
          this.toUnsigned(operand1) * this.toUnsigned(operand2) > 65535
        this.accumulator.value = res
        res = this.accumulator.value
        this.ltFlag = res < 0
        this.eqFlag = res == 0
        break
      case CpuBefehle.div:
        operand1 = this.accumulator.value
        operand2 = this.getOperandValue(this.address, this.addressingMode)
        if (operand2 == 0) {
          this.reportError('Division durch 0')
          res = operand1
          this.ovFlag = true
          this.crFlag = true
        } else {
          res = Math.trunc(operand1 / operand2)
          this.ovFlag = false
          this.crFlag = false
        }
        this.accumulator.value = res
        res = this.accumulator.value
        this.ltFlag = res < 0
        this.eqFlag = res == 0
        break
      case CpuBefehle.mod:
        operand1 = this.accumulator.value
        operand2 = this.getOperandValue(this.address, this.addressingMode)
        if (operand2 == 0) {
          this.reportError('Division durch 0')
          res = 0
          this.ovFlag = true
          this.crFlag = true
        } else {
          res = operand1 % operand2
          this.ovFlag = false
          this.crFlag = false
        }
        this.accumulator.value = res
        res = this.accumulator.value
        this.ltFlag = res < 0
        this.eqFlag = res == 0
        break
      case CpuBefehle.cmp:
        operand1 = this.accumulator.value
        operand2 = this.getOperandValue(this.address, this.addressingMode)
        res = operand1 - operand2
        this.ovFlag = res > 32767 || res < -32768
        this.crFlag = this.toUnsigned(operand1) - this.toUnsigned(operand2) < 0
        this.ltFlag = (res & 0x8000) != 0
        this.eqFlag = operand1 == operand2
        break
      case CpuBefehle.divu:
        operand1 = this.toUnsigned(this.accumulator.value)
        operand2 = this.toUnsigned(
          this.getOperandValue(this.address, this.addressingMode)
        )
        if (operand2 == 0) {
          this.reportError('Division durch 0')
          res = operand1
          this.ovFlag = true
          this.crFlag = true
        } else {
          res = Math.trunc(operand1 / operand2)
          this.ovFlag = false
          this.crFlag = false
        }
        this.accumulator.value = res
        res = this.accumulator.value
        this.ltFlag = false
        this.eqFlag = res == 0
        break
      case CpuBefehle.modu:
        operand1 = this.toUnsigned(this.accumulator.value)
        operand2 = this.toUnsigned(
          this.getOperandValue(this.address, this.addressingMode)
        )
        if (operand2 == 0) {
          this.reportError('Division durch 0')
          res = 0
          this.ovFlag = true
          this.crFlag = true
        } else {
          res = operand1 % operand2
          this.ovFlag = false
          this.crFlag = false
        }
        this.accumulator.value = res
        res = this.accumulator.value
        this.ltFlag = false
        this.eqFlag = res == 0
        break
      case CpuBefehle.mulh:
        operand1 = this.accumulator.value
        operand2 = this.getOperandValue(this.address, this.addressingMode)
        res = Math.trunc((operand1 * operand2) / 65536)
        this.ovFlag = false
        this.crFlag = false
        this.accumulator.value = res
        res = this.accumulator.value
        this.ltFlag = res < 0
        this.eqFlag = res == 0
        break
      case CpuBefehle.mulhu:
        operand1 = this.toUnsigned(this.accumulator.value)
        operand2 = this.toUnsigned(
          this.getOperandValue(this.address, this.addressingMode)
        )
        res = Math.trunc((operand1 * operand2) / 65536)
        this.ovFlag = false
        this.crFlag = false
        this.accumulator.value = res
        res = this.accumulator.value
        this.ltFlag = false
        this.eqFlag = res == 0
        break
      case CpuBefehle.and:
        operand1 = this.accumulator.value
        operand2 = this.getOperandValue(this.address, this.addressingMode)
        res = operand1 & operand2
        this.ovFlag = false
        this.crFlag = false
        this.accumulator.value = res
        res = this.accumulator.value
        this.ltFlag = res < 0
        this.eqFlag = res == 0
        break
      case CpuBefehle.or:
        operand1 = this.accumulator.value
        operand2 = this.getOperandValue(this.address, this.addressingMode)
        res = operand1 | operand2
        this.ovFlag = false
        this.crFlag = false
        this.accumulator.value = res
        res = this.accumulator.value
        this.ltFlag = res < 0
        this.eqFlag = res == 0
        break
      case CpuBefehle.xor:
        operand1 = this.accumulator.value
        operand2 = this.getOperandValue(this.address, this.addressingMode)
        res = operand1 ^ operand2
        this.ovFlag = false
        this.crFlag = false
        this.accumulator.value = res
        res = this.accumulator.value
        this.ltFlag = res < 0
        this.eqFlag = res == 0
        break
      case CpuBefehle.shl:
        operand1 = this.accumulator.value
        operand2 = this.getOperandValue(this.address, this.addressingMode)
        res = operand1 << operand2
        this.ovFlag = false
        this.crFlag = ((this.toUnsigned(operand1) << operand2) & 0x10000) != 0
        this.accumulator.value = res
        res = this.accumulator.value
        this.ltFlag = res < 0
        this.eqFlag = res == 0
        break
      case CpuBefehle.shr:
        operand1 = this.accumulator.value
        operand2 = this.getOperandValue(this.address, this.addressingMode)
        res = (operand1 & 0x000ffff) >> operand2
        this.ovFlag = false
        this.crFlag = false
        this.accumulator.value = res
        res = this.accumulator.value
        this.ltFlag = res < 0
        this.eqFlag = res == 0
        break
      case CpuBefehle.shra:
        operand1 = this.accumulator.value
        operand2 = this.getOperandValue(this.address, this.addressingMode)
        res = operand1 >> operand2
        this.ovFlag = false
        this.crFlag = false
        this.accumulator.value = res
        res = this.accumulator.value
        this.ltFlag = res < 0
        this.eqFlag = res == 0
        break
      case CpuBefehle.load:
        this.accumulator.value = this.getOperandValue(
          this.address,
          this.addressingMode
        )
        this.ovFlag = false
        this.crFlag = false
        res = this.accumulator.value
        this.ltFlag = res < 0
        this.eqFlag = res == 0
        break
      case CpuBefehle.loadc:
        this.accumulator.value = this.crFlag ? 1 : 0
        this.ovFlag = false
        this.crFlag = false
        res = this.accumulator.value
        this.ltFlag = false
        this.eqFlag = res == 0
        break
      case CpuBefehle.store:
        if (this.addressingMode == CpuAdrArten.indadr) {
          this.address = this.memory.getUnsignedWord(this.address)
        } else if (this.addressingMode == CpuAdrArten.offsetadr) {
          this.address = this.address + this.stackPointer.value
        } else if (this.addressingMode == CpuAdrArten.offsetindadr) {
          this.address = this.memory.getUnsignedWord(
            this.address + this.stackPointer.value
          )
        }
        this.memory.setWord(this.address, this.accumulator.value)
        break
      case CpuBefehle.jgt:
        if (!this.eqFlag && this.ltFlag == this.ovFlag) {
          if (this.addressingMode == CpuAdrArten.indadr) //V3.2
          {
            this.address = this.memory.getUnsignedWord(this.address)
          }
          this.progamCounter.value = this.address
        }
        break
      case CpuBefehle.jge:
        if (this.ltFlag == this.ovFlag) {
          if (this.addressingMode == CpuAdrArten.indadr) //V3.2
          {
            this.address = this.memory.getUnsignedWord(this.address)
          }
          this.progamCounter.value = this.address
        }
        break
      case CpuBefehle.jlt:
        if (this.ltFlag != this.ovFlag) {
          if (this.addressingMode == CpuAdrArten.indadr) //V3.2
          {
            this.address = this.memory.getUnsignedWord(this.address)
          }
          this.progamCounter.value = this.address
        }
        break
      case CpuBefehle.jle:
        if (this.ltFlag != this.ovFlag || this.eqFlag) {
          if (this.addressingMode == CpuAdrArten.indadr) //V3.2
          {
            this.address = this.memory.getUnsignedWord(this.address)
          }
          this.progamCounter.value = this.address
        }
        break
      case CpuBefehle.jeq:
        if (this.eqFlag) {
          if (this.addressingMode == CpuAdrArten.indadr) //V3.2
          {
            this.address = this.memory.getUnsignedWord(this.address)
          }
          this.progamCounter.value = this.address
        }
        break
      case CpuBefehle.jne:
        if (!this.eqFlag) {
          if (this.addressingMode == CpuAdrArten.indadr) //V3.2
          {
            this.address = this.memory.getUnsignedWord(this.address)
          }
          this.progamCounter.value = this.address
        }
        break
      case CpuBefehle.jov:
        if (this.ovFlag) {
          if (this.addressingMode == CpuAdrArten.indadr) //V3.2
          {
            this.address = this.memory.getUnsignedWord(this.address)
          }
          this.progamCounter.value = this.address
        }
        break
      case CpuBefehle.joc:
        if (this.crFlag) {
          if (this.addressingMode == CpuAdrArten.indadr) //V3.2
          {
            this.address = this.memory.getUnsignedWord(this.address)
          }
          this.progamCounter.value = this.address
        }
        break
      case CpuBefehle.jmp:
        if (this.addressingMode == CpuAdrArten.indadr) //V3.2
        {
          this.address = this.memory.getUnsignedWord(this.address)
        }
        this.progamCounter.value = this.address
        break
      case CpuBefehle.jhi:
        if (!this.eqFlag && !this.crFlag) {
          if (this.addressingMode == CpuAdrArten.indadr) //V3.2
          {
            this.address = this.memory.getUnsignedWord(this.address)
          }
          this.progamCounter.value = this.address
        }
        break
      case CpuBefehle.jhs:
        if (!this.crFlag) {
          if (this.addressingMode == CpuAdrArten.indadr) //V3.2
          {
            this.address = this.memory.getUnsignedWord(this.address)
          }
          this.progamCounter.value = this.address
        }
        break
      case CpuBefehle.jlo:
        if (this.crFlag) {
          if (this.addressingMode == CpuAdrArten.indadr) //V3.2
          {
            this.address = this.memory.getUnsignedWord(this.address)
          }
          this.progamCounter.value = this.address
        }
        break
      case CpuBefehle.jls:
        if (this.crFlag || this.eqFlag) {
          if (this.addressingMode == CpuAdrArten.indadr) //V3.2
          {
            this.address = this.memory.getUnsignedWord(this.address)
          }
          this.progamCounter.value = this.address
        }
        break
      default:
        if (this.extendedMode) {
          switch (this.opcode) {
            case CpuBefehle.push:
              this.stackPointer.decrement(1)
              this.memory.setWord(
                this.stackPointer.value,
                this.accumulator.value
              )
              break
            case CpuBefehle.pop:
              this.accumulator.value = this.memory.getSignedWord(
                this.stackPointer.value
              )
              this.stackPointer.increment(1)
              this.ovFlag = false
              this.crFlag = false
              res = this.accumulator.value
              this.ltFlag = res < 0
              this.eqFlag = res == 0
              break
            case CpuBefehle.rsv:
              this.stackPointer.decrement(this.address)
              break
            case CpuBefehle.rel:
              this.stackPointer.increment(this.address)
              break
            case CpuBefehle.rts:
              this.progamCounter.value = this.memory.getSignedWord(
                this.stackPointer.value
              )
              this.stackPointer.increment(1)
              break
            case CpuBefehle.jsr:
              if (this.addressingMode == CpuAdrArten.indadr) //V3.2
              {
                this.address = this.memory.getUnsignedWord(this.address)
              }
              this.stackPointer.decrement(1)
              this.memory.setWord(
                this.stackPointer.value,
                this.progamCounter.value
              )
              this.progamCounter.value = this.address
              break
            default:
              this.reportError('Illegaler Befehlscode')
              this.opcode = CpuBefehle.ill
              break
          }
        } else {
          this.reportError('Illegaler Befehlscode')
          this.opcode = CpuBefehle.ill
        }
        break
    }
    this.publishDisplayUpdate(
      '',
      '',
      '',
      '',
      '',
      true,
      this.progamCounter.value - 2,
      this.addressingMode == CpuAdrArten.absadr ? this.address : -1,
      this.stackPointer.value,
      '',
      ''
    )
    if (this.opcode == CpuBefehle.halt || this.opcode == CpuBefehle.ill) {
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
