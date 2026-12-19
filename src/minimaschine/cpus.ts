/**
 * @module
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

/**
 * Receives machine display updates and control-state notifications.
 */
interface CpuBeobachter {
  /**
   * Receives formatted register, memory, flag, bus, and micro-step values.
   *
   * @param datenWert - Formatted value on the data bus.
   * @param adressWert - Formatted value on the address bus.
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
   * @param progadr - Addresses displayed in the program-memory view.
   * @param progmem - Values displayed in the program-memory view.
   * @param dataadr - Addresses displayed in the data-memory view.
   * @param datamem - Values displayed in the data-memory view.
   * @param stackadr - Addresses displayed in the stack-memory view.
   * @param stackmem - Values displayed in the stack-memory view.
   * @param mikro - Name of the current micro-step.
   * @param steuerbusanzeige - Current control-bus activity label.
   * @param aluOp - Symbol for the current ALU operation.
   */
  Befehlsmeldung(
    datenWert: string,
    adressWert: string,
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
    progadr: string[],
    progmem: string[],
    dataadr: string[],
    datamem: string[],
    stackadr: string[],
    stackmem: string[],
    mikro: string,
    steuerbusanzeige: string,
    aluOp: string
  ): void
  /**
   * Enables or disables the controls associated with CPU execution.
   *
   * @param value - Whether execution controls should be enabled.
   */
  KnöpfeAktivieren(value: boolean): void
  /**
   * Receives a runtime error produced by the CPU.
   *
   * @param text - Error message to display.
   */
  Fehlermeldung(text: string): void
}

/**
 * Stores a signed 16-bit CPU register value.
 */
class Register {
  /**
   * Current signed 16-bit value of the register.
   */
  declare wert: number
  /**
   * Initializes the register to zero.
   */
  constructor() {
    this.wert = 0
  }

  /**
   * Returns the current signed register value.
   *
   * @returns The current signed 16-bit register value.
   */
  WertGeben(): number {
    return this.wert
  }

  /**
   * Sets the register, wrapping the value into the signed 16-bit range.
   *
   * @param neuerWert - Value to store before signed 16-bit wrapping.
   */
  WertSetzen(neuerWert: number): void {
    while (neuerWert >= 32768) {
      neuerWert -= 65536
    }
    while (neuerWert < -32768) {
      neuerWert += 65536
    }
    this.wert = neuerWert
  }

  /**
   * Increments the register with 16-bit wraparound.
   *
   * @param inc - Amount to add to the register.
   */
  Inkrementieren(inc: number): void {
    this.wert += inc
    if (this.wert > 32767) {
      this.wert -= 65536
    }
  }

  /**
   * Decrements the register with 16-bit wraparound.
   *
   * @param dec - Amount to subtract from the register.
   */
  Dekrementieren(dec: number): void {
    this.wert -= dec
    if (this.wert < -32268) {
      this.wert += 65536
    }
  }
}

/**
 * Shared registers, execution options, and display behavior for CPU variants.
 */
export abstract class Cpu {
  /**
   * Accumulator register.
   */
  declare a: Register
  /**
   * Address-bus value from the most recently emitted display update.
   */
  declare adressWert_letzter: string
  /**
   * Current effective operand address or immediate value.
   */
  declare adresse: number
  /**
   * Addressing mode of the current instruction operand.
   */
  declare adressmodus: number
  /**
   * Addressing mode captured when the current instruction was fetched.
   */
  declare adressmodusStart: number
  /**
   * First ALU display value from the most recent update.
   */
  declare alu1_letzter: string
  /**
   * Second ALU display value from the most recent update.
   */
  declare alu2_letzter: string
  /**
   * ALU result display value from the most recent update.
   */
  declare alu3_letzter: string
  /**
   * ALU operation label from the most recent update.
   */
  declare aluOp_Letzter: string
  /**
   * Opcode of the current instruction.
   */
  declare befehlscode: number
  /**
   * Observers notified of CPU display and control-state changes.
   */
  declare beobachter: CpuBeobachter[]
  /**
   * Carry flag.
   */
  declare crflag: boolean
  /**
   * Starting address of the last data-memory display window.
   */
  declare dataAdrAlt: number
  /**
   * Addresses currently shown in the data-memory display window.
   */
  declare dataadr: string[]
  /**
   * Values currently shown in the data-memory display window.
   */
  declare datamem: string[]
  /**
   * Data-bus value from the most recent display update.
   */
  declare datenWert_letzter: string
  /**
   * Equality flag.
   */
  declare eqflag: boolean
  /**
   * Whether instructions from the extended instruction set are enabled.
   */
  declare erweitert: boolean
  /**
   * Whether displayed numeric values use hexadecimal notation.
   */
  declare hexaAnzeige: boolean
  /**
   * Whether at least one display snapshot has been emitted.
   */
  declare letzterDa: boolean
  /**
   * Less-than flag.
   */
  declare ltflag: boolean
  /**
   * Micro-step label from the most recent display update.
   */
  declare mikro_letzter: string
  /**
   * Instruction mnemonic table used to format opcodes.
   */
  declare mnemos: AssemblerBefehle
  /**
   * Whether the last display update requested mnemonic instruction output.
   */
  declare opMnemo_letzter: boolean
  /**
   * Overflow flag.
   */
  declare ovflag: boolean
  /**
   * Program counter register.
   */
  declare pc: Register
  /**
   * Starting address of the last program-memory display window.
   */
  declare progAdrAlt: number
  /**
   * Addresses currently shown in the program-memory display window.
   */
  declare progadr: string[]
  /**
   * Values currently shown in the program-memory display window.
   */
  declare progmem: string[]
  /**
   * Maximum duration for continuous execution, in seconds.
   */
  declare schranke: number
  /**
   * Stack pointer register.
   */
  declare sp: Register
  /**
   * Memory accessed by this CPU.
   */
  declare speicher: Memory
  /**
   * Starting address of the last stack-memory display window.
   */
  declare stackAdrAlt: number
  /**
   * Addresses currently shown in the stack-memory display window.
   */
  declare stackadr: string[]
  /**
   * Values currently shown in the stack-memory display window.
   */
  declare stackmem: string[]
  /**
   * Current control-bus activity label displayed to observers.
   */
  declare steuerbusAnzeige: string
  /**
   * Whether displayed numeric values use unsigned decimal notation.
   */
  declare unsignedAnzeige: boolean

  /**
   * Creates a CPU attached to memory and initializes its architectural state.
   *
   * @param s - Memory used by this CPU.
   */
  constructor(s: Memory) {
    this.ltflag = false
    this.eqflag = false
    this.ovflag = false
    this.crflag = false
    this.befehlscode = -1
    this.adressmodus = CpuAdrArten.keineadr
    this.adressmodusStart = CpuAdrArten.keineadr
    this.adresse = 0
    this.progAdrAlt = 0
    this.dataAdrAlt = 0
    this.stackAdrAlt = -2
    this.progadr = ['', '', '', '']
    this.progmem = ['', '', '', '']
    this.dataadr = ['', '']
    this.datamem = ['', '']
    this.stackadr = ['', '', '']
    this.stackmem = ['', '', '']
    this.speicher = s
    this.pc = new Register()
    this.a = new Register()
    this.sp = new Register()
    this.sp.WertSetzen(-2)
    this.mnemos = assemblerbefehle
    this.beobachter = []
    this.schranke = 5
    this.hexaAnzeige = false
    this.unsignedAnzeige = false
    this.letzterDa = false
    this.erweitert = false
    this.steuerbusAnzeige = ''
    this.datenWert_letzter = ''
    this.adressWert_letzter = ''
    this.alu1_letzter = ''
    this.alu2_letzter = ''
    this.alu3_letzter = ''
    this.mikro_letzter = ''
    this.opMnemo_letzter = false
    this.aluOp_Letzter = ''
    this.ZurückSetzen()
  }

  /**
   * Registers a display observer for future machine updates.
   *
   * @param beobachter - Observer to notify of display and control-state
   *   changes.
   */
  Registrieren(beobachter: CpuBeobachter): void {
    this.beobachter.push(beobachter)
  }

  /**
   * Selects hexadecimal display and refreshes the current display state.
   *
   * @param hexa - Whether hexadecimal notation should be used.
   */
  HexaSetzen(hexa: boolean): void {
    this.hexaAnzeige = hexa
    this.AnzeigeWiederholen()
  }

  /**
   * Selects unsigned display and refreshes the current display state.
   *
   * @param unsigend - Whether unsigned decimal notation should be used.
   */
  UnsigendSetzen(unsigend: boolean): void {
    this.unsignedAnzeige = unsigend
    this.AnzeigeWiederholen()
  }

  /**
   * Enables or disables the extended instruction set.
   *
   * @param erweitert - Whether extended instructions should be enabled.
   */
  ErweitertSetzen(erweitert: boolean): void {
    this.erweitert = erweitert
  }

  /**
   * Formats a 16-bit value as four hexadecimal digits.
   *
   * @param dez - Numeric value, or a string containing one, to format.
   *
   * @returns The value as four lowercase hexadecimal digits.
   */
  HexaString(dez: number | string): string {
    let wert = Number(dez)
    if (wert < 0) {
      wert += 65536
    }
    let res = '0000' + wert.toString(16)
    return res.substring(res.length - 4, res.length)
  }

  /**
   * Formats a 16-bit value using its unsigned decimal representation.
   *
   * @param dez - Numeric value, or a string containing one, to format.
   *
   * @returns The unsigned decimal representation of the value.
   */
  UnsigendString(dez: number | string): string {
    let wert = Number(dez)
    if (wert < 0) {
      wert += 65536
    }
    return '' + wert
  }

  /**
   * Converts a signed 16-bit value to its unsigned numeric equivalent.
   *
   * @param zahl - Signed 16-bit value to convert.
   *
   * @returns The equivalent unsigned value in the range 0 through 65535.
   */
  NachVorzeichenlosKonvertieren(zahl: number): number {
    if (zahl >= 0) {
      return zahl
    } else {
      return zahl + 65536
    }
  }

  /**
   * Sends a formatted CPU and memory snapshot to all registered observers.
   *
   * @param datenWert - Data-bus value to display.
   * @param adressWert - Address-bus value to display.
   * @param alu1 - First ALU input to display.
   * @param alu2 - Second ALU input to display.
   * @param alu3 - ALU result to display.
   * @param opMnemo - Whether to display the instruction mnemonic.
   * @param progAdrNeu - New program-memory window start address, or `-1` to
   *   keep it.
   * @param dataAdrNeu - New data-memory window start address, or `-1` to keep
   *   it.
   * @param stackAdrNeu - New stack-memory window start address, or `-1` to keep
   *   it.
   * @param mikro - Micro-step label to display.
   * @param aluOp - ALU operation symbol to display.
   */
  Melden(
    datenWert: string,
    adressWert: string,
    alu1: string,
    alu2: string,
    alu3: string,
    opMnemo: boolean,
    progAdrNeu: number,
    dataAdrNeu: number,
    stackAdrNeu: number,
    mikro: string,
    aluOp: string
  ): void {
    this.letzterDa = true
    this.datenWert_letzter = datenWert
    this.adressWert_letzter = adressWert
    this.alu1_letzter = alu1
    this.alu2_letzter = alu2
    this.alu3_letzter = alu3
    this.mikro_letzter = mikro
    this.opMnemo_letzter = opMnemo
    this.aluOp_Letzter = aluOp
    let akkuWert = '' + this.a.WertGeben()
    let adressTeil = '' + this.adresse
    let befehlsCode = '' + (this.befehlscode + this.adressmodus * 256)
    let pcWert = '' + this.pc.WertGeben()
    if (this.hexaAnzeige) {
      datenWert = this.HexaString(datenWert)
      alu1 = this.HexaString(alu1)
      alu2 = this.HexaString(alu2)
      alu3 = this.HexaString(alu3)
      akkuWert = this.HexaString(akkuWert)
      adressTeil = this.HexaString(adressTeil)
      befehlsCode = this.HexaString(befehlsCode)
      pcWert = this.HexaString(pcWert)
      if (adressWert.length > 0 && adressWert != ' ') {
        adressWert = adressWert + ' [' + this.HexaString(adressWert) + ']'
      }
    } else if (this.unsignedAnzeige) {
      datenWert = this.UnsigendString(datenWert)
      alu1 = this.UnsigendString(alu1)
      alu2 = this.UnsigendString(alu2)
      alu3 = this.UnsigendString(alu3)
      akkuWert = this.UnsigendString(akkuWert)
      adressTeil = this.UnsigendString(adressTeil)
      befehlsCode = this.UnsigendString(befehlsCode)
      pcWert = this.UnsigendString(pcWert)
      if (adressWert.length > 0 && adressWert != ' ') {
        adressWert = adressWert + ' [' + this.UnsigendString(adressWert) + ']'
      }
    }
    if (progAdrNeu != -1) {
      this.progAdrAlt = progAdrNeu
    }
    if (dataAdrNeu != -1) {
      this.dataAdrAlt = dataAdrNeu
    }
    if (stackAdrNeu != -1) {
      this.stackAdrAlt = stackAdrNeu
    }
    for (let i = 0; i < this.progmem.length; i++) {
      this.progadr[i] =
        '' +
        (this.progAdrAlt + i < 0
          ? 65536 + (this.progAdrAlt + i)
          : this.progAdrAlt + i)
      if (this.hexaAnzeige) {
        this.progmem[i] =
          '0000' +
          this.speicher.getUnsignedWord(this.progAdrAlt + i).toString(16)
        this.progmem[i] = this.progmem[i].substring(
          this.progmem[i].length - 4,
          this.progmem[i].length
        )
      } else if (this.unsignedAnzeige) {
        this.progmem[i] =
          '' + this.speicher.getUnsignedWord(this.progAdrAlt + i)
      } else {
        this.progmem[i] = '' + this.speicher.getSignedWord(this.progAdrAlt + i)
      }
    }
    for (let i = 0; i < this.datamem.length; i++) {
      this.dataadr[i] =
        '' +
        (this.dataAdrAlt + i < 0
          ? 65536 + (this.dataAdrAlt + i)
          : this.dataAdrAlt + i)
      if (this.hexaAnzeige) {
        this.datamem[i] =
          '0000' +
          this.speicher.getUnsignedWord(this.dataAdrAlt + i).toString(16)
        this.datamem[i] = this.datamem[i].substring(
          this.datamem[i].length - 4,
          this.datamem[i].length
        )
      } else if (this.unsignedAnzeige) {
        this.datamem[i] =
          '' + this.speicher.getUnsignedWord(this.dataAdrAlt + i)
      } else {
        this.datamem[i] = '' + this.speicher.getSignedWord(this.dataAdrAlt + i)
      }
    }
    for (let i = 0; i < this.stackmem.length; i++) {
      this.stackadr[i] =
        '' +
        (this.stackAdrAlt + i < 0
          ? 65536 + (this.stackAdrAlt + i)
          : this.stackAdrAlt + i)
      if (this.hexaAnzeige) {
        this.stackmem[i] =
          '0000' +
          this.speicher.getUnsignedWord(this.stackAdrAlt + i).toString(16)
        this.stackmem[i] = this.stackmem[i].substring(
          this.stackmem[i].length - 4,
          this.stackmem[i].length
        )
      } else if (this.unsignedAnzeige) {
        this.stackmem[i] =
          '' + this.speicher.getUnsignedWord(this.stackAdrAlt + i)
      } else {
        this.stackmem[i] =
          '' + this.speicher.getSignedWord(this.stackAdrAlt + i)
      }
    }
    let op = this.mnemos.MnemonicGeben(this.befehlscode)
    switch (this.adressmodusStart) {
      case CpuAdrArten.immedadr:
        op += 'I'
        break
      case CpuAdrArten.indadr:
        op += '()'
        break
      case CpuAdrArten.offsetadr:
        op += 'x(SP)'
        break
      case CpuAdrArten.offsetindadr:
        op += '@x(SP)'
        break
      case CpuAdrArten.offsetimmedadr:
        op += '$x(SP)'
        break
    }
    for (const b of this.beobachter) {
      /*
			b.Befehlsmeldung(this.datenWert, this.adressWert, this.alu1, this.alu2, this.alu3, this.akkuWert,
							 this.sp.WertGeben() < 0 ? "" + (this.sp.WertGeben() + 65536) : "" + this.sp.WertGeben(),
							 this.eqflag, this.ltflag, this.ovflag, this.crflag,
							 this.opMnemo ? this.op : this.befehlsCode,
							 this.adressTeil, this.pcWert, this.progadr, this.progmem, this.dataadr, this.datamem,
							 this.stackadr, this.stackmem, this.mikro, this.steuerbusAnzeige, this.aluOp);
			 */
      b.Befehlsmeldung(
        datenWert,
        adressWert,
        alu1,
        alu2,
        alu3,
        akkuWert,
        this.sp.WertGeben() < 0
          ? '' + (this.sp.WertGeben() + 65536)
          : '' + this.sp.WertGeben(),
        this.eqflag,
        this.ltflag,
        this.ovflag,
        this.crflag,
        opMnemo ? op : befehlsCode,
        adressTeil,
        pcWert,
        this.progadr,
        this.progmem,
        this.dataadr,
        this.datamem,
        this.stackadr,
        this.stackmem,
        mikro,
        this.steuerbusAnzeige,
        aluOp
      )
    }
  }

  /**
   * Re-emits the most recent display state using the current formatting mode.
   */
  AnzeigeWiederholen(): void {
    if (this.letzterDa) {
      this.Melden(
        this.datenWert_letzter,
        this.adressWert_letzter,
        this.alu1_letzter,
        this.alu2_letzter,
        this.alu3_letzter,
        this.opMnemo_letzter,
        -1,
        -1,
        -1,
        this.mikro_letzter,
        this.aluOp_Letzter
      )
    }
  }

  /**
   * Reports a runtime error to all registered observers.
   *
   * @param text - Error message to send to observers.
   */
  Fehlermeldung(text: string): void {
    for (const b of this.beobachter) {
      b.Fehlermeldung(text)
    }
  }

  /**
   * Marks the current instruction invalid when its opcode or mode is illegal.
   */
  OpcodeTesten(): void {
    switch (this.befehlscode) {
      case CpuBefehle.noop:
      case CpuBefehle.reset:
      case CpuBefehle.halt:
      case CpuBefehle.not:
      case CpuBefehle.loadc:
        if (this.adressmodus != CpuAdrArten.keineadr || this.adresse != 0) {
          this.befehlscode = CpuBefehle.ill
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
        if (this.adressmodus == CpuAdrArten.keineadr) {
          this.befehlscode = CpuBefehle.ill
        }
        break
      case CpuBefehle.store:
        if (
          this.adressmodus == CpuAdrArten.keineadr ||
          this.adressmodus == CpuAdrArten.immedadr ||
          this.adressmodus == CpuAdrArten.offsetimmedadr
        ) {
          this.befehlscode = CpuBefehle.ill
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
          this.adressmodus == CpuAdrArten.keineadr ||
          this.adressmodus == CpuAdrArten.immedadr
        ) //V3.2
        {
          this.befehlscode = CpuBefehle.ill
        }
        break
      default:
        if (this.erweitert) {
          switch (this.befehlscode) {
            case CpuBefehle.push:
            case CpuBefehle.pop:
            case CpuBefehle.rts:
              if (
                this.adressmodus != CpuAdrArten.keineadr ||
                this.adresse != 0
              ) {
                this.befehlscode = CpuBefehle.ill
              }
              break
            case CpuBefehle.rsv:
            case CpuBefehle.rel:
              if (this.adressmodus != CpuAdrArten.immedadr) {
                this.befehlscode = CpuBefehle.ill
              }
              break
            case CpuBefehle.jsr:
              if (
                this.adressmodus == CpuAdrArten.keineadr ||
                this.adressmodus == CpuAdrArten.immedadr
              ) //V3.2
              {
                this.befehlscode = CpuBefehle.ill
              }
              break
            default:
              this.befehlscode = CpuBefehle.ill
          }
        } else {
          this.befehlscode = CpuBefehle.ill
        }
    }
  }

  /**
   * Runs instructions until halt, an invalid opcode, or the time limit.
   */
  Ausführen(): void {
    const endZeit = Date.now() + this.schranke * 1000
    do {
      this.Schritt()
    } while (
      this.befehlscode != CpuBefehle.halt &&
      this.befehlscode != CpuBefehle.ill &&
      endZeit > Date.now()
    )
    if (
      this.befehlscode != CpuBefehle.halt &&
      this.befehlscode != CpuBefehle.ill
    ) {
      this.Fehlermeldung('Programmabbruch wegen Zeitüberschreitung')
    }
    for (const b of this.beobachter) {
      b.KnöpfeAktivieren(false)
    }
  }

  /*
	abstract Schritt();

	abstract MikroSchritt();
	 */

  /**
   * Reads or computes an operand according to its addressing mode.
   *
   * @param adresse - Encoded operand address or immediate value.
   * @param adressmodus - Addressing mode that determines how to read the
   *   operand.
   *
   * @returns The signed operand value, or the computed address for
   *   address-valued modes.
   */
  OperandenwertGeben(adresse: number, adressmodus: number): number {
    this.steuerbusAnzeige = 'lesen'
    switch (adressmodus) {
      case CpuAdrArten.absadr:
        return this.speicher.getSignedWord(adresse)
      case CpuAdrArten.immedadr:
        this.steuerbusAnzeige = ''
        return adresse
      case CpuAdrArten.indadr:
        return this.speicher.getSignedWord(
          this.speicher.getUnsignedWord(adresse)
        )
      case CpuAdrArten.offsetadr:
        return this.speicher.getSignedWord(adresse + this.sp.WertGeben())
      case CpuAdrArten.offsetindadr:
        return this.speicher.getSignedWord(
          this.speicher.getUnsignedWord(adresse + this.sp.WertGeben())
        )
      case CpuAdrArten.offsetimmedadr:
        return adresse + this.sp.WertGeben()
    }
    return 0
  }

  /**
   * Restores registers, flags, and display state to their initial values.
   */
  ZurückSetzen(): void {
    this.pc.WertSetzen(0)
    this.a.WertSetzen(0)
    this.sp.WertSetzen(-2)
    this.ltflag = false
    this.eqflag = false
    this.ovflag = false
    this.crflag = false
    this.befehlscode = -1
    this.adressmodus = CpuAdrArten.keineadr
    this.adressmodusStart = CpuAdrArten.keineadr
    this.adresse = 0
    for (let i = 0; i < this.progmem.length; i++) {
      this.progadr[i] = ''
      this.progmem[i] = ''
    }
    for (let i = 0; i < this.datamem.length; i++) {
      this.dataadr[i] = ''
      this.datamem[i] = ''
    }
    for (let i = 0; i < this.stackmem.length; i++) {
      this.stackadr[i] = ''
      this.stackmem[i] = ''
    }
    this.progAdrAlt = 0
    this.dataAdrAlt = 0
    this.stackAdrAlt = -2
    this.steuerbusAnzeige = ''
    this.Melden('', '', '', '', '', true, -1, -1, -1, '', '')
    for (const b of this.beobachter) {
      b.KnöpfeAktivieren(true)
    }
  }

  /**
   * Copies architectural state and display settings to another CPU variant.
   *
   * @param ziel - CPU that receives this CPU's architectural state and
   *   settings.
   */
  Übertragen(ziel: Cpu): void {
    if (this != ziel) {
      ziel.pc.WertSetzen(this.pc.WertGeben())
      ziel.a.WertSetzen(this.a.WertGeben())
      ziel.sp.WertSetzen(this.sp.WertGeben())
      ziel.ltflag = this.ltflag
      ziel.eqflag = this.eqflag
      ziel.ovflag = this.ovflag
      ziel.crflag = this.crflag
      ziel.befehlscode = this.befehlscode
      ziel.adressmodus = this.adressmodus
      ziel.adressmodusStart = this.adressmodusStart
      ziel.adresse = this.adresse
      ziel.progAdrAlt = this.progAdrAlt
      ziel.dataAdrAlt = this.dataAdrAlt
      ziel.stackAdrAlt = this.stackAdrAlt
      ziel.erweitert = this.erweitert
      ziel.steuerbusAnzeige = this.steuerbusAnzeige
      ziel.unsignedAnzeige = this.unsignedAnzeige
      ziel.hexaAnzeige = this.hexaAnzeige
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
   * @param schrankeNeu - Execution time limit in seconds.
   */
  AbbruchSchrankeSetzen(schrankeNeu: number): void {
    this.schranke = schrankeNeu
  }

  /**
   * Registers an observer with the memory used by this CPU.
   *
   * @param beobachter - Memory observer to register.
   */
  SpeicherbeobachterSetzen(beobachter: MemoryObserver): void {
    this.speicher.registerObserver(beobachter)
  }

  /**
   * Executes one instruction; each CPU variant defines its own step logic.
   */
  abstract Schritt(): void
}

/**
 * Micro-operation states used by the detailed CPU implementation.
 */
export const MikroSchritte: Record<string, number> = {}
MikroSchritte.komplett = 0
MikroSchritte.fetch_opcode = 1
MikroSchritte.fetch_adressteil = 2
MikroSchritte.fetch_indirekt = 3
MikroSchritte.decode = 4
MikroSchritte.execute_1 = 5
MikroSchritte.execute_2 = 6

/**
 * CPU implementation that exposes instruction execution as micro-steps.
 */
export class CpuDetail extends Cpu {
  /**
   * Current stage in the detailed CPU's micro-operation state machine.
   */
  declare mikroStatus: number
  /**
   * Encoded instruction word fetched from memory.
   */
  declare op: number
  /**
   * First operand supplied to the ALU.
   */
  declare op1: number
  /**
   * Second operand supplied to the ALU.
   */
  declare op2: number
  /**
   * Program counter value captured before the current memory fetch.
   */
  declare pcAlt: number
  /**
   * Intermediate result produced during instruction execution.
   */
  declare res: number

  /**
   * Creates a detailed CPU attached to the supplied memory.
   *
   * @param s - Memory used by this CPU.
   */
  constructor(s: Memory) {
    super(s)
    this.op1 = 0
    this.op2 = 0
    this.res = 0
    this.mikroStatus = MikroSchritte.fetch_opcode
    this.pcAlt = 0
    this.op = 0
  }

  /**
   * Resets both shared CPU state and the micro-operation state machine.
   */
  ZurückSetzen(): void {
    this.mikroStatus = MikroSchritte.fetch_opcode
    this.pcAlt = 0
    super.ZurückSetzen()
  }

  /**
   * Executes micro-operations until one full instruction has completed.
   */
  Schritt(): void {
    do {
      this.MikroSchritt()
    } while (this.mikroStatus != MikroSchritte.fetch_opcode)
    this.Melden(
      '',
      '',
      '',
      '',
      '',
      true,
      this.pc.WertGeben(),
      -1,
      this.sp.WertGeben(),
      '',
      ''
    )
  }

  /**
   * Executes the next stage of instruction fetch, decode, or execution.
   */
  MikroSchritt(): void {
    switch (this.mikroStatus) {
      case MikroSchritte.komplett:
        this.mikroStatus = MikroSchritte.fetch_opcode
        this.steuerbusAnzeige = ''
        this.Melden(
          '',
          '',
          '',
          '',
          '',
          true,
          this.pc.WertGeben(),
          -1,
          this.sp.WertGeben(),
          'complete',
          ''
        )
        if (
          this.befehlscode == CpuBefehle.halt ||
          this.befehlscode == CpuBefehle.ill
        ) {
          for (const b of this.beobachter) {
            b.KnöpfeAktivieren(false)
          }
        }
        break
      case MikroSchritte.fetch_opcode:
        this.steuerbusAnzeige = 'lesen'
        this.pcAlt = this.pc.WertGeben()
        this.op = this.speicher.getUnsignedWord(this.pcAlt)
        this.pc.Inkrementieren(1)
        this.adressmodus = Math.trunc(this.op / 256)
        this.befehlscode = this.op % 256
        this.adressmodusStart = this.adressmodus
        this.mikroStatus = MikroSchritte.fetch_adressteil
        this.Melden(
          '' + this.op,
          '' + (this.pcAlt < 0 ? 65536 + this.pcAlt : this.pcAlt),
          '',
          '',
          '',
          false,
          this.pcAlt,
          -1,
          this.sp.WertGeben(),
          'fetch_operator',
          ''
        )
        break
      case MikroSchritte.fetch_adressteil:
        this.steuerbusAnzeige = 'lesen'
        this.pcAlt = this.pc.WertGeben()
        this.adresse = this.speicher.getSignedWord(this.pcAlt)
        this.pc.Inkrementieren(1)
        if (
          this.adressmodus == CpuAdrArten.offsetadr ||
          this.adressmodus == CpuAdrArten.offsetindadr
        ) {
          const alu1Wert = '' + this.adresse
          this.adresse = this.adresse + this.sp.WertGeben()
          if (this.adressmodus == CpuAdrArten.offsetindadr) {
            this.mikroStatus = MikroSchritte.fetch_indirekt
          } else {
            this.mikroStatus = MikroSchritte.decode
          }
          this.adressmodus = CpuAdrArten.absadr
          this.Melden(
            '' + this.adresse + '(SP)',
            '' + (this.pcAlt < 0 ? 65536 + this.pcAlt : this.pcAlt),
            alu1Wert,
            '' + this.sp.WertGeben(),
            '' + this.adresse,
            false,
            -1,
            -1,
            -1,
            'fetch_operand',
            ''
          )
        } else if (this.adressmodus == CpuAdrArten.offsetimmedadr) {
          const alu1Wert = '' + this.adresse
          this.adresse = this.adresse + this.sp.WertGeben()
          this.adressmodus = CpuAdrArten.immedadr
          this.mikroStatus = MikroSchritte.decode
          this.Melden(
            '$' + this.adresse + '(SP)',
            '' + (this.pcAlt < 0 ? 65536 + this.pcAlt : this.pcAlt),
            alu1Wert,
            '' + this.sp.WertGeben(),
            '' + this.adresse,
            false,
            -1,
            -1,
            -1,
            'fetch_operand',
            ''
          )
        } else {
          if (this.adressmodus == CpuAdrArten.indadr) {
            this.mikroStatus = MikroSchritte.fetch_indirekt
            this.adressmodus = CpuAdrArten.absadr
          } else {
            this.mikroStatus = MikroSchritte.decode
          }
          this.Melden(
            '' + this.adresse,
            '' + (this.pcAlt < 0 ? 65536 + this.pcAlt : this.pcAlt),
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
      case MikroSchritte.fetch_indirekt:
        this.steuerbusAnzeige = 'lesen'
        this.mikroStatus = MikroSchritte.decode
        const adralt = this.adresse
        this.adresse = this.speicher.getSignedWord(this.adresse)
        this.Melden(
          '' + this.adresse,
          '' + adralt,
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
      case MikroSchritte.decode:
        this.steuerbusAnzeige = ''
        this.OpcodeTesten()
        this.mikroStatus = MikroSchritte.execute_1
        this.Melden('', '', '', '', '', true, -1, -1, -1, 'decode', '')
        break
      case MikroSchritte.execute_1:
        this.Excecute1()
        break
      case MikroSchritte.execute_2:
        this.Excecute2()
        break
    }
  }

  /**
   * Performs the first execution stage for the decoded instruction.
   */
  Excecute1(): void {
    let alt = 0
    this.steuerbusAnzeige = ''
    switch (this.befehlscode) {
      case CpuBefehle.noop:
        this.mikroStatus = MikroSchritte.komplett
        this.Melden('', '', '', '', '', true, -1, -1, -1, 'exec_1', '')
        break
      case CpuBefehle.halt:
        this.mikroStatus = MikroSchritte.komplett
        this.Melden('', '', '', '', '', true, -1, -1, -1, 'exec_1', '')
        break
      case CpuBefehle.reset:
        this.ZurückSetzen()
        this.speicher.clearMemory()
        this.mikroStatus = MikroSchritte.komplett
        this.Melden('', '', '', '', '', true, -1, -1, -1, 'exec_1', '')
        break
      case CpuBefehle.not:
        this.op1 = this.a.WertGeben()
        this.mikroStatus = MikroSchritte.execute_2
        this.Melden(
          '',
          '',
          '' + this.op1,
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
        this.op1 = this.a.WertGeben()
        this.op2 = this.OperandenwertGeben(this.adresse, this.adressmodus)
        this.mikroStatus = MikroSchritte.execute_2
        let aluOp = ''
        if (this.befehlscode == CpuBefehle.add) {
          aluOp = '+'
        } else if (this.befehlscode == CpuBefehle.sub) {
          aluOp = '-'
        } else if (
          this.befehlscode == CpuBefehle.mul ||
          this.befehlscode == CpuBefehle.mulh ||
          this.befehlscode == CpuBefehle.mulhu
        ) {
          aluOp = '*'
        } else if (
          this.befehlscode == CpuBefehle.div ||
          this.befehlscode == CpuBefehle.divu
        ) {
          aluOp = '/'
        } else if (
          this.befehlscode == CpuBefehle.mod ||
          this.befehlscode == CpuBefehle.modu
        ) {
          aluOp = '%'
        } else if (this.befehlscode == CpuBefehle.cmp) {
          aluOp = '-'
        } else if (this.befehlscode == CpuBefehle.and) {
          aluOp = '&'
        } else if (this.befehlscode == CpuBefehle.or) {
          aluOp = '|'
        } else if (this.befehlscode == CpuBefehle.xor) {
          aluOp = '^'
        } else if (this.befehlscode == CpuBefehle.shl) {
          aluOp = '<<'
        } else if (this.befehlscode == CpuBefehle.shr) {
          aluOp = '>>'
        } else if (this.befehlscode == CpuBefehle.shra) {
          aluOp = '>>'
        }
        if (this.adressmodus == CpuAdrArten.absadr) {
          this.Melden(
            '' + this.op2,
            '' + (this.adresse < 0 ? 65536 + this.adresse : this.adresse),
            '' + this.op1,
            '' + this.op2,
            '',
            true,
            -1,
            this.adresse,
            -1,
            'exec_1',
            aluOp
          )
        } else {
          this.Melden(
            '',
            '',
            '' + this.op1,
            '' + this.op2,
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
        this.a.WertSetzen(
          this.OperandenwertGeben(this.adresse, this.adressmodus)
        )
        this.ovflag = false
        this.crflag = false
        this.res = this.a.WertGeben()
        this.ltflag = this.res < 0
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        if (this.adressmodus == CpuAdrArten.absadr) {
          this.Melden(
            '' + this.res,
            '' + (this.adresse < 0 ? 65536 + this.adresse : this.adresse),
            '',
            '',
            '',
            true,
            -1,
            this.adresse,
            -1,
            'exec_1',
            ''
          )
        } else {
          this.Melden('', '', '', '', '', true, -1, -1, -1, 'exec_1', '')
        }
        break
      case CpuBefehle.loadc:
        this.a.WertSetzen(this.crflag ? 1 : 0)
        this.ovflag = false
        this.crflag = false
        this.res = this.a.WertGeben()
        this.ltflag = false
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden('', '', '', '', '', true, -1, -1, -1, 'exec_1', '')
        break
      case CpuBefehle.store:
        this.steuerbusAnzeige = 'schreiben'
        this.speicher.setWord(this.adresse, this.a.WertGeben())
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '' + this.a.WertGeben(),
          '' + (this.adresse < 0 ? 65536 + this.adresse : this.adresse),
          '',
          '',
          '',
          true,
          -1,
          this.adresse,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jgt:
        if (!this.eqflag && this.ltflag == this.ovflag) {
          this.pc.WertSetzen(this.adresse)
        }
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '',
          '',
          '',
          true,
          this.pc.WertGeben(),
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jge:
        if (this.ltflag == this.ovflag) {
          this.pc.WertSetzen(this.adresse)
        }
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '',
          '',
          '',
          true,
          this.pc.WertGeben(),
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jlt:
        if (this.ltflag != this.ovflag) {
          this.pc.WertSetzen(this.adresse)
        }
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '',
          '',
          '',
          true,
          this.pc.WertGeben(),
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jle:
        if (this.ltflag != this.ovflag || this.eqflag) {
          this.pc.WertSetzen(this.adresse)
        }
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '',
          '',
          '',
          true,
          this.pc.WertGeben(),
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jeq:
        if (this.eqflag) {
          this.pc.WertSetzen(this.adresse)
        }
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '',
          '',
          '',
          true,
          this.pc.WertGeben(),
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jne:
        if (!this.eqflag) {
          this.pc.WertSetzen(this.adresse)
        }
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '',
          '',
          '',
          true,
          this.pc.WertGeben(),
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jov:
        if (this.ovflag) {
          this.pc.WertSetzen(this.adresse)
        }
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '',
          '',
          '',
          true,
          this.pc.WertGeben(),
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.joc:
        if (this.crflag) {
          this.pc.WertSetzen(this.adresse)
        }
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '',
          '',
          '',
          true,
          this.pc.WertGeben(),
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jmp:
        this.pc.WertSetzen(this.adresse)
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '',
          '',
          '',
          true,
          this.pc.WertGeben(),
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jhi:
        if (!this.eqflag && !this.crflag) {
          this.pc.WertSetzen(this.adresse)
        }
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '',
          '',
          '',
          true,
          this.pc.WertGeben(),
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jhs:
        if (!this.crflag) {
          this.pc.WertSetzen(this.adresse)
        }
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '',
          '',
          '',
          true,
          this.pc.WertGeben(),
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jlo:
        if (this.crflag) {
          this.pc.WertSetzen(this.adresse)
        }
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '',
          '',
          '',
          true,
          this.pc.WertGeben(),
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      case CpuBefehle.jls:
        if (this.crflag || this.eqflag) {
          this.pc.WertSetzen(this.adresse)
        }
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '',
          '',
          '',
          true,
          this.pc.WertGeben(),
          -1,
          -1,
          'exec_1',
          ''
        )
        break
      default:
        if (this.erweitert) {
          switch (this.befehlscode) {
            case CpuBefehle.push:
              this.mikroStatus = MikroSchritte.execute_2
              this.res =
                this.sp.WertGeben() < 0
                  ? this.sp.WertGeben() + 65536
                  : this.sp.WertGeben()
              this.Melden(
                '',
                '',
                '' + this.res,
                '-1',
                '' + (this.res - 1),
                true,
                -1,
                -1,
                -1,
                'exec_1',
                ''
              )
              this.sp.Dekrementieren(1)
              break
            case CpuBefehle.pop:
              this.mikroStatus = MikroSchritte.execute_2
              this.a.WertSetzen(
                this.speicher.getSignedWord(this.sp.WertGeben())
              )
              this.ovflag = false
              this.crflag = false
              this.res = this.a.WertGeben()
              this.ltflag = this.res < 0
              this.eqflag = this.res == 0
              this.res =
                this.sp.WertGeben() < 0
                  ? this.sp.WertGeben() + 65536
                  : this.sp.WertGeben()
              this.Melden(
                '' + this.a.WertGeben(),
                '' + this.res,
                '',
                '',
                '',
                true,
                -1,
                -1,
                this.sp.WertGeben(),
                'exec_1',
                ''
              )
              break
            case CpuBefehle.rsv:
              this.mikroStatus = MikroSchritte.komplett
              alt =
                this.sp.WertGeben() < 0
                  ? this.sp.WertGeben() + 65536
                  : this.sp.WertGeben()
              this.sp.Dekrementieren(this.adresse)
              this.res =
                this.sp.WertGeben() < 0
                  ? this.sp.WertGeben() + 65536
                  : this.sp.WertGeben()
              this.Melden(
                '',
                '',
                '' + alt,
                '' + this.adresse,
                '' + this.res,
                true,
                -1,
                -1,
                this.sp.WertGeben(),
                'exec_1',
                ''
              )
              break
            case CpuBefehle.rel:
              this.mikroStatus = MikroSchritte.komplett
              alt =
                this.sp.WertGeben() < 0
                  ? this.sp.WertGeben() + 65536
                  : this.sp.WertGeben()
              this.sp.Inkrementieren(this.adresse)
              this.res =
                this.sp.WertGeben() < 0
                  ? this.sp.WertGeben() + 65536
                  : this.sp.WertGeben()
              this.Melden(
                '',
                '',
                '' + alt,
                '' + this.adresse,
                '' + this.res,
                true,
                -1,
                -1,
                this.sp.WertGeben(),
                'exec_1',
                ''
              )
              break
            case CpuBefehle.rts:
              this.steuerbusAnzeige = 'lesen'
              this.mikroStatus = MikroSchritte.execute_2
              this.res = this.speicher.getSignedWord(this.sp.WertGeben())
              this.pc.WertSetzen(this.res)
              this.Melden(
                '' + (this.res < 0 ? this.res + 65536 : this.res),
                '' +
                  (this.sp.WertGeben() < 0
                    ? this.sp.WertGeben() + 65536
                    : this.sp.WertGeben()),
                '',
                '',
                '',
                true,
                this.pc.WertGeben(),
                -1,
                -1,
                'exec_1',
                ''
              )
              break
            case CpuBefehle.jsr:
              this.mikroStatus = MikroSchritte.execute_2
              this.res =
                this.sp.WertGeben() < 0
                  ? this.sp.WertGeben() + 65536
                  : this.sp.WertGeben()
              this.Melden(
                '',
                '',
                '' + this.res,
                '-1',
                '' + (this.res - 1),
                true,
                -1,
                -1,
                -1,
                'exec_1',
                ''
              )
              this.sp.Dekrementieren(1)
              break
            default:
              this.mikroStatus = MikroSchritte.komplett
              this.Melden('', '', '', '', '', false, -1, -1, -1, 'exec_1', '')
              this.Fehlermeldung('Illegaler Befehlscode')
              this.befehlscode = CpuBefehle.ill
          }
        } else {
          this.mikroStatus = MikroSchritte.komplett
          this.Melden('', '', '', '', '', false, -1, -1, -1, 'exec_1', '')
          this.Fehlermeldung('Illegaler Befehlscode')
          this.befehlscode = CpuBefehle.ill
        }
        break
    }
  }

  /**
   * Performs any second execution stage required by the decoded instruction.
   */
  Excecute2(): void {
    this.steuerbusAnzeige = ''
    switch (this.befehlscode) {
      case CpuBefehle.not:
        this.res = ~this.op1
        this.ovflag = false
        this.crflag = false
        this.a.WertSetzen(this.res)
        this.res = this.a.WertGeben()
        this.ltflag = this.res < 0
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.op1,
          '',
          '' + this.res,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '~'
        )
        break
      case CpuBefehle.add:
        this.res = this.op1 + this.op2
        this.ovflag = this.res > 32767 || this.res < -32768
        this.crflag =
          this.NachVorzeichenlosKonvertieren(this.op1) +
            this.NachVorzeichenlosKonvertieren(this.op2) >
          65535
        this.a.WertSetzen(this.res)
        this.res = this.a.WertGeben()
        this.ltflag = this.res < 0
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.op1,
          '' + this.op2,
          '' + this.res,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '+'
        )
        break
      case CpuBefehle.sub:
        this.res = this.op1 - this.op2
        this.ovflag = this.res > 32767 || this.res < -32768
        this.crflag =
          this.NachVorzeichenlosKonvertieren(this.op1) -
            this.NachVorzeichenlosKonvertieren(this.op2) <
          0
        this.a.WertSetzen(this.res)
        this.res = this.a.WertGeben()
        this.ltflag = this.res < 0
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.op1,
          '' + this.op2,
          '' + this.res,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '-'
        )
        break
      case CpuBefehle.mul:
        this.res = this.op1 * this.op2
        this.ovflag = this.res > 32767 || this.res < -32768
        this.crflag =
          this.NachVorzeichenlosKonvertieren(this.op1) *
            this.NachVorzeichenlosKonvertieren(this.op2) >
          65535
        this.a.WertSetzen(this.res)
        this.res = this.a.WertGeben()
        this.ltflag = this.res < 0
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.op1,
          '' + this.op2,
          '' + this.res,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '*'
        )
        break
      case CpuBefehle.div:
        if (this.op2 == 0) {
          this.Fehlermeldung('Division durch 0')
          this.res = this.op1
          this.ovflag = true
          this.crflag = true
        } else {
          this.res = Math.trunc(this.op1 / this.op2)
          this.ovflag = false
          this.crflag = false
        }
        this.a.WertSetzen(this.res)
        this.res = this.a.WertGeben()
        this.ltflag = this.res < 0
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.op1,
          '' + this.op2,
          '' + this.res,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '/'
        )
        break
      case CpuBefehle.mod:
        if (this.op2 == 0) {
          this.Fehlermeldung('Division durch 0')
          this.res = this.op1
          this.ovflag = true
          this.crflag = true
        } else {
          this.res = this.op1 % this.op2
          this.ovflag = false
          this.crflag = false
        }
        this.a.WertSetzen(this.res)
        this.res = this.a.WertGeben()
        this.ltflag = this.res < 0
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.op1,
          '' + this.op2,
          '' + this.res,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '%'
        )
        break
      case CpuBefehle.cmp:
        this.res = this.op1 - this.op2
        this.ovflag = this.res > 32767 || this.res < -32768
        this.crflag =
          this.NachVorzeichenlosKonvertieren(this.op1) -
            this.NachVorzeichenlosKonvertieren(this.op2) <
          0
        this.ltflag = (this.res & 0x8000) != 0
        this.eqflag = this.op1 == this.op2
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.op1,
          '' + this.op2,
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
        this.res = Math.trunc((this.op1 * this.op2) / 65536)
        this.ovflag = false
        this.crflag = false
        this.a.WertSetzen(this.res)
        this.res = this.a.WertGeben()
        this.ltflag = this.res < 0
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.op1,
          '' + this.op2,
          '' + this.res,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '*'
        )
        break
      case CpuBefehle.mulhu:
        this.res = Math.trunc(
          (this.NachVorzeichenlosKonvertieren(this.op1) *
            this.NachVorzeichenlosKonvertieren(this.op2)) /
            65536
        )
        this.ovflag = false
        this.crflag = false
        this.a.WertSetzen(this.res)
        this.ltflag = false
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.NachVorzeichenlosKonvertieren(this.op1),
          '' + this.NachVorzeichenlosKonvertieren(this.op2),
          '' + this.res,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '*'
        )
        this.res = this.a.WertGeben()
        break
      case CpuBefehle.divu:
        if (this.op2 == 0) {
          this.Fehlermeldung('Division durch 0')
          this.res = this.op1
          this.ovflag = true
          this.crflag = true
        } else {
          this.res = Math.trunc(
            this.NachVorzeichenlosKonvertieren(this.op1) /
              this.NachVorzeichenlosKonvertieren(this.op2)
          )
          this.ovflag = false
          this.crflag = false
        }
        this.a.WertSetzen(this.res)
        this.ltflag = false
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.NachVorzeichenlosKonvertieren(this.op1),
          '' + this.NachVorzeichenlosKonvertieren(this.op2),
          '' + this.res,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '/'
        )
        this.res = this.a.WertGeben()
        break
      case CpuBefehle.modu:
        if (this.op2 == 0) {
          this.Fehlermeldung('Division durch 0')
          this.res = this.op1
          this.ovflag = true
          this.crflag = true
        } else {
          this.res =
            this.NachVorzeichenlosKonvertieren(this.op1) %
            this.NachVorzeichenlosKonvertieren(this.op2)
          this.ovflag = false
          this.crflag = false
        }
        this.a.WertSetzen(this.res)
        this.ltflag = this.res < 0
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.NachVorzeichenlosKonvertieren(this.op1),
          '' + this.NachVorzeichenlosKonvertieren(this.op2),
          '' + this.res,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '%'
        )
        this.res = this.a.WertGeben()
        break
      case CpuBefehle.and:
        this.res = this.op1 & this.op2
        this.ovflag = false
        this.crflag = false
        this.a.WertSetzen(this.res)
        this.res = this.a.WertGeben()
        this.ltflag = this.res < 0
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.op1,
          '' + this.op2,
          '' + this.res,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '&'
        )
        break
      case CpuBefehle.or:
        this.res = this.op1 | this.op2
        this.ovflag = false
        this.crflag = false
        this.a.WertSetzen(this.res)
        this.res = this.a.WertGeben()
        this.ltflag = this.res < 0
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.op1,
          '' + this.op2,
          '' + this.res,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '|'
        )
        break
      case CpuBefehle.xor:
        this.res = this.op1 ^ this.op2
        this.ovflag = false
        this.crflag = false
        this.a.WertSetzen(this.res)
        this.res = this.a.WertGeben()
        this.ltflag = this.res < 0
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.op1,
          '' + this.op2,
          '' + this.res,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '^'
        )
        break
      case CpuBefehle.shl:
        this.res = this.op1 << this.op2
        this.ovflag = false
        this.crflag =
          ((this.NachVorzeichenlosKonvertieren(this.op1) << this.op2) &
            0x10000) !=
          0
        this.a.WertSetzen(this.res)
        this.res = this.a.WertGeben()
        this.ltflag = this.res < 0
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.op1,
          '' + this.op2,
          '' + this.res,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '<<'
        )
        break
      case CpuBefehle.shr:
        this.res = (this.op1 & 0x000ffff) >> this.op2
        this.ovflag = false
        this.crflag = false
        this.a.WertSetzen(this.res)
        this.res = this.a.WertGeben()
        this.ltflag = this.res < 0
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.op1,
          '' + this.op2,
          '' + this.res,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '>>'
        )
        break
      case CpuBefehle.shra:
        this.res = this.op1 >> this.op2
        this.ovflag = false
        this.crflag = false
        this.a.WertSetzen(this.res)
        this.res = this.a.WertGeben()
        this.ltflag = this.res < 0
        this.eqflag = this.res == 0
        this.mikroStatus = MikroSchritte.komplett
        this.Melden(
          '',
          '',
          '' + this.op1,
          '' + this.op2,
          '' + this.res,
          true,
          -1,
          -1,
          -1,
          'exec_2',
          '>>'
        )
        break
      case CpuBefehle.push:
        this.mikroStatus = MikroSchritte.komplett
        this.steuerbusAnzeige = 'schreiben'
        this.res = this.sp.WertGeben()
        this.Melden(
          '' + this.a.WertGeben(),
          '' + (this.res < 0 ? 65536 + this.res : this.res),
          '',
          '',
          '',
          true,
          -1,
          -1,
          this.res,
          'exec_2',
          ''
        )
        this.speicher.setWord(this.res, this.a.WertGeben())
        break
      case CpuBefehle.pop:
      case CpuBefehle.rts:
        this.mikroStatus = MikroSchritte.komplett
        this.res =
          this.sp.WertGeben() < 0
            ? this.sp.WertGeben() + 65536
            : this.sp.WertGeben()
        this.Melden(
          '',
          '',
          '' + this.res,
          '1',
          '' + (this.res + 1),
          true,
          -1,
          -1,
          -1,
          'exec_2',
          ''
        )
        this.sp.Inkrementieren(1)
        break
      case CpuBefehle.jsr:
        this.mikroStatus = MikroSchritte.komplett
        this.steuerbusAnzeige = 'schreiben'
        this.speicher.setWord(this.sp.WertGeben(), this.pc.WertGeben())
        this.res =
          this.pc.WertGeben() < 0
            ? this.pc.WertGeben() + 65536
            : this.pc.WertGeben()
        this.pc.WertSetzen(this.adresse)
        this.Melden(
          '' + this.res,
          '' +
            (this.sp.WertGeben() < 0
              ? this.sp.WertGeben() + 65536
              : this.sp.WertGeben()),
          '',
          '',
          '',
          true,
          this.pc.WertGeben(),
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
   * @param ziel - CPU that receives this CPU's architectural state and
   *   settings.
   */
  Übertragen(ziel: Cpu): void {
    if (this != ziel) {
      while (this.mikroStatus != MikroSchritte.komplett) {
        this.MikroSchritt()
      }
    }
    super.Übertragen(ziel)
  }
}

/**
 * CPU implementation that executes each instruction in one visible step.
 */
export class CpuEinfach extends Cpu {
  /**
   * Creates a simple CPU attached to the supplied memory.
   *
   * @param s - Memory used by this CPU.
   */
  constructor(s: Memory) {
    super(s)
  }

  /**
   * Executes one complete instruction and publishes the resulting state.
   */
  Schritt(): void {
    let op1, op2, res
    let ende = false
    this.befehlscode = this.speicher.getUnsignedWord(this.pc.WertGeben())
    this.pc.Inkrementieren(1)
    this.adressmodus = Math.trunc(this.befehlscode / 256)
    this.befehlscode = this.befehlscode % 256
    this.adressmodusStart = this.adressmodus
    this.adresse = this.speicher.getSignedWord(this.pc.WertGeben())
    this.OpcodeTesten()
    this.pc.Inkrementieren(1)
    switch (this.befehlscode) {
      case CpuBefehle.noop:
        break
      case CpuBefehle.halt:
        break
      case CpuBefehle.reset:
        this.ZurückSetzen()
        this.speicher.clearMemory()
        break
      case CpuBefehle.not:
        op1 = this.a.WertGeben()
        res = ~op1
        this.ovflag = false
        this.crflag = false
        this.a.WertSetzen(res)
        res = this.a.WertGeben()
        this.ltflag = res < 0
        this.eqflag = res == 0
      case CpuBefehle.add:
        op1 = this.a.WertGeben()
        op2 = this.OperandenwertGeben(this.adresse, this.adressmodus)
        res = op1 + op2
        this.ovflag = res > 32767 || res < -32768
        this.crflag =
          this.NachVorzeichenlosKonvertieren(op1) +
            this.NachVorzeichenlosKonvertieren(op2) >
          65535
        this.a.WertSetzen(res)
        res = this.a.WertGeben()
        this.ltflag = res < 0
        this.eqflag = res == 0
        break
      case CpuBefehle.sub:
        op1 = this.a.WertGeben()
        op2 = this.OperandenwertGeben(this.adresse, this.adressmodus)
        res = op1 - op2
        this.ovflag = res > 32767 || res < -32768
        this.crflag =
          this.NachVorzeichenlosKonvertieren(op1) -
            this.NachVorzeichenlosKonvertieren(op2) <
          0
        this.a.WertSetzen(res)
        res = this.a.WertGeben()
        this.ltflag = res < 0
        this.eqflag = res == 0
        break
      case CpuBefehle.mul:
        op1 = this.a.WertGeben()
        op2 = this.OperandenwertGeben(this.adresse, this.adressmodus)
        res = op1 * op2
        this.ovflag = res > 32767 || res < -32768
        this.crflag =
          this.NachVorzeichenlosKonvertieren(op1) *
            this.NachVorzeichenlosKonvertieren(op2) >
          65535
        this.a.WertSetzen(res)
        res = this.a.WertGeben()
        this.ltflag = res < 0
        this.eqflag = res == 0
        break
      case CpuBefehle.div:
        op1 = this.a.WertGeben()
        op2 = this.OperandenwertGeben(this.adresse, this.adressmodus)
        if (op2 == 0) {
          this.Fehlermeldung('Division durch 0')
          res = op1
          this.ovflag = true
          this.crflag = true
        } else {
          res = Math.trunc(op1 / op2)
          this.ovflag = false
          this.crflag = false
        }
        this.a.WertSetzen(res)
        res = this.a.WertGeben()
        this.ltflag = res < 0
        this.eqflag = res == 0
        break
      case CpuBefehle.mod:
        op1 = this.a.WertGeben()
        op2 = this.OperandenwertGeben(this.adresse, this.adressmodus)
        if (op2 == 0) {
          this.Fehlermeldung('Division durch 0')
          res = 0
          this.ovflag = true
          this.crflag = true
        } else {
          res = op1 % op2
          this.ovflag = false
          this.crflag = false
        }
        this.a.WertSetzen(res)
        res = this.a.WertGeben()
        this.ltflag = res < 0
        this.eqflag = res == 0
        break
      case CpuBefehle.cmp:
        op1 = this.a.WertGeben()
        op2 = this.OperandenwertGeben(this.adresse, this.adressmodus)
        res = op1 - op2
        this.ovflag = res > 32767 || res < -32768
        this.crflag =
          this.NachVorzeichenlosKonvertieren(op1) -
            this.NachVorzeichenlosKonvertieren(op2) <
          0
        this.ltflag = (res & 0x8000) != 0
        this.eqflag = op1 == op2
        break
      case CpuBefehle.divu:
        op1 = this.NachVorzeichenlosKonvertieren(this.a.WertGeben())
        op2 = this.NachVorzeichenlosKonvertieren(
          this.OperandenwertGeben(this.adresse, this.adressmodus)
        )
        if (op2 == 0) {
          this.Fehlermeldung('Division durch 0')
          res = op1
          this.ovflag = true
          this.crflag = true
        } else {
          res = Math.trunc(op1 / op2)
          this.ovflag = false
          this.crflag = false
        }
        this.a.WertSetzen(res)
        res = this.a.WertGeben()
        this.ltflag = false
        this.eqflag = res == 0
        break
      case CpuBefehle.modu:
        op1 = this.NachVorzeichenlosKonvertieren(this.a.WertGeben())
        op2 = this.NachVorzeichenlosKonvertieren(
          this.OperandenwertGeben(this.adresse, this.adressmodus)
        )
        if (op2 == 0) {
          this.Fehlermeldung('Division durch 0')
          res = 0
          this.ovflag = true
          this.crflag = true
        } else {
          res = op1 % op2
          this.ovflag = false
          this.crflag = false
        }
        this.a.WertSetzen(res)
        res = this.a.WertGeben()
        this.ltflag = false
        this.eqflag = res == 0
        break
      case CpuBefehle.mulh:
        op1 = this.a.WertGeben()
        op2 = this.OperandenwertGeben(this.adresse, this.adressmodus)
        res = Math.trunc((op1 * op2) / 65536)
        this.ovflag = false
        this.crflag = false
        this.a.WertSetzen(res)
        res = this.a.WertGeben()
        this.ltflag = res < 0
        this.eqflag = res == 0
        break
      case CpuBefehle.mulhu:
        op1 = this.NachVorzeichenlosKonvertieren(this.a.WertGeben())
        op2 = this.NachVorzeichenlosKonvertieren(
          this.OperandenwertGeben(this.adresse, this.adressmodus)
        )
        res = Math.trunc((op1 * op2) / 65536)
        this.ovflag = false
        this.crflag = false
        this.a.WertSetzen(res)
        res = this.a.WertGeben()
        this.ltflag = false
        this.eqflag = res == 0
        break
      case CpuBefehle.and:
        op1 = this.a.WertGeben()
        op2 = this.OperandenwertGeben(this.adresse, this.adressmodus)
        res = op1 & op2
        this.ovflag = false
        this.crflag = false
        this.a.WertSetzen(res)
        res = this.a.WertGeben()
        this.ltflag = res < 0
        this.eqflag = res == 0
        break
      case CpuBefehle.or:
        op1 = this.a.WertGeben()
        op2 = this.OperandenwertGeben(this.adresse, this.adressmodus)
        res = op1 | op2
        this.ovflag = false
        this.crflag = false
        this.a.WertSetzen(res)
        res = this.a.WertGeben()
        this.ltflag = res < 0
        this.eqflag = res == 0
        break
      case CpuBefehle.xor:
        op1 = this.a.WertGeben()
        op2 = this.OperandenwertGeben(this.adresse, this.adressmodus)
        res = op1 ^ op2
        this.ovflag = false
        this.crflag = false
        this.a.WertSetzen(res)
        res = this.a.WertGeben()
        this.ltflag = res < 0
        this.eqflag = res == 0
        break
      case CpuBefehle.shl:
        op1 = this.a.WertGeben()
        op2 = this.OperandenwertGeben(this.adresse, this.adressmodus)
        res = op1 << op2
        this.ovflag = false
        this.crflag =
          ((this.NachVorzeichenlosKonvertieren(op1) << op2) & 0x10000) != 0
        this.a.WertSetzen(res)
        res = this.a.WertGeben()
        this.ltflag = res < 0
        this.eqflag = res == 0
        break
      case CpuBefehle.shr:
        op1 = this.a.WertGeben()
        op2 = this.OperandenwertGeben(this.adresse, this.adressmodus)
        res = (op1 & 0x000ffff) >> op2
        this.ovflag = false
        this.crflag = false
        this.a.WertSetzen(res)
        res = this.a.WertGeben()
        this.ltflag = res < 0
        this.eqflag = res == 0
        break
      case CpuBefehle.shra:
        op1 = this.a.WertGeben()
        op2 = this.OperandenwertGeben(this.adresse, this.adressmodus)
        res = op1 >> op2
        this.ovflag = false
        this.crflag = false
        this.a.WertSetzen(res)
        res = this.a.WertGeben()
        this.ltflag = res < 0
        this.eqflag = res == 0
        break
      case CpuBefehle.load:
        this.a.WertSetzen(
          this.OperandenwertGeben(this.adresse, this.adressmodus)
        )
        this.ovflag = false
        this.crflag = false
        res = this.a.WertGeben()
        this.ltflag = res < 0
        this.eqflag = res == 0
        break
      case CpuBefehle.loadc:
        this.a.WertSetzen(this.crflag ? 1 : 0)
        this.ovflag = false
        this.crflag = false
        res = this.a.WertGeben()
        this.ltflag = false
        this.eqflag = res == 0
        break
      case CpuBefehle.store:
        if (this.adressmodus == CpuAdrArten.indadr) {
          this.adresse = this.speicher.getUnsignedWord(this.adresse)
        } else if (this.adressmodus == CpuAdrArten.offsetadr) {
          this.adresse = this.adresse + this.sp.WertGeben()
        } else if (this.adressmodus == CpuAdrArten.offsetindadr) {
          this.adresse = this.speicher.getUnsignedWord(
            this.adresse + this.sp.WertGeben()
          )
        }
        this.speicher.setWord(this.adresse, this.a.WertGeben())
        break
      case CpuBefehle.jgt:
        if (!this.eqflag && this.ltflag == this.ovflag) {
          if (this.adressmodus == CpuAdrArten.indadr) //V3.2
          {
            this.adresse = this.speicher.getUnsignedWord(this.adresse)
          }
          this.pc.WertSetzen(this.adresse)
        }
        break
      case CpuBefehle.jge:
        if (this.ltflag == this.ovflag) {
          if (this.adressmodus == CpuAdrArten.indadr) //V3.2
          {
            this.adresse = this.speicher.getUnsignedWord(this.adresse)
          }
          this.pc.WertSetzen(this.adresse)
        }
        break
      case CpuBefehle.jlt:
        if (this.ltflag != this.ovflag) {
          if (this.adressmodus == CpuAdrArten.indadr) //V3.2
          {
            this.adresse = this.speicher.getUnsignedWord(this.adresse)
          }
          this.pc.WertSetzen(this.adresse)
        }
        break
      case CpuBefehle.jle:
        if (this.ltflag != this.ovflag || this.eqflag) {
          if (this.adressmodus == CpuAdrArten.indadr) //V3.2
          {
            this.adresse = this.speicher.getUnsignedWord(this.adresse)
          }
          this.pc.WertSetzen(this.adresse)
        }
        break
      case CpuBefehle.jeq:
        if (this.eqflag) {
          if (this.adressmodus == CpuAdrArten.indadr) //V3.2
          {
            this.adresse = this.speicher.getUnsignedWord(this.adresse)
          }
          this.pc.WertSetzen(this.adresse)
        }
        break
      case CpuBefehle.jne:
        if (!this.eqflag) {
          if (this.adressmodus == CpuAdrArten.indadr) //V3.2
          {
            this.adresse = this.speicher.getUnsignedWord(this.adresse)
          }
          this.pc.WertSetzen(this.adresse)
        }
        break
      case CpuBefehle.jov:
        if (this.ovflag) {
          if (this.adressmodus == CpuAdrArten.indadr) //V3.2
          {
            this.adresse = this.speicher.getUnsignedWord(this.adresse)
          }
          this.pc.WertSetzen(this.adresse)
        }
        break
      case CpuBefehle.joc:
        if (this.crflag) {
          if (this.adressmodus == CpuAdrArten.indadr) //V3.2
          {
            this.adresse = this.speicher.getUnsignedWord(this.adresse)
          }
          this.pc.WertSetzen(this.adresse)
        }
        break
      case CpuBefehle.jmp:
        if (this.adressmodus == CpuAdrArten.indadr) //V3.2
        {
          this.adresse = this.speicher.getUnsignedWord(this.adresse)
        }
        this.pc.WertSetzen(this.adresse)
        break
      case CpuBefehle.jhi:
        if (!this.eqflag && !this.crflag) {
          if (this.adressmodus == CpuAdrArten.indadr) //V3.2
          {
            this.adresse = this.speicher.getUnsignedWord(this.adresse)
          }
          this.pc.WertSetzen(this.adresse)
        }
        break
      case CpuBefehle.jhs:
        if (!this.crflag) {
          if (this.adressmodus == CpuAdrArten.indadr) //V3.2
          {
            this.adresse = this.speicher.getUnsignedWord(this.adresse)
          }
          this.pc.WertSetzen(this.adresse)
        }
        break
      case CpuBefehle.jlo:
        if (this.crflag) {
          if (this.adressmodus == CpuAdrArten.indadr) //V3.2
          {
            this.adresse = this.speicher.getUnsignedWord(this.adresse)
          }
          this.pc.WertSetzen(this.adresse)
        }
        break
      case CpuBefehle.jls:
        if (this.crflag || this.eqflag) {
          if (this.adressmodus == CpuAdrArten.indadr) //V3.2
          {
            this.adresse = this.speicher.getUnsignedWord(this.adresse)
          }
          this.pc.WertSetzen(this.adresse)
        }
        break
      default:
        if (this.erweitert) {
          switch (this.befehlscode) {
            case CpuBefehle.push:
              this.sp.Dekrementieren(1)
              this.speicher.setWord(this.sp.WertGeben(), this.a.WertGeben())
              break
            case CpuBefehle.pop:
              this.a.WertSetzen(
                this.speicher.getSignedWord(this.sp.WertGeben())
              )
              this.sp.Inkrementieren(1)
              this.ovflag = false
              this.crflag = false
              res = this.a.WertGeben()
              this.ltflag = res < 0
              this.eqflag = res == 0
              break
            case CpuBefehle.rsv:
              this.sp.Dekrementieren(this.adresse)
              break
            case CpuBefehle.rel:
              this.sp.Inkrementieren(this.adresse)
              break
            case CpuBefehle.rts:
              this.pc.WertSetzen(
                this.speicher.getSignedWord(this.sp.WertGeben())
              )
              this.sp.Inkrementieren(1)
              break
            case CpuBefehle.jsr:
              if (this.adressmodus == CpuAdrArten.indadr) //V3.2
              {
                this.adresse = this.speicher.getUnsignedWord(this.adresse)
              }
              this.sp.Dekrementieren(1)
              this.speicher.setWord(this.sp.WertGeben(), this.pc.WertGeben())
              this.pc.WertSetzen(this.adresse)
              break
            default:
              this.Fehlermeldung('Illegaler Befehlscode')
              this.befehlscode = CpuBefehle.ill
              break
          }
        } else {
          this.Fehlermeldung('Illegaler Befehlscode')
          this.befehlscode = CpuBefehle.ill
        }
        break
    }
    this.Melden(
      '',
      '',
      '',
      '',
      '',
      true,
      this.pc.WertGeben() - 2,
      this.adressmodus == CpuAdrArten.absadr ? this.adresse : -1,
      this.sp.WertGeben(),
      '',
      ''
    )
    if (
      this.befehlscode == CpuBefehle.halt ||
      this.befehlscode == CpuBefehle.ill
    ) {
      for (const b of this.beobachter) {
        b.KnöpfeAktivieren(false)
      }
    }
  }

  /**
   * Does nothing because this CPU executes instructions as complete steps.
   */
  MikroSchritt(): void {
    // nichts
  }
}
