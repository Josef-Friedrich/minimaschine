// oxlint-disable vitest/require-mock-type-parameters
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { DetailedCpuPicture, SimpleCpuPicture } from './cpu-images.js'

class FakeCanvas {
  width = 600
  height = 400

  constructor(readonly context: CanvasRenderingContext2D) {}

  getContext(type: string): CanvasRenderingContext2D | null {
    return type === '2d' ? this.context : null
  }
}

class FakeButton {
  disabled = false
}

function createContext(): CanvasRenderingContext2D {
  return {
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    stroke: vi.fn(),
    fillText: vi.fn(),
    measureText: vi.fn(() => ({ width: 40 }))
  } as unknown as CanvasRenderingContext2D
}

describe('DetailedCpuPicture', (): void => {
  let canvas: FakeCanvas
  let context: CanvasRenderingContext2D
  let buttons: Record<string, FakeButton>

  beforeEach((): void => {
    context = createContext()
    canvas = new FakeCanvas(context)
    buttons = {
      cpuausführen: new FakeButton(),
      cpuschritt: new FakeButton(),
      cpumikro: new FakeButton()
    }

    vi.stubGlobal('HTMLCanvasElement', FakeCanvas)
    vi.stubGlobal('HTMLButtonElement', FakeButton)
    vi.stubGlobal('window', { alert: vi.fn() })
    vi.stubGlobal('document', {
      getElementById: vi.fn((id: string): FakeCanvas | FakeButton | null =>
        id === 'cpubild' ? canvas : (buttons[id] ?? null)
      )
    })
  })

  afterEach((): void => {
    vi.unstubAllGlobals()
  })

  it('initializes the detailed view with empty CPU state', (): void => {
    const picture = new DetailedCpuPicture()

    expect(picture.ac).toBe('0')
    expect(picture.pc).toBe('0')
    expect(picture.programAddresses).toEqual(['', '', '', ''])
    expect(picture.extended).toBe(false)
    expect(picture.alu1).toBe('0')
  })

  it('formats flags and stores a complete display update', (): void => {
    const picture = new DetailedCpuPicture()
    const redraw = vi.spyOn(picture, 'draw')
    const programAddresses = ['0', '1']
    const programMemory = ['LOAD', 'HALT']
    const dataAddresses = ['20']
    const dataMemory = ['42']
    const stackAddresses = ['-2']
    const stackMemory = ['7']

    picture.onDisplayUpdate({
      dataValue: 'DATA',
      addressValue: 'ADDR',
      alu1: 'ALU1',
      alu2: 'ALU2',
      alu3: 'ALU3',
      ac: 'AC',
      sp: 'SP',
      eqflag: true,
      ltflag: false,
      ovflag: true,
      crflag: false,
      ir1: 'IR1',
      ir2: 'IR2',
      pc: 'PC',
      programAddresses,
      programMemory,
      dataAddresses,
      dataMemory,
      stackAddresses,
      stackMemory,
      microStep: 'MICRO',
      controlBusDisplay: 'CONTROL',
      aluOp: 'ADD'
    })

    expect(picture.dataValue).toBe('DATA')
    expect(picture.addressValue).toBe('ADDR')
    expect(picture.ac).toBe('AC')
    expect(picture.sp).toBe('SP')
    expect(picture.sr).toBe('Z:* N:  V:* C: ')
    expect(picture.ir1).toBe('IR1')
    expect(picture.ir2).toBe('IR2')
    expect(picture.pc).toBe('PC')
    expect(picture.programAddresses).toBe(programAddresses)
    expect(picture.programMemory).toBe(programMemory)
    expect(picture.dataAddresses).toBe(dataAddresses)
    expect(picture.dataMemory).toBe(dataMemory)
    expect(picture.stackAddresses).toBe(stackAddresses)
    expect(picture.stackMemory).toBe(stackMemory)
    expect(picture.microStep).toBe('MICRO')
    expect(picture.controlValue).toBe('CONTROL')
    expect(picture.aluOp).toBe('ADD')
    expect(redraw).toHaveBeenCalledOnce()
  })

  it('keeps unavailable display values absent', (): void => {
    const picture = new DetailedCpuPicture()
    const redraw = vi.spyOn(picture, 'draw')

    picture.onDisplayUpdate({
      ac: '0',
      sp: '65534',
      eqflag: false,
      ltflag: false,
      ovflag: false,
      crflag: false,
      ir2: '0',
      pc: '0',
      programAddresses: [],
      programMemory: [],
      dataAddresses: [],
      dataMemory: [],
      stackAddresses: [],
      stackMemory: []
    })

    expect(picture.dataValue).toBeUndefined()
    expect(picture.addressValue).toBeUndefined()
    expect(picture.alu1).toBeUndefined()
    expect(picture.alu2).toBeUndefined()
    expect(picture.alu3).toBeUndefined()
    expect(picture.ir1).toBeUndefined()
    expect(picture.microStep).toBeUndefined()
    expect(picture.controlValue).toBeUndefined()
    expect(picture.aluOp).toBeUndefined()
    expect(redraw).toHaveBeenCalledOnce()
  })

  it('changes extended mode and redraws', (): void => {
    const picture = new DetailedCpuPicture()
    const redraw = vi.spyOn(picture, 'draw')

    picture.setExtended(true)

    expect(picture.extended).toBe(true)
    expect(redraw).toHaveBeenCalledOnce()
  })

  it('enables or disables all execution controls', (): void => {
    const picture = new DetailedCpuPicture()

    picture.setExecutionControlsEnabled(true)
    expect(buttons.cpuausführen.disabled).toBe(false)
    expect(buttons.cpuschritt.disabled).toBe(false)
    expect(buttons.cpumikro.disabled).toBe(false)

    picture.setExecutionControlsEnabled(false)
    expect(buttons.cpuausführen.disabled).toBe(true)
    expect(buttons.cpuschritt.disabled).toBe(true)
    expect(buttons.cpumikro.disabled).toBe(true)
  })

  it('reports an alert for runtime errors', (): void => {
    const picture = new DetailedCpuPicture()

    picture.reportError('CPU-Fehler')

    expect(window.alert).toHaveBeenCalledWith('CPU-Fehler')
  })
})

describe('SimpleCpuPicture', (): void => {
  let canvas: FakeCanvas
  let context: CanvasRenderingContext2D
  let buttons: Record<string, FakeButton>

  beforeEach((): void => {
    context = createContext()
    canvas = new FakeCanvas(context)
    buttons = {
      cpuausführen: new FakeButton(),
      cpuschritt: new FakeButton(),
      cpumikro: new FakeButton()
    }

    vi.stubGlobal('HTMLCanvasElement', FakeCanvas)
    vi.stubGlobal('HTMLButtonElement', FakeButton)
    vi.stubGlobal('document', {
      getElementById: vi.fn((id: string): FakeCanvas | FakeButton | null =>
        id === 'cpubild' ? canvas : (buttons[id] ?? null)
      )
    })
  })

  afterEach((): void => {
    vi.unstubAllGlobals()
  })

  it('initializes the compact view with unmarked flags', (): void => {
    const picture = new SimpleCpuPicture()

    expect(picture.ac).toBe('0')
    expect(picture.equalFlagMarker).toBe(' ')
    expect(picture.lessThanFlagMarker).toBe(' ')
    expect(picture.overflowFlagMarker).toBe(' ')
    expect(picture.carryFlagMarker).toBe(' ')
  })

  it('stores register values and converts all flags to display markers', (): void => {
    const picture = new SimpleCpuPicture()
    const redraw = vi.spyOn(picture, 'draw')
    const programAddresses = ['0', '1']
    const programMemory = ['LOAD', 'HALT']
    const dataAddresses = ['20']
    const dataMemory = ['42']
    const stackAddresses = ['-2']
    const stackMemory = ['7']

    picture.onDisplayUpdate({
      dataValue: 'DATA',
      addressValue: 'ADDR',
      alu1: 'ALU1',
      alu2: 'ALU2',
      alu3: 'ALU3',
      ac: 'AC',
      sp: 'SP',
      eqflag: true,
      ltflag: false,
      ovflag: true,
      crflag: false,
      ir1: 'IR1',
      ir2: 'IR2',
      pc: 'PC',
      programAddresses,
      programMemory,
      dataAddresses,
      dataMemory,
      stackAddresses,
      stackMemory,
      microStep: 'MICRO',
      controlBusDisplay: 'CONTROL',
      aluOp: 'ADD'
    })

    expect(picture.ac).toBe('AC')
    expect(picture.sp).toBe('SP')
    expect(picture.equalFlagMarker).toBe('*')
    expect(picture.lessThanFlagMarker).toBe(' ')
    expect(picture.overflowFlagMarker).toBe('*')
    expect(picture.carryFlagMarker).toBe(' ')
    expect(picture.ir1).toBe('IR1')
    expect(picture.ir2).toBe('IR2')
    expect(picture.pc).toBe('PC')
    expect(picture.programAddresses).toBe(programAddresses)
    expect(picture.programMemory).toBe(programMemory)
    expect(picture.dataAddresses).toBe(dataAddresses)
    expect(picture.dataMemory).toBe(dataMemory)
    expect(picture.stackAddresses).toBe(stackAddresses)
    expect(picture.stackMemory).toBe(stackMemory)
    expect(redraw).toHaveBeenCalledOnce()
  })

  it('keeps the micro-step control disabled', (): void => {
    const picture = new SimpleCpuPicture()

    picture.setExecutionControlsEnabled(true)

    expect(buttons.cpuausführen.disabled).toBe(false)
    expect(buttons.cpuschritt.disabled).toBe(false)
    expect(buttons.cpumikro.disabled).toBe(true)

    picture.setExecutionControlsEnabled(false)
    expect(buttons.cpuausführen.disabled).toBe(true)
    expect(buttons.cpuschritt.disabled).toBe(true)
    expect(buttons.cpumikro.disabled).toBe(true)
  })
})
