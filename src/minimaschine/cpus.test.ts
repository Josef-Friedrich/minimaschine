import { describe, expect, it, vi } from 'vitest'
import { CpuAdrArten, CpuBefehle } from './cpu-konstanten.js'
import { Cpu, CpuDetail, CpuEinfach, MikroSchritte } from './cpus.js'
import { Memory } from './speicher.js'

type CpuConstructor = new (speicher: Memory) => Cpu

const cpuImplementierungen: [string, CpuConstructor][] = [
  ['CpuEinfach', CpuEinfach],
  ['CpuDetail', CpuDetail]
]

function BefehlSetzen(
  speicher: Memory,
  adresse: number,
  befehl: number,
  operand = 0
): void {
  speicher.setWord(adresse, befehl)
  speicher.setWord(adresse + 1, operand)
}

describe('Common CPU functions', (): void => {
  it('converts values for hexadecimal, unsigned, and signed displays', (): void => {
    const cpu = new CpuEinfach(new Memory())

    expect(cpu.HexaString(-1)).toBe('ffff')
    expect(cpu.HexaString(16)).toBe('0010')
    expect(cpu.UnsigendString(-1)).toBe('65535')
    expect(cpu.NachVorzeichenlosKonvertieren(-32768)).toBe(32768)
    expect(cpu.NachVorzeichenlosKonvertieren(32767)).toBe(32767)
  })

  it('evaluates direct, immediate, indirect, and stack addressing modes', (): void => {
    const speicher = new Memory()
    const cpu = new CpuEinfach(speicher)
    cpu.sp.WertSetzen(100)
    speicher.setWord(10, 20)
    speicher.setWord(20, 37)
    speicher.setWord(105, 200)
    speicher.setWord(200, 41)

    expect(cpu.OperandenwertGeben(10, CpuAdrArten.absadr)).toBe(20)
    expect(cpu.OperandenwertGeben(10, CpuAdrArten.immedadr)).toBe(10)
    expect(cpu.OperandenwertGeben(10, CpuAdrArten.indadr)).toBe(37)
    expect(cpu.OperandenwertGeben(5, CpuAdrArten.offsetadr)).toBe(200)
    expect(cpu.OperandenwertGeben(5, CpuAdrArten.offsetindadr)).toBe(41)
    expect(cpu.OperandenwertGeben(5, CpuAdrArten.offsetimmedadr)).toBe(105)
  })

  it('updates the display when changing format and resets the CPU state', (): void => {
    const speicher = new Memory()
    const cpu = new CpuEinfach(speicher)
    const beobachter = {
      Befehlsmeldung: vi.fn(),
      KnöpfeAktivieren: vi.fn(),
      Fehlermeldung: vi.fn()
    }
    speicher.setWord(0, -1)
    cpu.Registrieren(beobachter)

    cpu.HexaSetzen(true)
    expect(beobachter.Befehlsmeldung.mock.lastCall?.[15]).toEqual([
      'ffff',
      '0000',
      '0000',
      '0000'
    ])
    cpu.HexaSetzen(false)
    cpu.UnsigendSetzen(true)
    expect(beobachter.Befehlsmeldung.mock.lastCall?.[15]).toEqual([
      '65535',
      '0',
      '0',
      '0'
    ])

    cpu.a.WertSetzen(12)
    cpu.pc.WertSetzen(7)
    cpu.eqflag = true
    cpu.ZurückSetzen()

    expect(cpu.a.WertGeben()).toBe(0)
    expect(cpu.pc.WertGeben()).toBe(0)
    expect(cpu.sp.WertGeben()).toBe(-2)
    expect(cpu.eqflag).toBe(false)
    expect(speicher.getSignedWord(0)).toBe(-1)
    expect(beobachter.KnöpfeAktivieren).toHaveBeenLastCalledWith(true)
  })
})

describe.each(cpuImplementierungen)('%s', (_name, CpuTyp): void => {
  it('executes immediate loading, addition, and direct storing', (): void => {
    const speicher = new Memory()
    const cpu = new CpuTyp(speicher)
    BefehlSetzen(speicher, 0, CpuBefehle.load + CpuAdrArten.immedadr * 256, 7)
    BefehlSetzen(speicher, 2, CpuBefehle.add + CpuAdrArten.immedadr * 256, 5)
    BefehlSetzen(speicher, 4, CpuBefehle.store + CpuAdrArten.absadr * 256, 20)

    cpu.Schritt()
    expect(cpu.a.WertGeben()).toBe(7)
    expect(cpu.pc.WertGeben()).toBe(2)

    cpu.Schritt()
    expect(cpu.a.WertGeben()).toBe(12)
    expect(cpu.pc.WertGeben()).toBe(4)

    cpu.Schritt()
    expect(speicher.getSignedWord(20)).toBe(12)
    expect(cpu.pc.WertGeben()).toBe(6)
  })

  it('sets overflow and comparison flags for addition and comparison', (): void => {
    const speicher = new Memory()
    const cpu = new CpuTyp(speicher)
    BefehlSetzen(speicher, 0, CpuBefehle.add + CpuAdrArten.immedadr * 256, 1)
    BefehlSetzen(
      speicher,
      2,
      CpuBefehle.cmp + CpuAdrArten.immedadr * 256,
      -32768
    )
    cpu.a.WertSetzen(32767)

    cpu.Schritt()
    expect(cpu.a.WertGeben()).toBe(-32768)
    expect(cpu.ovflag).toBe(true)
    expect(cpu.crflag).toBe(false)
    expect(cpu.ltflag).toBe(true)

    cpu.Schritt()
    expect(cpu.eqflag).toBe(true)
    expect(cpu.ltflag).toBe(false)
    expect(cpu.a.WertGeben()).toBe(-32768)
  })

  it('executes an unconditional jump to the specified address', (): void => {
    const speicher = new Memory()
    const cpu = new CpuTyp(speicher)
    BefehlSetzen(speicher, 0, CpuBefehle.jmp + CpuAdrArten.absadr * 256, 8)

    cpu.Schritt()

    expect(cpu.pc.WertGeben()).toBe(8)
  })
})

describe('CPU detail microsteps', (): void => {
  it('executes fetching, decoding, and execution separately', (): void => {
    const speicher = new Memory()
    const cpu = new CpuDetail(speicher)
    BefehlSetzen(speicher, 0, CpuBefehle.load + CpuAdrArten.immedadr * 256, 9)

    cpu.MikroSchritt()
    expect(cpu.mikroStatus).toBe(MikroSchritte.fetch_adressteil)
    expect(cpu.pc.WertGeben()).toBe(1)

    cpu.MikroSchritt()
    expect(cpu.mikroStatus).toBe(MikroSchritte.decode)
    cpu.MikroSchritt()
    expect(cpu.mikroStatus).toBe(MikroSchritte.execute_1)
    cpu.MikroSchritt()
    expect(cpu.a.WertGeben()).toBe(9)
    expect(cpu.mikroStatus).toBe(MikroSchritte.komplett)

    cpu.MikroSchritt()
    expect(cpu.mikroStatus).toBe(MikroSchritte.fetch_opcode)
  })
})
