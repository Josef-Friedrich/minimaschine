/**
 * @module
 *
 * Renders detailed and simplified Minimaschine CPU visualizations on canvas.
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/CpuBilder.js
 */

/**
 * Returns a required CPU control button or throws when it is missing.
 *
 * @param id - DOM identifier of the CPU control button.
 *
 * @returns The matching HTML button element.
 */
function getButton(id: string): HTMLButtonElement {
  const button = document.getElementById(id)
  if (!(button instanceof HTMLButtonElement)) {
    throw new Error(`Schaltfläche nicht gefunden: ${id}`)
  }
  return button
}

/**
 * Shared canvas, display state, and controls for CPU visualizations.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBild.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L4|Original Javascript source code}
 */
abstract class CpuPicture {
  /**
   * Accumulator value displayed in the CPU view.
   */
  declare ac: string

  /**
   * First instruction-register value.
   */
  declare ir1: string

  /**
   * Second instruction-register value.
   */
  declare ir2: string

  /**
   * Program-counter value.
   */
  declare pc: string

  /**
   * Stack-pointer value.
   */
  declare sp: string

  /**
   * Whether extended CPU memory and registers are displayed.
   */
  declare extended: boolean

  /**
   * Program-memory addresses shown in the CPU view.
   */
  declare programAddresses: string[]

  /**
   * Program-memory values shown in the CPU view.
   */
  declare programMemory: string[]

  /**
   * Data-memory addresses shown in the CPU view.
   */
  declare dataAddresses: string[]

  /**
   * Data-memory values shown in the CPU view.
   */
  declare dataMemory: string[]

  /**
   * Stack-memory addresses shown in the CPU view.
   */
  declare stackAddresses: string[]

  /**
   * Stack-memory values shown in the CPU view.
   */
  declare stackMemory: string[]

  /**
   * Canvas element used to render the CPU view.
   */
  declare canvas: HTMLCanvasElement

  /**
   * Two-dimensional drawing context for the CPU view.
   */
  declare ctx: CanvasRenderingContext2D

  /**
   * Initializes the canvas and its drawing context.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBild.java#L42|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L5|Original Javascript source code}
   */
  constructor() {
    this.ac = '0'
    this.ir1 = '0'
    this.ir2 = '0'
    this.pc = '0'
    this.sp = '0'
    this.extended = false
    this.programAddresses = ['', '', '', '']
    this.programMemory = ['', '', '', '']
    this.dataAddresses = ['', '']
    this.dataMemory = ['', '']
    this.stackAddresses = ['', '', '']
    this.stackMemory = ['', '', '']
    const canvas = document.getElementById('cpubild')
    if (!(canvas instanceof HTMLCanvasElement)) {
      throw new Error('CPU-Zeichenfläche nicht gefunden')
    }
    const context = canvas.getContext('2d')
    if (!context) {
      throw new Error('2D-Zeichenkontext ist nicht verfügbar')
    }
    this.canvas = canvas
    this.ctx = context
  }

  /**
   * Draws the current CPU state; implemented by each visualization.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBild.java#L131|Original Java source code}
   */
  abstract draw(): void

  /**
   * Shows a CPU runtime error in the webview.
   *
   * @param text - Error message to display.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuAnzeige2.java#L148|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L22|Original Javascript source code}
   */
  reportError(text: string): void {
    window.alert(text)
  }

  /**
   * Changes the extended-mode display and redraws the CPU.
   *
   * @param extended - Whether extended mode should be enabled.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L26|Original Javascript source code}
   */
  setExtended(extended: boolean): void {
    this.extended = extended
    this.draw()
  }

  /**
   * Enables or disables the CPU execution controls.
   *
   * @param enabled - Whether CPU execution controls should be enabled.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuAnzeige2.java#L153|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L31|Original Javascript source code}
   */
  setExecutionControlsEnabled(enabled: boolean): void {
    getButton('cpuausführen').disabled = !enabled
    getButton('cpuschritt').disabled = !enabled
    getButton('cpumikro').disabled = !enabled
  }
}

/**
 * Draws the detailed CPU datapath, buses, registers, and memory windows.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBild.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L38|Original Javascript source code}
 */
export class DetailedCpuPicture extends CpuPicture {
  /**
   * Accumulator value displayed in the detailed view.
   */
  declare ac: string

  /**
   * First instruction-register value.
   */
  declare ir1: string

  /**
   * Second instruction-register value.
   */
  declare ir2: string

  /**
   * Program-counter value.
   */
  declare pc: string

  /**
   * Stack-pointer value.
   */
  declare sp: string

  /**
   * Whether extended CPU memory and registers are displayed.
   */
  declare extended: boolean

  /**
   * Program-memory addresses shown in the detailed view.
   */
  declare programAddresses: string[]

  /**
   * Program-memory values shown in the detailed view.
   */
  declare programMemory: string[]

  /**
   * Data-memory addresses shown in the detailed view.
   */
  declare dataAddresses: string[]

  /**
   * Data-memory values shown in the detailed view.
   */
  declare dataMemory: string[]

  /**
   * Stack-memory addresses shown in the detailed view.
   */
  declare stackAddresses: string[]

  /**
   * Stack-memory values shown in the detailed view.
   */
  declare stackMemory: string[]

  /**
   * Canvas element used to render the detailed view.
   */
  declare canvas: HTMLCanvasElement

  /**
   * Two-dimensional drawing context for the detailed view.
   */
  declare ctx: CanvasRenderingContext2D

  /**
   * Width of the detailed CPU diagram.
   */
  declare cpuWidth: number

  /**
   * Height of the detailed CPU diagram.
   */
  declare cpuHeight: number

  /**
   * Width of the detailed memory panel.
   */
  declare memoryWidth: number

  /**
   * Height of the detailed memory panel.
   */
  declare memoryHeight: number

  /**
   * Width of individual boxes in the detailed view.
   */
  declare boxWidth: number

  /**
   * Height of individual boxes in the detailed view.
   */
  declare boxHeight: number

  /**
   * Horizontal offsets used to draw the ALU diagram.
   */
  declare xCoordinates: number[]

  /**
   * Vertical offsets used to draw the ALU diagram.
   */
  declare yCoordinates: number[]

  /**
   * Value shown on the data bus.
   */
  declare dataValue: string

  /**
   * Value shown on the address bus.
   */
  declare addressValue: string

  /**
   * Value shown on the control bus.
   */
  declare controlValue: string

  /**
   * First ALU operand displayed in the detailed view.
   */
  declare alu1: string

  /**
   * Second ALU operand displayed in the detailed view.
   */
  declare alu2: string

  /**
   * Third ALU operand or result displayed in the detailed view.
   */
  declare alu3: string

  /**
   * Status-register text displayed in the detailed view.
   */
  declare sr: string

  /**
   * Name of the current micro-step.
   */
  declare microStep: string

  /**
   * Symbol for the current ALU operation.
   */
  declare aluOp: string

  /**
   * Initializes the detailed CPU diagram's dimensions and display values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L39|Original Javascript source code}
   */
  constructor() {
    super()
    this.cpuWidth = 380
    this.cpuHeight = 180
    this.memoryWidth = 160
    this.memoryHeight = 240
    this.boxWidth = 80
    this.boxHeight = 20
    this.xCoordinates = [0, 40, 80, 120, 80, 60, 40]
    this.yCoordinates = [0, 60, 60, 0, 0, 30, 0]
    this.dataValue = ''
    this.addressValue = ''
    this.controlValue = ''
    this.alu1 = '0'
    this.alu2 = '0'
    this.alu3 = '0'
    this.sr = 'Z:  N:  V:  C:'
    this.microStep = ''
    this.aluOp = ''
  }

  // Hilfsmethoden CPU-Beobachter; eventuell woanders hin!

  /**
   * Receives a CPU observer update and converts flags to display text.
   *
   * @param dataValue - Value shown on the data bus.
   * @param addressValue - Value shown on the address bus.
   * @param alu1 - First ALU operand to display.
   * @param alu2 - Second ALU operand to display.
   * @param alu3 - Third ALU operand or result to display.
   * @param ac - Accumulator value to display.
   * @param sp - Stack-pointer value to display.
   * @param eqflag - Whether the equal status flag is set.
   * @param ltflag - Whether the less-than status flag is set.
   * @param ovflag - Whether the overflow status flag is set.
   * @param crflag - Whether the carry status flag is set.
   * @param ir1 - First instruction-register value to display.
   * @param ir2 - Second instruction-register value to display.
   * @param pc - Program-counter value to display.
   * @param programAddresses - Program-memory addresses to display.
   * @param programMemory - Program-memory values to display.
   * @param dataAddresses - Data-memory addresses to display.
   * @param dataMemory - Data-memory values to display.
   * @param stackAddresses - Stack-memory addresses to display.
   * @param stackMemory - Stack-memory values to display.
   * @param microStep - Name of the current micro-step.
   * @param controlBusDisplay - Control-bus activity label.
   * @param aluOp - Symbol for the current ALU operation.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuAnzeige2.java#L72|Original Java source code}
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
    ir1: string,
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
  ): void {
    this.setData(
      dataValue,
      addressValue,
      alu1,
      alu2,
      alu3,
      ac,
      'Z:' +
        (eqflag ? '*' : ' ') +
        ' N:' +
        (ltflag ? '*' : ' ') +
        ' V:' +
        (ovflag ? '*' : ' ') +
        ' C:' +
        (crflag ? '*' : ' '),
      ir1,
      ir2,
      pc,
      sp,
      programAddresses,
      programMemory,
      dataAddresses,
      dataMemory,
      stackAddresses,
      stackMemory,
      this.extended,
      microStep,
      controlBusDisplay,
      aluOp
    )
  }

  /**
   * Stores a machine snapshot and redraws the detailed CPU diagram.
   *
   * @param dataValue - Value shown on the data bus.
   * @param addressValue - Value shown on the address bus.
   * @param alu1 - First ALU operand to display.
   * @param alu2 - Second ALU operand to display.
   * @param alu3 - Third ALU operand or result to display.
   * @param ac - Accumulator value to display.
   * @param sr - Formatted status-register text to display.
   * @param ir1 - First instruction-register value to display.
   * @param ir2 - Second instruction-register value to display.
   * @param pc - Program-counter value to display.
   * @param sp - Stack-pointer value to display.
   * @param programAddresses - Program-memory addresses to display.
   * @param programMemory - Program-memory values to display.
   * @param dataAddresses - Data-memory addresses to display.
   * @param dataMemory - Data-memory values to display.
   * @param stackAddresses - Stack-memory addresses to display.
   * @param stackMemory - Stack-memory values to display.
   * @param extended - Whether extended mode is enabled.
   * @param microStep - Name of the current micro-step.
   * @param controlBusDisplay - Control-bus activity label.
   * @param aluOp - Symbol for the current ALU operation.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBild.java#L68|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L118|Original Javascript source code}
   */
  setData(
    dataValue: string,
    addressValue: string,
    alu1: string,
    alu2: string,
    alu3: string,
    ac: string,
    sr: string,
    ir1: string,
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
    microStep: string,
    controlBusDisplay: string,
    aluOp: string
  ): void {
    this.dataValue = dataValue
    this.addressValue = addressValue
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
    this.controlValue = controlBusDisplay
    this.microStep = microStep
    this.aluOp = aluOp
    this.draw()
  }

  /**
   * Draws the detailed CPU state and its associated memory windows.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBild.java#L131|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L165|Original Javascript source code}
   */
  draw(): void {
    const width = this.canvas.width
    const height = this.canvas.height
    this.ctx.clearRect(0, 0, width, height)
    this.ctx.fillStyle = `rgb(243, 243, 243)`
    this.ctx.fillRect(0, 0, width, height)
    this.ctx.strokeRect(0, 0, width, height)

    this.ctx.strokeStyle = 'red'
    this.ctx.fillStyle = 'red'
    this.ctx.lineWidth = 2
    this.ctx.beginPath()
    this.ctx.moveTo(10, this.boxHeight + 10)
    this.ctx.lineTo(width - 10, this.boxHeight + 10)
    this.ctx.moveTo(190, this.boxHeight + 10)
    this.ctx.lineTo(190, height / 2 - this.cpuHeight / 2 - 1)
    this.ctx.moveTo(width - 90, this.boxHeight + 10)
    this.ctx.lineTo(width - 90, height / 2 - this.memoryHeight / 2 - 1)
    this.ctx.closePath()
    this.ctx.stroke()

    this.ctx.fillText('Datenbus', 15, this.boxHeight)
    if (this.dataValue != '') {
      this.ctx.fillText(this.dataValue, this.cpuWidth - 10, this.boxHeight)
    }

    this.ctx.fillStyle = 'black'
    this.ctx.strokeStyle = 'black'
    this.ctx.lineWidth = 1
    if (this.microStep != '') {
      this.ctx.fillText(
        'Mikroschritt: ' + this.microStep,
        200,
        (this.boxHeight + height / 2 - this.cpuHeight / 2) / 2 + 10
      )
    }

    this.ctx.strokeRect(
      10,
      height / 2 - this.cpuHeight / 2,
      this.cpuWidth,
      this.cpuHeight
    )
    this.ctx.strokeRect(
      20,
      height / 2 - this.cpuHeight / 2 + this.boxHeight + 10,
      this.boxWidth,
      this.boxHeight
    )
    this.ctx.fillText(
      this.ac,
      25,
      height / 2 - this.cpuHeight / 2 + this.boxHeight * 2 + 5
    )
    this.ctx.strokeRect(
      this.cpuWidth - 2 * this.boxWidth,
      height / 2 - this.cpuHeight / 2 + this.boxHeight + 10,
      this.boxWidth,
      this.boxHeight
    )
    if (this.ir1 != '' && this.ir1[0] >= '0' && this.ir1[0] <= '9') {
      this.ctx.fillText(
        this.ir1,
        this.cpuWidth - 2 * this.boxWidth + 5,
        height / 2 - this.cpuHeight / 2 + this.boxHeight * 2 + 5
      )
    } else {
      this.ctx.fillStyle = `rgb(255, 127, 0)`
      this.ctx.fillText(
        this.ir1,
        this.cpuWidth - 2 * this.boxWidth + 5,
        height / 2 - this.cpuHeight / 2 + this.boxHeight * 2 + 5
      )
      this.ctx.fillStyle = 'black'
    }
    this.ctx.strokeRect(
      this.cpuWidth - this.boxWidth,
      height / 2 - this.cpuHeight / 2 + this.boxHeight + 10,
      this.boxWidth,
      this.boxHeight
    )
    this.ctx.fillText(
      this.ir2,
      this.cpuWidth - this.boxWidth + 5,
      height / 2 - this.cpuHeight / 2 + this.boxHeight * 2 + 5
    )
    this.ctx.strokeRect(
      this.cpuWidth - 2 * this.boxWidth,
      height / 2 - this.cpuHeight / 2 + 3 * this.boxHeight + 30,
      this.boxWidth,
      this.boxHeight
    )
    this.ctx.fillText(
      this.pc,
      this.cpuWidth - 2 * this.boxWidth + 5,
      height / 2 - this.cpuHeight / 2 + 4 * this.boxHeight + 25
    )
    if (this.extended) {
      this.ctx.strokeRect(
        this.cpuWidth - 2 * this.boxWidth,
        height / 2 - this.cpuHeight / 2 + 5 * this.boxHeight + 50,
        this.boxWidth,
        this.boxHeight
      )
      this.ctx.fillText(
        this.sp,
        this.cpuWidth - 2 * this.boxWidth + 5,
        height / 2 - this.cpuHeight / 2 + 6 * this.boxHeight + 45
      )
    }

    this.ctx.beginPath()
    this.ctx.moveTo(
      this.xCoordinates[0] + 40,
      this.yCoordinates[0] +
        height / 2 -
        this.cpuHeight / 2 +
        2 * this.boxHeight +
        20
    )
    for (let i = 1; i < this.xCoordinates.length; i++) {
      this.ctx.lineTo(
        this.xCoordinates[i] + 40,
        this.yCoordinates[i] +
          height / 2 -
          this.cpuHeight / 2 +
          2 * this.boxHeight +
          20
      )
    }
    this.ctx.closePath()
    this.ctx.stroke()
    this.ctx.strokeRect(
      20,
      height / 2 + this.cpuHeight / 2 - (this.boxHeight + 10),
      this.boxWidth + 20,
      this.boxHeight
    )
    this.ctx.fillText(this.sr, 25, height / 2 + this.cpuHeight / 2 - 15)

    this.ctx.fillStyle = 'magenta'
    this.ctx.strokeStyle = 'magenta'
    this.ctx.fillText(
      this.alu1,
      40 + this.xCoordinates[1] / 4,
      height / 2 - this.cpuHeight / 2 + 3 * this.boxHeight + 15
    )
    this.ctx.fillText(
      this.alu2,
      40 + this.xCoordinates[4],
      height / 2 - this.cpuHeight / 2 + 3 * this.boxHeight + 15
    )
    this.ctx.fillText(
      this.alu3,
      40 + this.xCoordinates[1],
      height / 2 -
        this.cpuHeight / 2 +
        2 * this.boxHeight +
        this.yCoordinates[1] +
        15
    )

    if (this.aluOp != '') {
      this.ctx.fillStyle = `rgb(255, 127, 0)`
      const length = (this.xCoordinates[2] - this.xCoordinates[1]) / 4
      const xStart = 40 + this.xCoordinates[1] + (length * 3) / 2
      const yStart = height / 2 - this.cpuHeight / 2 + 2 * this.boxHeight + 20
      this.ctx.fillText(this.aluOp, xStart, yStart + length)
    }

    this.ctx.fillStyle = 'black'
    this.ctx.strokeStyle = 'black'
    this.ctx.strokeRect(
      width - (this.memoryWidth + 10),
      height / 2 - this.memoryHeight / 2,
      this.memoryWidth,
      this.memoryHeight
    )
    for (let i = 0; i < this.programMemory.length; i++) {
      this.ctx.strokeRect(
        width - (this.boxWidth + 20),
        height / 2 - this.memoryHeight / 2 + 5 + i * this.boxHeight,
        this.boxWidth,
        this.boxHeight
      )
      this.ctx.fillText(
        this.programMemory[i],
        width - (this.boxWidth + 15),
        height / 2 - this.memoryHeight / 2 + this.boxHeight + i * this.boxHeight
      )
    }

    if (this.extended) {
      for (let i = 0; i < this.dataMemory.length; i++) {
        this.ctx.strokeRect(
          width - (this.boxWidth + 20),
          height / 2 +
            (this.boxHeight *
              (this.programMemory.length - this.stackMemory.length)) /
              2 -
            (this.boxHeight * this.dataMemory.length) / 2 +
            i * this.boxHeight,
          this.boxWidth,
          this.boxHeight
        )
        this.ctx.fillText(
          this.dataMemory[i],
          width - (this.boxWidth + 15),
          height / 2 +
            (this.boxHeight *
              (this.programMemory.length - this.stackMemory.length)) /
              2 -
            (this.boxHeight * this.dataMemory.length) / 2 +
            this.boxHeight -
            5 +
            i * this.boxHeight
        )
      }
      this.ctx.fillText(
        '. . .',
        width - (this.boxWidth + 10),
        height / 2 +
          (this.boxHeight *
            (this.programMemory.length - this.stackMemory.length)) /
            4 -
          this.memoryHeight / 4 +
          5 +
          (this.programMemory.length * this.boxHeight -
            (this.boxHeight * this.dataMemory.length) / 2) /
            2
      )
      this.ctx.fillText(
        '. . .',
        width - (this.boxWidth + 10),
        height / 2 +
          this.memoryHeight / 4 +
          (this.boxHeight *
            (this.programMemory.length - this.stackMemory.length)) /
            4 +
          (this.boxHeight * this.dataMemory.length) / 4 -
          (this.boxHeight * this.stackMemory.length) / 2
      )
      for (let i = 0; i < this.stackMemory.length; i++) {
        this.ctx.strokeRect(
          width - (this.boxWidth + 20),
          height / 2 +
            this.memoryHeight / 2 -
            this.boxHeight * this.stackMemory.length -
            5 +
            i * this.boxHeight,
          this.boxWidth,
          this.boxHeight
        )
        this.ctx.fillText(
          this.stackMemory[i],
          width - (this.boxWidth + 15),
          height / 2 +
            this.memoryHeight / 2 -
            this.boxHeight * this.stackMemory.length +
            this.boxHeight -
            10 +
            i * this.boxHeight
        )
      }
    } else {
      for (let i = 0; i < this.dataMemory.length; i++) {
        this.ctx.strokeRect(
          width - (this.boxWidth + 20),
          height / 2 +
            this.memoryHeight / 2 -
            this.boxHeight * this.dataMemory.length -
            5 +
            i * this.boxHeight,
          this.boxWidth,
          this.boxHeight
        )
        this.ctx.fillText(
          this.dataMemory[i],
          width - (this.boxWidth + 15),
          height / 2 +
            this.memoryHeight / 2 -
            this.boxHeight * this.dataMemory.length +
            this.boxHeight -
            10 +
            i * this.boxHeight
        )
      }
      // drawRect (width - 100, height / 2 + memoryHeight / 2 - 25, 80, 20);
      //this.ctx.drawRect (width - 100, height / 2 + memoryHeight / 2 - 45, 80, 20);
      this.ctx.fillText(
        '. . .',
        width - (this.boxWidth + 10),
        height / 2 + this.boxHeight
      )
    }

    this.ctx.strokeStyle = `rgb(0, 200, 0)`
    this.ctx.fillStyle = `rgb(0, 200, 0)`
    this.ctx.lineWidth = 2
    this.ctx.beginPath()
    this.ctx.moveTo(10, height - 30)
    this.ctx.lineTo(width - 10, height - 30)
    this.ctx.moveTo(200, height - 30)
    this.ctx.lineTo(200, height / 2 + this.cpuHeight / 2 + 1)
    this.ctx.moveTo(width - 80, height - 30)
    this.ctx.lineTo(width - 80, height / 2 + this.memoryHeight / 2 + 1)
    this.ctx.closePath()
    this.ctx.stroke()
    this.ctx.fillText('Steuerbus', 15, height - 40)
    if (this.controlValue != '') {
      this.ctx.fillText(this.controlValue, this.cpuWidth - 10, height - 40)
    }

    this.ctx.strokeStyle = 'blue'
    this.ctx.fillStyle = 'blue'
    this.ctx.lineWidth = 2
    this.ctx.beginPath()
    this.ctx.moveTo(10, height - 60)
    this.ctx.lineTo(width - 10, height - 60)
    this.ctx.moveTo(190, height - 60)
    this.ctx.lineTo(190, height / 2 + this.cpuHeight / 2 + 1)
    this.ctx.moveTo(width - 90, height - 60)
    this.ctx.lineTo(width - 90, height / 2 + this.memoryHeight / 2 + 1)
    this.ctx.closePath()
    this.ctx.stroke()
    this.ctx.fillText('Adressbus', 15, height - 70)
    if (this.addressValue != '') {
      this.ctx.fillText(this.addressValue, this.cpuWidth - 10, height - 70)
    }

    this.ctx.strokeStyle = 'black'
    this.ctx.fillStyle = 'black'
    this.ctx.fillText(
      'Akkumulator',
      25,
      height / 2 - this.cpuHeight / 2 + this.boxHeight
    )
    this.ctx.fillText(
      'Status',
      25,
      height / 2 + this.cpuHeight / 2 - (this.boxHeight + 20)
    )
    this.ctx.fillText(
      'Befehlsregister',
      this.cpuWidth - 2 * this.boxWidth + 5,
      height / 2 - this.cpuHeight / 2 + this.boxHeight
    )
    this.ctx.fillText(
      'Programmzähler',
      this.cpuWidth - 2 * this.boxWidth + 5,
      height / 2 - this.cpuHeight / 2 + 3 * this.boxHeight + 20
    )
    if (this.extended) {
      this.ctx.fillText(
        'Stackpointer',
        this.cpuWidth - 2 * this.boxWidth + 5,
        height / 2 - this.cpuHeight / 2 + 5 * this.boxHeight + 40
      )
    }
    for (let i = 0; i < this.programMemory.length; i++) {
      this.ctx.fillText(
        this.programAddresses[i],
        width - (this.memoryWidth + 5),
        height / 2 - this.memoryHeight / 2 + this.boxHeight + i * this.boxHeight
      )
    }
    if (this.extended) {
      for (let i = 0; i < this.dataMemory.length; i++) {
        this.ctx.fillText(
          this.dataAddresses[i],
          width - (this.memoryWidth + 5),
          height / 2 +
            (this.boxHeight *
              (this.programMemory.length - this.stackMemory.length)) /
              2 -
            (this.boxHeight * this.dataMemory.length) / 2 +
            this.boxHeight -
            5 +
            i * this.boxHeight
        )
      }
      for (let i = 0; i < this.stackMemory.length; i++) {
        this.ctx.fillText(
          this.stackAddresses[i],
          width - (this.memoryWidth + 5),
          height / 2 +
            this.memoryHeight / 2 -
            this.boxHeight * this.stackMemory.length +
            this.boxHeight -
            10 +
            i * this.boxHeight
        )
      }
    } else {
      for (let i = 0; i < this.dataMemory.length; i++) {
        this.ctx.fillText(
          this.dataAddresses[i],
          width - (this.memoryWidth + 5),
          height / 2 +
            this.memoryHeight / 2 -
            this.boxHeight * this.dataMemory.length +
            this.boxHeight -
            10 +
            i * this.boxHeight
        )
      }
    }
  }
}

/**
 * Draws a compact CPU view with registers, flags, and nearby memory.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBildGross.java#L4|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L568|Original Javascript source code}
 */
export class SimpleCpuPicture extends CpuPicture {
  /**
   * Accumulator value displayed in the compact view.
   */
  declare ac: string

  /**
   * First instruction-register value.
   */
  declare ir1: string

  /**
   * Second instruction-register value.
   */
  declare ir2: string

  /**
   * Program-counter value.
   */
  declare pc: string

  /**
   * Stack-pointer value.
   */
  declare sp: string

  /**
   * Whether extended CPU memory and registers are displayed.
   */
  declare extended: boolean

  /**
   * Program-memory addresses shown in the compact view.
   */
  declare programAddresses: string[]

  /**
   * Program-memory values shown in the compact view.
   */
  declare programMemory: string[]

  /**
   * Data-memory addresses shown in the compact view.
   */
  declare dataAddresses: string[]

  /**
   * Data-memory values shown in the compact view.
   */
  declare dataMemory: string[]

  /**
   * Stack-memory addresses shown in the compact view.
   */
  declare stackAddresses: string[]

  /**
   * Stack-memory values shown in the compact view.
   */
  declare stackMemory: string[]

  /**
   * Canvas element used to render the compact view.
   */
  declare canvas: HTMLCanvasElement

  /**
   * Two-dimensional drawing context for the compact view.
   */
  declare ctx: CanvasRenderingContext2D

  /**
   * Equal-status flag marker.
   */
  declare equalFlagMarker: string

  /**
   * Less-than status flag marker.
   */
  declare lessThanFlagMarker: string

  /**
   * Overflow-status flag marker.
   */
  declare overflowFlagMarker: string

  /**
   * Carry-status flag marker.
   */
  declare carryFlagMarker: string

  /**
   * Initializes the compact view's status-flag display.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBildGross.java#L5|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L569|Original Javascript source code}
   */
  constructor() {
    super()
    this.equalFlagMarker = ' '
    this.lessThanFlagMarker = ' '
    this.overflowFlagMarker = ' '
    this.carryFlagMarker = ' '
  }

  // Hilfsmethoden CPU-Beobachter; eventuell woanders hin!

  /**
   * Receives a CPU observer update and forwards the values to the simple view.
   *
   * @param dataValue - Value reported on the data bus.
   * @param addressValue - Value reported on the address bus.
   * @param alu1 - First ALU operand reported by the observer.
   * @param alu2 - Second ALU operand reported by the observer.
   * @param alu3 - Third ALU operand or result reported by the observer.
   * @param ac - Accumulator value to display.
   * @param sp - Stack-pointer value to display.
   * @param eqflag - Whether the equal status flag is set.
   * @param ltflag - Whether the less-than status flag is set.
   * @param ovflag - Whether the overflow status flag is set.
   * @param crflag - Whether the carry status flag is set.
   * @param ir1 - First instruction-register value to display.
   * @param ir2 - Second instruction-register value to display.
   * @param pc - Program-counter value to display.
   * @param programAddresses - Program-memory addresses to display.
   * @param programMemory - Program-memory values to display.
   * @param dataAddresses - Data-memory addresses to display.
   * @param dataMemory - Data-memory values to display.
   * @param stackAddresses - Stack-memory addresses to display.
   * @param stackMemory - Stack-memory values to display.
   * @param microStep - Name of the current micro-step.
   * @param controlBusDisplay - Control-bus activity label.
   * @param aluOp - Symbol for the current ALU operation.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuAnzeige2.java#L72|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L578|Original Javascript source code}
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
    ir1: string,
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
  ): void {
    this.setData(
      dataValue,
      addressValue,
      alu1,
      alu2,
      alu3,
      ac,
      eqflag,
      ltflag,
      ovflag,
      crflag,
      ir1,
      ir2,
      pc,
      sp,
      programAddresses,
      programMemory,
      dataAddresses,
      dataMemory,
      stackAddresses,
      stackMemory,
      this.extended,
      microStep,
      controlBusDisplay,
      aluOp
    )
  }

  /**
   * Stores a machine snapshot and redraws the compact CPU view.
   *
   * @param dataValue - Value reported on the data bus.
   * @param addressValue - Value reported on the address bus.
   * @param alu1 - First ALU operand reported by the observer.
   * @param alu2 - Second ALU operand reported by the observer.
   * @param alu3 - Third ALU operand or result reported by the observer.
   * @param ac - Accumulator value to display.
   * @param eqflag - Whether the equal status flag is set.
   * @param ltflag - Whether the less-than status flag is set.
   * @param ovflag - Whether the overflow status flag is set.
   * @param crflag - Whether the carry status flag is set.
   * @param ir1 - First instruction-register value to display.
   * @param ir2 - Second instruction-register value to display.
   * @param pc - Program-counter value to display.
   * @param sp - Stack-pointer value to display.
   * @param programAddresses - Program-memory addresses to display.
   * @param programMemory - Program-memory values to display.
   * @param dataAddresses - Data-memory addresses to display.
   * @param dataMemory - Data-memory values to display.
   * @param stackAddresses - Stack-memory addresses to display.
   * @param stackMemory - Stack-memory values to display.
   * @param extended - Whether extended mode is enabled.
   * @param _microStep - Micro-step value reserved by the compact-view
   *   interface.
   * @param _controlBusDisplay - Control-bus value reserved by the compact-view
   *   interface.
   * @param _aluOp - ALU-operation value reserved by the compact-view interface.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBild.java#L68|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L631|Original Javascript source code}
   */
  setData(
    dataValue: string,
    addressValue: string,
    alu1: string,
    alu2: string,
    alu3: string,
    ac: string,
    eqflag: boolean,
    ltflag: boolean,
    ovflag: boolean,
    crflag: boolean,
    ir1: string,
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
    _microStep: string,
    _controlBusDisplay: string,
    _aluOp: string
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
   * Draws registers, status flags, and the nearby memory values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBildGross.java#L19|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L676|Original Javascript source code}
   */
  draw(): void {
    const width = this.canvas.width
    const height = this.canvas.height
    this.ctx.clearRect(0, 0, width, height)
    this.ctx.fillStyle = `rgb(243, 243, 243)`
    this.ctx.fillRect(0, 0, width, height)
    this.ctx.strokeRect(0, 0, width, height)

    this.ctx.font = '15px sans-serif'
    this.ctx.strokeRect(20, 20, 200, this.extended ? 150 : 120)
    this.ctx.fillRect(22, 15, this.ctx.measureText('Register').width + 10, 10)
    this.ctx.fillStyle = 'black'
    this.ctx.fillText('Register', 25, 25)
    this.ctx.fillText('PC:', 30, 55)
    this.ctx.fillText('IR:', 30, 85)
    this.ctx.fillText('AC:', 30, 115)
    this.ctx.strokeRect(70, 40, 60, 20)
    this.ctx.strokeRect(70, 70, 60, 20)
    this.ctx.strokeRect(130, 70, 60, 20)
    this.ctx.strokeRect(70, 100, 60, 20)
    if (this.extended) {
      this.ctx.fillText('SP:', 30, 145)
      this.ctx.strokeRect(70, 130, 60, 20)
    }

    this.ctx.strokeRect(240, 20, 120, 150)
    this.ctx.fillStyle = `rgb(243, 243, 243)`
    this.ctx.fillRect(242, 15, this.ctx.measureText('Flags').width + 10, 10)
    this.ctx.fillStyle = 'black'
    this.ctx.fillText('Flags', 245, 25)
    this.ctx.fillText('Z:', 250, 55)
    this.ctx.fillText('N:', 250, 85)
    this.ctx.fillText('V:', 250, 115)
    this.ctx.fillText('C:', 250, 145)
    this.ctx.strokeRect(290, 40, 20, 20)
    this.ctx.strokeRect(290, 70, 20, 20)
    this.ctx.strokeRect(290, 100, 20, 20)
    this.ctx.strokeRect(290, 130, 20, 20)

    this.ctx.strokeRect(380, 20, 200, this.extended ? 170 : 120)
    this.ctx.fillStyle = `rgb(243, 243, 243)`
    this.ctx.fillRect(
      382,
      15,
      this.ctx.measureText('Speicherauszug').width + 10,
      10
    )
    this.ctx.fillStyle = 'black'
    this.ctx.fillText('Speicherauszug', 385, 25)
    this.ctx.strokeRect(480, 40, 80, 20)
    this.ctx.strokeRect(480, 60, 80, 20)
    this.ctx.strokeRect(480, 90, 80, 20)
    if (this.extended) {
      this.ctx.strokeRect(480, 120, 80, 20)
      this.ctx.strokeRect(480, 140, 80, 20)
    }

    this.ctx.fillText(this.pc, 75, 55)
    this.ctx.fillText(this.ir1, 75, 85)
    this.ctx.fillText(this.ir2, 135, 85)
    this.ctx.fillText(this.ac, 75, 115)
    if (this.extended) {
      this.ctx.fillText(this.sp, 75, 145)
    }
    this.ctx.fillText(this.equalFlagMarker, 297, 58)
    this.ctx.fillText(this.lessThanFlagMarker, 297, 88)
    this.ctx.fillText(this.overflowFlagMarker, 297, 118)
    this.ctx.fillText(this.carryFlagMarker, 297, 148)
    this.ctx.fillText(this.programAddresses[0], 395, 55)
    this.ctx.fillText(this.programMemory[0], 485, 55)
    this.ctx.fillText(this.programAddresses[1], 395, 75)
    this.ctx.fillText(this.programMemory[1], 485, 75)
    this.ctx.fillText(this.dataAddresses[0], 395, 105)
    this.ctx.fillText(this.dataMemory[0], 485, 105)
    if (this.extended) {
      this.ctx.fillText(this.stackAddresses[0], 395, 135)
      this.ctx.fillText(this.stackMemory[0], 485, 135)
      this.ctx.fillText(this.stackAddresses[1], 395, 155)
      this.ctx.fillText(this.stackMemory[1], 485, 155)
    }
  }

  /**
   * Updates controls and keeps the micro-step button disabled in this view.
   *
   * @param enabled - Whether CPU execution controls should be enabled.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuAnzeige2.java#L153|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L758|Original Javascript source code}
   */
  setExecutionControlsEnabled(enabled: boolean): void {
    super.setExecutionControlsEnabled(enabled)
    getButton('cpumikro').disabled = true
  }
}
