import { readFileSync } from 'node:fs'
import * as path from 'node:path'

// oxlint-disable vitest/require-mock-type-parameters
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { DetailedCpuPicture, SimpleCpuPicture } from './cpu-images.js'

class FakeSvgList extends Array<FakeSvg> {
  item(index: number): FakeSvg | null {
    return this[index] ?? null
  }
}

class FakeSvg {
  style = { display: '' }
  textContent = ''
  attributes = new Map<string, string>()
  elements = new Map<string, FakeSvg>()
  children = new FakeSvgList()
  name = ''

  get lastElementChild(): FakeSvg | null {
    return this.children[this.children.length - 1] ?? null
  }

  append(...children: FakeSvg[]): void {
    this.children.push(...children)
  }

  remove(): void {
    // The parent only needs removal semantics for generated SVG memory rows.
  }

  removeAttribute(name: string): void {
    this.attributes.delete(name)
  }

  getAttribute(name: string): string | null {
    return this.attributes.get(name) ?? null
  }

  childrenOfType(name: string): FakeSvg[] {
    return this.children.filter(
      (child: FakeSvg): boolean => child.attributes.get('name') === name
    )
  }

  item(index: number): FakeSvg | null {
    return this.children[index] ?? null
  }

  private findChild(selector: string): FakeSvg | undefined {
    for (const child of this.children) {
      if (selector === child.name) {
        return child
      }
      const dataField = /^\[data-field="([^"]+)"]$/.exec(selector)
      if (dataField && child.attributes.get('data-field') === dataField[1]) {
        return child
      }
      const dataRow = /^\[data-row="([^"]+)"]$/.exec(selector)
      if (dataRow && child.attributes.get('data-row') === dataRow[1]) {
        return child
      }
      const found = child.findChild(selector)
      if (found) {
        return found
      }
    }
    return undefined
  }

  querySelector(selector: string): FakeSvg {
    let element = this.elements.get(selector)
    if (element) {
      return element
    }
    const found = this.findChild(selector)
    if (found) {
      return found
    }
    if (/^\[data-row="[^"]+"]$/.test(selector)) {
      return null as unknown as FakeSvg
    }
    element = new FakeSvg()
    this.elements.set(selector, element)
    return element
  }

  setAttribute(name: string, value: string): void {
    this.attributes.set(name, value)
  }
}

class FakeButton {
  disabled = false
}

describe('CPU SVG theme colors', (): void => {
  it('uses VS Code theme variables in both CPU illustrations', (): void => {
    for (const fileName of ['cpu-simple.svg', 'cpu-detailed.svg']) {
      const svg = readFileSync(path.resolve('../vsce/media', fileName), 'utf8')

      expect(svg).toContain('--vscode-editor-background')
      expect(svg).toContain('--vscode-editor-foreground')
    }

    const detailed = readFileSync(
      path.resolve('../vsce/media', 'cpu-detailed.svg'),
      'utf8'
    )
    expect(detailed).toContain('--vscode-charts-red')
    expect(detailed).toContain('--vscode-charts-green')
    expect(detailed).toContain('--vscode-charts-blue')
    expect(detailed).toContain('--vscode-charts-purple')
    expect(detailed).toContain('--vscode-charts-orange')
  })
})

describe('DetailedCpuPicture', (): void => {
  let svg: FakeSvg
  let buttons: Record<string, FakeButton>

  beforeEach((): void => {
    svg = new FakeSvg()
    buttons = {
      cpuausführen: new FakeButton(),
      cpuschritt: new FakeButton(),
      cpumikro: new FakeButton()
    }

    vi.spyOn(DetailedCpuPicture.prototype, 'draw').mockImplementation(() => {})
    vi.stubGlobal('SVGSVGElement', FakeSvg)
    vi.stubGlobal('HTMLButtonElement', FakeButton)
    vi.stubGlobal('window', { alert: vi.fn() })
    vi.stubGlobal('document', {
      getElementById: vi.fn((id: string): FakeSvg | FakeButton | null =>
        id === 'cpu-detailed' ? svg : (buttons[id] ?? null)
      )
    })
  })

  afterEach((): void => {
    vi.restoreAllMocks()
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

  it('uses VS Code theme colors for dynamic SVG values and rows', (): void => {
    vi.restoreAllMocks()
    vi.stubGlobal('document', {
      getElementById: vi.fn((id: string): FakeSvg | FakeButton | null =>
        id === 'cpu-detailed' ? svg : (buttons[id] ?? null)
      ),
      createElementNS: vi.fn((_namespace: string, name: string): FakeSvg => {
        const element = new FakeSvg()
        element.name = name
        return element
      })
    })
    const picture = new DetailedCpuPicture()

    picture.setData(
      'DATA',
      'ADDR',
      'ALU1',
      'ALU2',
      'ALU3',
      'AC',
      'Z: ',
      'LOAD',
      '20',
      '1',
      '0',
      ['0'],
      ['LOAD'],
      [],
      [],
      [],
      [],
      false,
      'MICRO',
      'CONTROL',
      'ADD'
    )

    expect(
      svg.querySelector('text[data-field="ir1"]').attributes.get('fill')
    ).toBe('var(--vscode-charts-orange, rgb(255, 127, 0))')
    const memoryRow = svg
      .querySelector('[data-element="memory-rows"]')
      .querySelector('[data-row="program-0"]')
    expect(memoryRow.querySelector('rect').attributes.get('stroke')).toBe(
      'var(--vscode-editor-foreground, black)'
    )
  })

  it('reports a missing SVG instead of rendering silently', (): void => {
    vi.stubGlobal('document', { getElementById: (): null => null })

    expect(() => new DetailedCpuPicture()).toThrow(
      'CPU-Darstellung nicht gefunden: cpu-detailed'
    )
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

    expect(picture.dataBus).toBe('DATA')
    expect(picture.addressBus).toBe('ADDR')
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
    expect(picture.controlBus).toBe('CONTROL')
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

    expect(picture.dataBus).toBeUndefined()
    expect(picture.addressBus).toBeUndefined()
    expect(picture.alu1).toBeUndefined()
    expect(picture.alu2).toBeUndefined()
    expect(picture.alu3).toBeUndefined()
    expect(picture.ir1).toBeUndefined()
    expect(picture.microStep).toBeUndefined()
    expect(picture.controlBus).toBeUndefined()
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
  let svg: FakeSvg
  let buttons: Record<string, FakeButton>

  beforeEach((): void => {
    svg = new FakeSvg()
    buttons = {
      cpuausführen: new FakeButton(),
      cpuschritt: new FakeButton(),
      cpumikro: new FakeButton()
    }

    vi.spyOn(SimpleCpuPicture.prototype, 'draw').mockImplementation(() => {})
    vi.stubGlobal('SVGSVGElement', FakeSvg)
    vi.stubGlobal('HTMLButtonElement', FakeButton)
    vi.stubGlobal('document', {
      getElementById: vi.fn((id: string): FakeSvg | FakeButton | null =>
        id === 'cpu-simple' ? svg : (buttons[id] ?? null)
      )
    })
  })

  afterEach((): void => {
    vi.restoreAllMocks()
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

  it('updates SVG text, clears missing values, and switches extended elements', (): void => {
    vi.restoreAllMocks()
    const picture = new SimpleCpuPicture()
    const update = {
      ac: '<42>',
      sp: '65534',
      eqflag: true,
      ltflag: false,
      ovflag: false,
      crflag: true,
      ir1: 'LOAD',
      ir2: '20',
      pc: '1',
      programAddresses: ['0', '1'],
      programMemory: ['LOAD', 'HALT'],
      dataAddresses: ['20'],
      dataMemory: ['42'],
      stackAddresses: ['65534'],
      stackMemory: ['7']
    }
    picture.setExtended(true)
    picture.onDisplayUpdate(update)
    const field = (name: string): FakeSvg =>
      svg.querySelector(`text[data-field="${name}"]`)
    expect(field('ac').textContent).toBe('<42>')
    expect(field('equal').textContent).toBe('*')
    expect(field('carry').textContent).toBe('*')
    expect(field('stack-value-0').textContent).toBe('7')
    expect(
      svg.querySelector('[data-element="extended"]').attributes.get('display')
    ).toBe('inline')
    expect(
      svg
        .querySelector('[data-element="memory-frame"]')
        .attributes.get('height')
    ).toBe('170')

    picture.onDisplayUpdate({
      ...update,
      ir1: undefined,
      programMemory: [],
      stackMemory: [],
      eqflag: false
    })
    picture.setExtended(false)
    expect(field('ir1').textContent).toBe('')
    expect(field('program-value-0').textContent).toBe('')
    expect(field('stack-value-0').textContent).toBe('')
    expect(field('equal').textContent).toBe(' ')
    expect(
      svg.querySelector('[data-element="extended"]').attributes.get('display')
    ).toBe('none')
  })
})
