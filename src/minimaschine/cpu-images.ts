/**
 * @module
 *
 * Renders detailed and simplified Minimaschine CPU visualizations as SVG.
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/CpuBilder.js
 */

import type { CpuDisplayUpdate } from './cpu.js'

const svgNamespace = 'http://www.w3.org/2000/svg'

function getButton(id: string): HTMLButtonElement {
  const button = document.getElementById(id)
  if (!(button instanceof HTMLButtonElement)) {
    throw new Error(`Schaltfläche nicht gefunden: ${id}`)
  }
  return button
}

/**
 * Shared display state and controls for CPU visualizations.
 */
abstract class CpuPicture {
  /**
   * The accumulator value shows integers in both decimal and hexadecimal
   * formats.
   *
   * In the detailed CPU view, this accumulator value is displayed in a boxed
   * text field above and to the left of the ALU-V symbol. In the simple CPU
   * view, it is displayed in the “Register” field in the third position, after
   * the instruction register and before the stack pointer.
   */
  ac: string = '0'

  /**
   * First instruction-register value.
   */
  ir1: string | undefined = '0'

  /**
   * Second instruction-register value.
   */
  ir2 = '0'

  /**
   * Program-counter value.
   */
  pc = '0'

  /**
   * Stack-pointer value.
   */
  sp = '0'

  /**
   * Whether extended CPU memory and registers are displayed.
   */
  extended = false

  /**
   * Program-memory addresses shown in the CPU view.
   */
  programAddresses = ['', '', '', '']

  /**
   * Program-memory values shown in the CPU view.
   */
  programMemory = ['', '', '', '']

  /**
   * Data-memory addresses shown in the CPU view.
   */
  dataAddresses = ['', '']

  /**
   * Data-memory values shown in the CPU view.
   */
  dataMemory = ['', '']

  /**
   * Stack-memory addresses shown in the CPU view.
   */
  stackAddresses = ['', '', '']

  /**
   * Stack-memory values shown in the CPU view.
   */
  stackMemory = ['', '', '']

  protected svg: SVGSVGElement

  constructor(id: string) {
    const svg = document.getElementById(id)
    if (!(svg instanceof SVGSVGElement)) {
      throw new Error(`CPU-Darstellung nicht gefunden: ${id}`)
    }
    this.svg = svg
  }

  protected element(name: string): SVGElement {
    const element = this.svg.querySelector<SVGElement>(
      `[data-element="${name}"]`
    )
    if (!element) {
      throw new Error(`SVG-Element nicht gefunden: ${name}`)
    }
    return element
  }

  protected field(name: string, value: string | undefined): SVGTextElement {
    const element = this.svg.querySelector<SVGTextElement>(
      `text[data-field="${name}"]`
    )
    if (!element) {
      throw new Error(`SVG-Text nicht gefunden: ${name}`)
    }
    element.textContent = value ?? ''
    return element
  }

  protected showExtended(): void {
    this.element('extended').setAttribute(
      'display',
      this.extended ? 'inline' : 'none'
    )
  }

  /**
   * Shows or hides this CPU visualization.
   */
  setVisible(visible: boolean): void {
    this.svg.style.display = visible ? 'block' : 'none'
  }

  /**
   * Updates the SVG to reflect the current display state.
   */
  abstract draw(): void

  /**
   * Reports a CPU runtime error.
   */
  reportError(text: string): void {
    window.alert(text)
  }

  /**
   * Changes the extended-mode display and updates the SVG.
   */
  setExtended(extended: boolean): void {
    this.extended = extended
    this.draw()
  }

  /**
   * Enables or disables the CPU execution controls.
   */
  setExecutionControlsEnabled(enabled: boolean): void {
    getButton('cpuausführen').disabled = !enabled
    getButton('cpuschritt').disabled = !enabled
    getButton('cpumikro').disabled = !enabled
  }
}

/**
 * Displays the detailed CPU datapath, buses, registers, and memory windows.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L38|Original JavaScript source}
 */
export class DetailedCpuPicture extends CpuPicture {
  /**
   * The value of the memory cell displayed on the data bus.
   *
   * The data bus is shown as a red line in the top third of the image,
   * connecting the memory to the processor.
   *
   * In the `fetch_operator` microstep, the value of the memory cell containing
   * the operator opcode are retrieved. In the `fetch_operand` microstep, the
   * value of the operand is fetched.
   */
  dataBus?: string

  /**
   * The value shown on the address bus.
   *
   * The address bus, shown as a blue line in the lower third of the image,
   * connects the memory to the processor, as do all buses. The green-colored
   * control bus lies below the address bus.
   */
  addressBus?: string

  /**
   * The value shown on the control bus.
   *
   * As is the case with all buses, the control bus (shown as a green line in
   * the lower third of the image) connects the memory to the processor. The
   * blue address bus is located above the control bus.
   */
  controlBus?: string

  /**
   * First ALU operand displayed in the detailed view.
   */
  alu1?: string = '0'

  /**
   * Second ALU operand displayed in the detailed view.
   */
  alu2?: string = '0'

  /**
   * Third ALU operand or result displayed in the detailed view.
   */
  alu3?: string = '0'

  /**
   * Status-register text displayed in the detailed view.
   */
  sr = 'Z:  N:  V:  C:'

  /**
   * Name of the current micro-step.
   */
  microStep: string | undefined

  /**
   * Symbol for the current ALU operation.
   */
  aluOp: string | undefined

  constructor() {
    super('cpu-detailed')
  }

  /**
   * Receives a CPU observer update and converts flags to display text.
   */
  onDisplayUpdate(update: CpuDisplayUpdate): void {
    this.setData(
      update.dataValue,
      update.addressValue,
      update.alu1,
      update.alu2,
      update.alu3,
      update.ac,
      'Z:' +
        (update.eqflag ? '*' : ' ') +
        ' N:' +
        (update.ltflag ? '*' : ' ') +
        ' V:' +
        (update.ovflag ? '*' : ' ') +
        ' C:' +
        (update.crflag ? '*' : ' '),
      update.ir1,
      update.ir2,
      update.pc,
      update.sp,
      update.programAddresses,
      update.programMemory,
      update.dataAddresses,
      update.dataMemory,
      update.stackAddresses,
      update.stackMemory,
      this.extended,
      update.microStep,
      update.controlBusDisplay,
      update.aluOp
    )
  }

  /**
   * Stores a machine snapshot and updates the detailed CPU diagram.
   */
  setData(
    dataValue: string | undefined,
    addressValue: string | undefined,
    alu1: string | undefined,
    alu2: string | undefined,
    alu3: string | undefined,
    ac: string,
    sr: string,
    ir1: string | undefined,
    ir2: string,
    pc: string,
    sp: string,
    programAddresses: string[],
    programMemory: string[],
    dataAddresses: string[],
    dataMemory: string[],
    stackAddresses: string[],
    stackMemory: string[],
    extended: boolean,
    microStep: string | undefined,
    controlBusDisplay: string | undefined,
    aluOp: string | undefined
  ): void {
    this.dataBus = dataValue
    this.addressBus = addressValue
    this.alu1 = alu1
    this.alu2 = alu2
    this.alu3 = alu3
    this.ac = ac
    this.sr = sr
    this.ir1 = ir1
    this.ir2 = ir2
    this.pc = pc
    this.sp = sp
    this.programAddresses = programAddresses
    this.programMemory = programMemory
    this.dataAddresses = dataAddresses
    this.dataMemory = dataMemory
    this.stackAddresses = stackAddresses
    this.stackMemory = stackMemory
    this.extended = extended
    this.microStep = microStep
    this.controlBus = controlBusDisplay
    this.aluOp = aluOp
    this.draw()
  }

  private drawMemory(): void {
    const rows = this.element('memory-rows')
    const dots = this.element('memory-dots')
    const activeRows = new Set<string>()
    let dotCount = 0

    const addRow = (
      kind: string,
      index: number,
      y: number,
      address: string | undefined,
      value: string | undefined
    ): void => {
      const key = `${kind}-${index}`
      activeRows.add(key)
      let row = rows.querySelector<SVGGElement>(`[data-row="${key}"]`)
      if (!row) {
        row = document.createElementNS(svgNamespace, 'g')
        row.setAttribute('data-row', key)
        const rect = document.createElementNS(svgNamespace, 'rect')
        rect.setAttribute('x', '500')
        rect.setAttribute('width', '80')
        rect.setAttribute('height', '20')
        rect.setAttribute('fill', 'none')
        rect.setAttribute('stroke', 'var(--vscode-editor-foreground, black)')
        const addressText = document.createElementNS(svgNamespace, 'text')
        addressText.setAttribute('data-field', `${kind}-address-${index}`)
        addressText.setAttribute('x', '435')
        const valueText = document.createElementNS(svgNamespace, 'text')
        valueText.setAttribute('data-field', `${kind}-value-${index}`)
        valueText.setAttribute('x', '505')
        row.append(rect, addressText, valueText)
        rows.append(row)
      }
      const rect = row.querySelector('rect')
      const addressText = row.querySelector<SVGTextElement>(
        `text[data-field="${kind}-address-${index}"]`
      )
      const valueText = row.querySelector<SVGTextElement>(
        `text[data-field="${kind}-value-${index}"]`
      )
      if (!rect || !addressText || !valueText) {
        throw new Error(`SVG-Speicherzeile ungültig: ${key}`)
      }
      row.removeAttribute('display')
      rect.setAttribute('y', String(y))
      addressText.setAttribute('y', String(y + 15))
      addressText.textContent = address ?? ''
      valueText.setAttribute('y', String(y + 15))
      valueText.textContent = value ?? ''
    }
    const addDots = (y: number): void => {
      let text = dots.children.item(dotCount)
      if (!text) {
        text = document.createElementNS(svgNamespace, 'text')
        text.setAttribute('x', '510')
        text.textContent = '. . .'
        dots.append(text)
      }
      text.setAttribute('y', String(y))
      dotCount++
    }

    this.programMemory.forEach((value, i): void =>
      addRow('program', i, 85 + i * 20, this.programAddresses[i], value)
    )
    const dataStart = this.extended
      ? 200 +
        (20 * (this.programMemory.length - this.stackMemory.length)) / 2 -
        (20 * this.dataMemory.length) / 2
      : 315 - 20 * this.dataMemory.length
    this.dataMemory.forEach((value, i): void =>
      addRow('data', i, dataStart + i * 20, this.dataAddresses[i], value)
    )
    if (this.extended) {
      this.stackMemory.forEach((value, i): void =>
        addRow(
          'stack',
          i,
          315 - 20 * this.stackMemory.length + i * 20,
          this.stackAddresses[i],
          value
        )
      )
      addDots(
        200 +
          (20 * (this.programMemory.length - this.stackMemory.length)) / 4 -
          60 +
          5 +
          (this.programMemory.length * 20 - (20 * this.dataMemory.length) / 2) /
            2
      )
      addDots(
        260 +
          (20 * (this.programMemory.length - this.stackMemory.length)) / 4 +
          (20 * this.dataMemory.length) / 4 -
          (20 * this.stackMemory.length) / 2
      )
    } else {
      addDots(220)
    }
    for (const row of Array.from(rows.children)) {
      if (!activeRows.has(row.getAttribute('data-row') ?? '')) {
        row.remove()
      }
    }
    while (dots.children.length > dotCount) {
      dots.lastElementChild?.remove()
    }
  }

  /**
   * Updates the detailed SVG and its associated memory windows.
   */
  draw(): void {
    this.field('data-bus', this.dataBus)
    this.field('address-bus', this.addressBus)
    this.field('control-bus', this.controlBus)
    this.field(
      'micro-step',
      this.microStep === undefined
        ? undefined
        : `Mikroschritt: ${this.microStep}`
    )
    this.field('ac', this.ac)
    this.field('ir1', this.ir1).setAttribute(
      'fill',
      this.ir1 !== undefined && !/^[0-9]/.test(this.ir1)
        ? 'var(--vscode-charts-orange, rgb(255, 127, 0))'
        : 'var(--vscode-editor-foreground, black)'
    )
    this.field('ir2', this.ir2)
    this.field('pc', this.pc)
    this.field('sp', this.sp)
    this.field('sr', this.sr)
    this.field('alu1', this.alu1)
    this.field('alu2', this.alu2)
    this.field('alu3', this.alu3)
    this.field('alu-op', this.aluOp)
    this.showExtended()
    this.drawMemory()
  }
}

/**
 * Displays a compact CPU view with registers, flags, and nearby memory.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L568|Original JavaScript source}
 */
export class SimpleCpuPicture extends CpuPicture {
  /**
   * Equal-status flag marker.
   */
  equalFlagMarker = ' '

  /**
   * Less-than status flag marker.
   */
  lessThanFlagMarker = ' '

  /**
   * Overflow-status flag marker.
   */
  overflowFlagMarker = ' '

  /**
   * Carry-status flag marker.
   */
  carryFlagMarker = ' '

  constructor() {
    super('cpu-simple')
  }

  /**
   * Receives a CPU observer update and forwards the values to the simple view.
   */
  onDisplayUpdate(update: CpuDisplayUpdate): void {
    this.setData(
      update.dataValue,
      update.addressValue,
      update.alu1,
      update.alu2,
      update.alu3,
      update.ac,
      update.eqflag,
      update.ltflag,
      update.ovflag,
      update.crflag,
      update.ir1,
      update.ir2,
      update.pc,
      update.sp,
      update.programAddresses,
      update.programMemory,
      update.dataAddresses,
      update.dataMemory,
      update.stackAddresses,
      update.stackMemory,
      this.extended,
      update.microStep,
      update.controlBusDisplay,
      update.aluOp
    )
  }

  /**
   * Stores a machine snapshot and updates the compact CPU view.
   */
  setData(
    _dataValue: string | undefined,
    _addressValue: string | undefined,
    _alu1: string | undefined,
    _alu2: string | undefined,
    _alu3: string | undefined,
    ac: string,
    eqflag: boolean,
    ltflag: boolean,
    ovflag: boolean,
    crflag: boolean,
    ir1: string | undefined,
    ir2: string,
    pc: string,
    sp: string,
    programAddresses: string[],
    programMemory: string[],
    dataAddresses: string[],
    dataMemory: string[],
    stackAddresses: string[],
    stackMemory: string[],
    extended: boolean,
    _microStep: string | undefined,
    _controlBusDisplay: string | undefined,
    _aluOp: string | undefined
  ): void {
    this.ac = ac
    this.equalFlagMarker = eqflag ? '*' : ' '
    this.lessThanFlagMarker = ltflag ? '*' : ' '
    this.overflowFlagMarker = ovflag ? '*' : ' '
    this.carryFlagMarker = crflag ? '*' : ' '
    this.ir1 = ir1
    this.ir2 = ir2
    this.pc = pc
    this.sp = sp
    this.programAddresses = programAddresses
    this.programMemory = programMemory
    this.dataAddresses = dataAddresses
    this.dataMemory = dataMemory
    this.stackAddresses = stackAddresses
    this.stackMemory = stackMemory
    this.extended = extended
    this.draw()
  }

  /**
   * Updates registers, status flags, and the nearby memory values.
   */
  draw(): void {
    this.field('pc', this.pc)
    this.field('ir1', this.ir1)
    this.field('ir2', this.ir2)
    this.field('ac', this.ac)
    this.field('sp', this.sp)
    this.field('equal', this.equalFlagMarker)
    this.field('less', this.lessThanFlagMarker)
    this.field('overflow', this.overflowFlagMarker)
    this.field('carry', this.carryFlagMarker)
    for (let i = 0; i < 2; i++) {
      this.field(`program-address-${i}`, this.programAddresses[i])
      this.field(`program-value-${i}`, this.programMemory[i])
      this.field(`stack-address-${i}`, this.stackAddresses[i])
      this.field(`stack-value-${i}`, this.stackMemory[i])
    }
    this.field('data-address-0', this.dataAddresses[0])
    this.field('data-value-0', this.dataMemory[0])
    this.element('register-frame').setAttribute(
      'height',
      this.extended ? '150' : '120'
    )
    this.element('memory-frame').setAttribute(
      'height',
      this.extended ? '170' : '120'
    )
    this.showExtended()
  }

  /**
   * Updates controls and keeps the micro-step button disabled in this view.
   */
  setExecutionControlsEnabled(enabled: boolean): void {
    super.setExecutionControlsEnabled(enabled)
    getButton('cpumikro').disabled = true
  }
}
