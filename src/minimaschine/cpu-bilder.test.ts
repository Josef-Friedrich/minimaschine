// oxlint-disable vitest/require-mock-type-parameters
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { CpuBildDetail, CpuBildEinfach } from './cpu-bilder.js'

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

describe('CpuBildDetail', (): void => {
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
    const picture = new CpuBildDetail()

    expect(picture.ac).toBe('0')
    expect(picture.pc).toBe('0')
    expect(picture.progadr).toEqual(['', '', '', ''])
    expect(picture.erweitert).toBe(false)
    expect(picture.alu1).toBe('0')
  })

  it('formats flags and stores a complete display update', (): void => {
    const picture = new CpuBildDetail()
    const redraw = vi.spyOn(picture, 'Zeichnen')
    const progadr = ['0', '1']
    const progmem = ['LOAD', 'HALT']
    const dataadr = ['20']
    const datamem = ['42']
    const stackadr = ['-2']
    const stackmem = ['7']

    picture.onDisplayUpdate(
      'DATA',
      'ADDR',
      'ALU1',
      'ALU2',
      'ALU3',
      'AC',
      'SP',
      true,
      false,
      true,
      false,
      'IR1',
      'IR2',
      'PC',
      progadr,
      progmem,
      dataadr,
      datamem,
      stackadr,
      stackmem,
      'MICRO',
      'CONTROL',
      'ADD'
    )

    expect(picture.datenWert).toBe('DATA')
    expect(picture.adressWert).toBe('ADDR')
    expect(picture.ac).toBe('AC')
    expect(picture.sp).toBe('SP')
    expect(picture.sr).toBe('Z:* N:  V:* C: ')
    expect(picture.ir1).toBe('IR1')
    expect(picture.ir2).toBe('IR2')
    expect(picture.pc).toBe('PC')
    expect(picture.progadr).toBe(progadr)
    expect(picture.progmem).toBe(progmem)
    expect(picture.dataadr).toBe(dataadr)
    expect(picture.datamem).toBe(datamem)
    expect(picture.stackadr).toBe(stackadr)
    expect(picture.stackmem).toBe(stackmem)
    expect(picture.mikroschritt).toBe('MICRO')
    expect(picture.steuerWert).toBe('CONTROL')
    expect(picture.aluOp).toBe('ADD')
    expect(redraw).toHaveBeenCalledOnce()
  })

  it('changes extended mode and redraws', (): void => {
    const picture = new CpuBildDetail()
    const redraw = vi.spyOn(picture, 'Zeichnen')

    picture.ErweitertSetzen(true)

    expect(picture.erweitert).toBe(true)
    expect(redraw).toHaveBeenCalledOnce()
  })

  it('enables or disables all execution controls', (): void => {
    const picture = new CpuBildDetail()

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
    const picture = new CpuBildDetail()

    picture.reportError('CPU-Fehler')

    expect(window.alert).toHaveBeenCalledWith('CPU-Fehler')
  })
})

describe('CpuBildEinfach', (): void => {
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
    const picture = new CpuBildEinfach()

    expect(picture.ac).toBe('0')
    expect(picture.srz).toBe(' ')
    expect(picture.srn).toBe(' ')
    expect(picture.srv).toBe(' ')
    expect(picture.src).toBe(' ')
  })

  it('stores register values and converts all flags to display markers', (): void => {
    const picture = new CpuBildEinfach()
    const redraw = vi.spyOn(picture, 'Zeichnen')
    const progadr = ['0', '1']
    const progmem = ['LOAD', 'HALT']
    const dataadr = ['20']
    const datamem = ['42']
    const stackadr = ['-2']
    const stackmem = ['7']

    picture.onDisplayUpdate(
      'DATA',
      'ADDR',
      'ALU1',
      'ALU2',
      'ALU3',
      'AC',
      'SP',
      true,
      false,
      true,
      false,
      'IR1',
      'IR2',
      'PC',
      progadr,
      progmem,
      dataadr,
      datamem,
      stackadr,
      stackmem,
      'MICRO',
      'CONTROL',
      'ADD'
    )

    expect(picture.ac).toBe('AC')
    expect(picture.sp).toBe('SP')
    expect(picture.srz).toBe('*')
    expect(picture.srn).toBe(' ')
    expect(picture.srv).toBe('*')
    expect(picture.src).toBe(' ')
    expect(picture.ir1).toBe('IR1')
    expect(picture.ir2).toBe('IR2')
    expect(picture.pc).toBe('PC')
    expect(picture.progadr).toBe(progadr)
    expect(picture.progmem).toBe(progmem)
    expect(picture.dataadr).toBe(dataadr)
    expect(picture.datamem).toBe(datamem)
    expect(picture.stackadr).toBe(stackadr)
    expect(picture.stackmem).toBe(stackmem)
    expect(redraw).toHaveBeenCalledOnce()
  })

  it('keeps the micro-step control disabled', (): void => {
    const picture = new CpuBildEinfach()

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
