/**
 * @module
 *
 * Renders detailed and simplified Minimaschine CPU visualizations on canvas.
 *
 * @see https://schule.awiedemann.de/Minimaschine/inc/CpuBilder.js
 */

/**
 * Returns a required CPU control button or throws when it is missing.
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
abstract class CpuBild {
  declare ac: string
  declare ir1: string
  declare ir2: string
  declare pc: string
  declare sp: string
  declare erweitert: boolean
  declare progadr: string[]
  declare progmem: string[]
  declare dataadr: string[]
  declare datamem: string[]
  declare stackadr: string[]
  declare stackmem: string[]
  declare myCanvas: HTMLCanvasElement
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
    this.erweitert = false
    this.progadr = ['', '', '', '']
    this.progmem = ['', '', '', '']
    this.dataadr = ['', '']
    this.datamem = ['', '']
    this.stackadr = ['', '', '']
    this.stackmem = ['', '', '']
    const canvas = document.getElementById('cpubild')
    if (!(canvas instanceof HTMLCanvasElement)) {
      throw new Error('CPU-Zeichenfläche nicht gefunden')
    }
    const context = canvas.getContext('2d')
    if (!context) {
      throw new Error('2D-Zeichenkontext ist nicht verfügbar')
    }
    this.myCanvas = canvas
    this.ctx = context
  }

  /**
   * Draws the current CPU state; implemented by each visualization.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBild.java#L131|Original Java source code}
   */
  abstract Zeichnen(): void

  /**
   * Shows a CPU runtime error in the webview.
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
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L26|Original Javascript source code}
   */
  ErweitertSetzen(erweitert: boolean): void {
    this.erweitert = erweitert
    this.Zeichnen()
  }

  /**
   * Enables or disables the CPU execution controls.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuAnzeige2.java#L153|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L31|Original Javascript source code}
   */
  setExecutionControlsEnabled(aktivieren: boolean): void {
    getButton('cpuausführen').disabled = !aktivieren
    getButton('cpuschritt').disabled = !aktivieren
    getButton('cpumikro').disabled = !aktivieren
  }
}

/**
 * Draws the detailed CPU datapath, buses, registers, and memory windows.
 *
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBild.java#L7|Original Java source code}
 * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L38|Original Javascript source code}
 */
export class CpuBildDetail extends CpuBild {
  declare ac: string
  declare ir1: string
  declare ir2: string
  declare pc: string
  declare sp: string
  declare erweitert: boolean
  declare progadr: string[]
  declare progmem: string[]
  declare dataadr: string[]
  declare datamem: string[]
  declare stackadr: string[]
  declare stackmem: string[]
  declare myCanvas: HTMLCanvasElement
  declare ctx: CanvasRenderingContext2D
  declare breiteCpu: number
  declare höheCpu: number
  declare breiteSpeicher: number
  declare höheSpeicher: number
  declare breiteKasten: number
  declare höheKasten: number
  declare xKoordinaten: number[]
  declare yKoordinaten: number[]
  declare datenWert: string
  declare adressWert: string
  declare steuerWert: string
  declare alu1: string
  declare alu2: string
  declare alu3: string
  declare sr: string
  declare mikroschritt: string
  declare aluOp: string
  /**
   * Initializes the detailed CPU diagram's dimensions and display values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L39|Original Javascript source code}
   */
  constructor() {
    super()
    this.breiteCpu = 380
    this.höheCpu = 180
    this.breiteSpeicher = 160
    this.höheSpeicher = 240
    this.breiteKasten = 80
    this.höheKasten = 20
    this.xKoordinaten = [0, 40, 80, 120, 80, 60, 40]
    this.yKoordinaten = [0, 60, 60, 0, 0, 30, 0]
    this.datenWert = ''
    this.adressWert = ''
    this.steuerWert = ''
    this.alu1 = '0'
    this.alu2 = '0'
    this.alu3 = '0'
    this.sr = 'Z:  N:  V:  C:'
    this.mikroschritt = ''
    this.aluOp = ''
  }

  // Hilfsmethoden CPU-Beobachter; eventuell woanders hin!
  /**
   * Receives a CPU observer update and converts flags to display text.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuAnzeige2.java#L72|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L61|Original Javascript source code}
   */
  onDisplayUpdate(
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
    ir1: string,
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
  ): void {
    this.DatenSetzen(
      datenWert,
      adressWert,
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
      progadr,
      progmem,
      dataadr,
      datamem,
      stackadr,
      stackmem,
      this.erweitert,
      mikro,
      steuerbusanzeige,
      aluOp
    )
  }

  /**
   * Stores a machine snapshot and redraws the detailed CPU diagram.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBild.java#L68|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L118|Original Javascript source code}
   */
  DatenSetzen(
    datenWert: string,
    adressWert: string,
    alu1: string,
    alu2: string,
    alu3: string,
    ac: string,
    sr: string,
    ir1: string,
    ir2: string,
    pc: string,
    sp: string,
    progadr: string[],
    progmem: string[],
    dataadr: string[],
    datamem: string[],
    stackadr: string[],
    stackmem: string[],
    erweitert: boolean,
    mikro: string,
    steuerbusanzeige: string,
    aluOp: string
  ): void {
    this.datenWert = datenWert
    this.adressWert = adressWert
    this.alu1 = alu1
    this.alu2 = alu2
    this.alu3 = alu3
    this.ac = ac
    this.sr = sr
    this.ir1 = ir1
    this.ir2 = ir2
    this.pc = pc
    this.sp = sp
    this.progadr = progadr
    this.progmem = progmem
    this.dataadr = dataadr
    this.datamem = datamem
    this.stackadr = stackadr
    this.stackmem = stackmem
    this.erweitert = erweitert
    this.steuerWert = steuerbusanzeige
    this.mikroschritt = mikro
    this.aluOp = aluOp
    this.Zeichnen()
  }

  /**
   * Draws the detailed CPU state and its associated memory windows.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBild.java#L131|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L165|Original Javascript source code}
   */
  Zeichnen(): void {
    const breite = this.myCanvas.width
    const höhe = this.myCanvas.height
    this.ctx.clearRect(0, 0, breite, höhe)
    this.ctx.fillStyle = `rgb(243, 243, 243)`
    this.ctx.fillRect(0, 0, breite, höhe)
    this.ctx.strokeRect(0, 0, breite, höhe)

    this.ctx.strokeStyle = 'red'
    this.ctx.fillStyle = 'red'
    this.ctx.lineWidth = 2
    this.ctx.beginPath()
    this.ctx.moveTo(10, this.höheKasten + 10)
    this.ctx.lineTo(breite - 10, this.höheKasten + 10)
    this.ctx.moveTo(190, this.höheKasten + 10)
    this.ctx.lineTo(190, höhe / 2 - this.höheCpu / 2 - 1)
    this.ctx.moveTo(breite - 90, this.höheKasten + 10)
    this.ctx.lineTo(breite - 90, höhe / 2 - this.höheSpeicher / 2 - 1)
    this.ctx.closePath()
    this.ctx.stroke()

    this.ctx.fillText('Datenbus', 15, this.höheKasten)
    if (this.datenWert != '') {
      this.ctx.fillText(this.datenWert, this.breiteCpu - 10, this.höheKasten)
    }

    this.ctx.fillStyle = 'black'
    this.ctx.strokeStyle = 'black'
    this.ctx.lineWidth = 1
    if (this.mikroschritt != '') {
      this.ctx.fillText(
        'Mikroschritt: ' + this.mikroschritt,
        200,
        (this.höheKasten + höhe / 2 - this.höheCpu / 2) / 2 + 10
      )
    }

    this.ctx.strokeRect(
      10,
      höhe / 2 - this.höheCpu / 2,
      this.breiteCpu,
      this.höheCpu
    )
    this.ctx.strokeRect(
      20,
      höhe / 2 - this.höheCpu / 2 + this.höheKasten + 10,
      this.breiteKasten,
      this.höheKasten
    )
    this.ctx.fillText(
      this.ac,
      25,
      höhe / 2 - this.höheCpu / 2 + this.höheKasten * 2 + 5
    )
    this.ctx.strokeRect(
      this.breiteCpu - 2 * this.breiteKasten,
      höhe / 2 - this.höheCpu / 2 + this.höheKasten + 10,
      this.breiteKasten,
      this.höheKasten
    )
    if (this.ir1 != '' && this.ir1[0] >= '0' && this.ir1[0] <= '9') {
      this.ctx.fillText(
        this.ir1,
        this.breiteCpu - 2 * this.breiteKasten + 5,
        höhe / 2 - this.höheCpu / 2 + this.höheKasten * 2 + 5
      )
    } else {
      this.ctx.fillStyle = `rgb(255, 127, 0)`
      this.ctx.fillText(
        this.ir1,
        this.breiteCpu - 2 * this.breiteKasten + 5,
        höhe / 2 - this.höheCpu / 2 + this.höheKasten * 2 + 5
      )
      this.ctx.fillStyle = 'black'
    }
    this.ctx.strokeRect(
      this.breiteCpu - this.breiteKasten,
      höhe / 2 - this.höheCpu / 2 + this.höheKasten + 10,
      this.breiteKasten,
      this.höheKasten
    )
    this.ctx.fillText(
      this.ir2,
      this.breiteCpu - this.breiteKasten + 5,
      höhe / 2 - this.höheCpu / 2 + this.höheKasten * 2 + 5
    )
    this.ctx.strokeRect(
      this.breiteCpu - 2 * this.breiteKasten,
      höhe / 2 - this.höheCpu / 2 + 3 * this.höheKasten + 30,
      this.breiteKasten,
      this.höheKasten
    )
    this.ctx.fillText(
      this.pc,
      this.breiteCpu - 2 * this.breiteKasten + 5,
      höhe / 2 - this.höheCpu / 2 + 4 * this.höheKasten + 25
    )
    if (this.erweitert) {
      this.ctx.strokeRect(
        this.breiteCpu - 2 * this.breiteKasten,
        höhe / 2 - this.höheCpu / 2 + 5 * this.höheKasten + 50,
        this.breiteKasten,
        this.höheKasten
      )
      this.ctx.fillText(
        this.sp,
        this.breiteCpu - 2 * this.breiteKasten + 5,
        höhe / 2 - this.höheCpu / 2 + 6 * this.höheKasten + 45
      )
    }

    this.ctx.beginPath()
    this.ctx.moveTo(
      this.xKoordinaten[0] + 40,
      this.yKoordinaten[0] +
        höhe / 2 -
        this.höheCpu / 2 +
        2 * this.höheKasten +
        20
    )
    for (let i = 1; i < this.xKoordinaten.length; i++) {
      this.ctx.lineTo(
        this.xKoordinaten[i] + 40,
        this.yKoordinaten[i] +
          höhe / 2 -
          this.höheCpu / 2 +
          2 * this.höheKasten +
          20
      )
    }
    this.ctx.closePath()
    this.ctx.stroke()
    this.ctx.strokeRect(
      20,
      höhe / 2 + this.höheCpu / 2 - (this.höheKasten + 10),
      this.breiteKasten + 20,
      this.höheKasten
    )
    this.ctx.fillText(this.sr, 25, höhe / 2 + this.höheCpu / 2 - 15)

    this.ctx.fillStyle = 'magenta'
    this.ctx.strokeStyle = 'magenta'
    this.ctx.fillText(
      this.alu1,
      40 + this.xKoordinaten[1] / 4,
      höhe / 2 - this.höheCpu / 2 + 3 * this.höheKasten + 15
    )
    this.ctx.fillText(
      this.alu2,
      40 + this.xKoordinaten[4],
      höhe / 2 - this.höheCpu / 2 + 3 * this.höheKasten + 15
    )
    this.ctx.fillText(
      this.alu3,
      40 + this.xKoordinaten[1],
      höhe / 2 -
        this.höheCpu / 2 +
        2 * this.höheKasten +
        this.yKoordinaten[1] +
        15
    )

    if (this.aluOp != '') {
      this.ctx.fillStyle = `rgb(255, 127, 0)`
      const länge = (this.xKoordinaten[2] - this.xKoordinaten[1]) / 4
      const xStart = 40 + this.xKoordinaten[1] + (länge * 3) / 2
      const yStart = höhe / 2 - this.höheCpu / 2 + 2 * this.höheKasten + 20
      this.ctx.fillText(this.aluOp, xStart, yStart + länge)
    }

    this.ctx.fillStyle = 'black'
    this.ctx.strokeStyle = 'black'
    this.ctx.strokeRect(
      breite - (this.breiteSpeicher + 10),
      höhe / 2 - this.höheSpeicher / 2,
      this.breiteSpeicher,
      this.höheSpeicher
    )
    for (let i = 0; i < this.progmem.length; i++) {
      this.ctx.strokeRect(
        breite - (this.breiteKasten + 20),
        höhe / 2 - this.höheSpeicher / 2 + 5 + i * this.höheKasten,
        this.breiteKasten,
        this.höheKasten
      )
      this.ctx.fillText(
        this.progmem[i],
        breite - (this.breiteKasten + 15),
        höhe / 2 - this.höheSpeicher / 2 + this.höheKasten + i * this.höheKasten
      )
    }

    if (this.erweitert) {
      for (let i = 0; i < this.datamem.length; i++) {
        this.ctx.strokeRect(
          breite - (this.breiteKasten + 20),
          höhe / 2 +
            (this.höheKasten * (this.progmem.length - this.stackmem.length)) /
              2 -
            (this.höheKasten * this.datamem.length) / 2 +
            i * this.höheKasten,
          this.breiteKasten,
          this.höheKasten
        )
        this.ctx.fillText(
          this.datamem[i],
          breite - (this.breiteKasten + 15),
          höhe / 2 +
            (this.höheKasten * (this.progmem.length - this.stackmem.length)) /
              2 -
            (this.höheKasten * this.datamem.length) / 2 +
            this.höheKasten -
            5 +
            i * this.höheKasten
        )
      }
      this.ctx.fillText(
        '. . .',
        breite - (this.breiteKasten + 10),
        höhe / 2 +
          (this.höheKasten * (this.progmem.length - this.stackmem.length)) / 4 -
          this.höheSpeicher / 4 +
          5 +
          (this.progmem.length * this.höheKasten -
            (this.höheKasten * this.datamem.length) / 2) /
            2
      )
      this.ctx.fillText(
        '. . .',
        breite - (this.breiteKasten + 10),
        höhe / 2 +
          this.höheSpeicher / 4 +
          (this.höheKasten * (this.progmem.length - this.stackmem.length)) / 4 +
          (this.höheKasten * this.datamem.length) / 4 -
          (this.höheKasten * this.stackmem.length) / 2
      )
      for (let i = 0; i < this.stackmem.length; i++) {
        this.ctx.strokeRect(
          breite - (this.breiteKasten + 20),
          höhe / 2 +
            this.höheSpeicher / 2 -
            this.höheKasten * this.stackmem.length -
            5 +
            i * this.höheKasten,
          this.breiteKasten,
          this.höheKasten
        )
        this.ctx.fillText(
          this.stackmem[i],
          breite - (this.breiteKasten + 15),
          höhe / 2 +
            this.höheSpeicher / 2 -
            this.höheKasten * this.stackmem.length +
            this.höheKasten -
            10 +
            i * this.höheKasten
        )
      }
    } else {
      for (let i = 0; i < this.datamem.length; i++) {
        this.ctx.strokeRect(
          breite - (this.breiteKasten + 20),
          höhe / 2 +
            this.höheSpeicher / 2 -
            this.höheKasten * this.datamem.length -
            5 +
            i * this.höheKasten,
          this.breiteKasten,
          this.höheKasten
        )
        this.ctx.fillText(
          this.datamem[i],
          breite - (this.breiteKasten + 15),
          höhe / 2 +
            this.höheSpeicher / 2 -
            this.höheKasten * this.datamem.length +
            this.höheKasten -
            10 +
            i * this.höheKasten
        )
      }
      // drawRect (breite - 100, höhe / 2 + höheSpeicher / 2 - 25, 80, 20);
      //this.ctx.drawRect (breite - 100, höhe / 2 + höheSpeicher / 2 - 45, 80, 20);
      this.ctx.fillText(
        '. . .',
        breite - (this.breiteKasten + 10),
        höhe / 2 + this.höheKasten
      )
    }

    this.ctx.strokeStyle = `rgb(0, 200, 0)`
    this.ctx.fillStyle = `rgb(0, 200, 0)`
    this.ctx.lineWidth = 2
    this.ctx.beginPath()
    this.ctx.moveTo(10, höhe - 30)
    this.ctx.lineTo(breite - 10, höhe - 30)
    this.ctx.moveTo(200, höhe - 30)
    this.ctx.lineTo(200, höhe / 2 + this.höheCpu / 2 + 1)
    this.ctx.moveTo(breite - 80, höhe - 30)
    this.ctx.lineTo(breite - 80, höhe / 2 + this.höheSpeicher / 2 + 1)
    this.ctx.closePath()
    this.ctx.stroke()
    this.ctx.fillText('Steuerbus', 15, höhe - 40)
    if (this.steuerWert != '') {
      this.ctx.fillText(this.steuerWert, this.breiteCpu - 10, höhe - 40)
    }

    this.ctx.strokeStyle = 'blue'
    this.ctx.fillStyle = 'blue'
    this.ctx.lineWidth = 2
    this.ctx.beginPath()
    this.ctx.moveTo(10, höhe - 60)
    this.ctx.lineTo(breite - 10, höhe - 60)
    this.ctx.moveTo(190, höhe - 60)
    this.ctx.lineTo(190, höhe / 2 + this.höheCpu / 2 + 1)
    this.ctx.moveTo(breite - 90, höhe - 60)
    this.ctx.lineTo(breite - 90, höhe / 2 + this.höheSpeicher / 2 + 1)
    this.ctx.closePath()
    this.ctx.stroke()
    this.ctx.fillText('Adressbus', 15, höhe - 70)
    if (this.adressWert != '') {
      this.ctx.fillText(this.adressWert, this.breiteCpu - 10, höhe - 70)
    }

    this.ctx.strokeStyle = 'black'
    this.ctx.fillStyle = 'black'
    this.ctx.fillText(
      'Akkumulator',
      25,
      höhe / 2 - this.höheCpu / 2 + this.höheKasten
    )
    this.ctx.fillText(
      'Status',
      25,
      höhe / 2 + this.höheCpu / 2 - (this.höheKasten + 20)
    )
    this.ctx.fillText(
      'Befehlsregister',
      this.breiteCpu - 2 * this.breiteKasten + 5,
      höhe / 2 - this.höheCpu / 2 + this.höheKasten
    )
    this.ctx.fillText(
      'Programmzähler',
      this.breiteCpu - 2 * this.breiteKasten + 5,
      höhe / 2 - this.höheCpu / 2 + 3 * this.höheKasten + 20
    )
    if (this.erweitert) {
      this.ctx.fillText(
        'Stackpointer',
        this.breiteCpu - 2 * this.breiteKasten + 5,
        höhe / 2 - this.höheCpu / 2 + 5 * this.höheKasten + 40
      )
    }
    for (let i = 0; i < this.progmem.length; i++) {
      this.ctx.fillText(
        this.progadr[i],
        breite - (this.breiteSpeicher + 5),
        höhe / 2 - this.höheSpeicher / 2 + this.höheKasten + i * this.höheKasten
      )
    }
    if (this.erweitert) {
      for (let i = 0; i < this.datamem.length; i++) {
        this.ctx.fillText(
          this.dataadr[i],
          breite - (this.breiteSpeicher + 5),
          höhe / 2 +
            (this.höheKasten * (this.progmem.length - this.stackmem.length)) /
              2 -
            (this.höheKasten * this.datamem.length) / 2 +
            this.höheKasten -
            5 +
            i * this.höheKasten
        )
      }
      for (let i = 0; i < this.stackmem.length; i++) {
        this.ctx.fillText(
          this.stackadr[i],
          breite - (this.breiteSpeicher + 5),
          höhe / 2 +
            this.höheSpeicher / 2 -
            this.höheKasten * this.stackmem.length +
            this.höheKasten -
            10 +
            i * this.höheKasten
        )
      }
    } else {
      for (let i = 0; i < this.datamem.length; i++) {
        this.ctx.fillText(
          this.dataadr[i],
          breite - (this.breiteSpeicher + 5),
          höhe / 2 +
            this.höheSpeicher / 2 -
            this.höheKasten * this.datamem.length +
            this.höheKasten -
            10 +
            i * this.höheKasten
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
export class CpuBildEinfach extends CpuBild {
  declare ac: string
  declare ir1: string
  declare ir2: string
  declare pc: string
  declare sp: string
  declare erweitert: boolean
  declare progadr: string[]
  declare progmem: string[]
  declare dataadr: string[]
  declare datamem: string[]
  declare stackadr: string[]
  declare stackmem: string[]
  declare myCanvas: HTMLCanvasElement
  declare ctx: CanvasRenderingContext2D
  declare srz: string
  declare srn: string
  declare srv: string
  declare src: string
  /**
   * Initializes the compact view's status-flag display.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBildGross.java#L5|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L569|Original Javascript source code}
   */
  constructor() {
    super()
    this.srz = ' '
    this.srn = ' '
    this.srv = ' '
    this.src = ' '
  }

  // Hilfsmethoden CPU-Beobachter; eventuell woanders hin!
  /**
   * Receives a CPU observer update and forwards the values to the simple view.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuAnzeige2.java#L72|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L578|Original Javascript source code}
   */
  onDisplayUpdate(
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
    ir1: string,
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
  ): void {
    this.DatenSetzen(
      datenWert,
      adressWert,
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
      progadr,
      progmem,
      dataadr,
      datamem,
      stackadr,
      stackmem,
      this.erweitert,
      mikro,
      steuerbusanzeige,
      aluOp
    )
  }

  /**
   * Stores a machine snapshot and redraws the compact CPU view.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBild.java#L68|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L631|Original Javascript source code}
   */
  DatenSetzen(
    datenWert: string,
    adressWert: string,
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
    progadr: string[],
    progmem: string[],
    dataadr: string[],
    datamem: string[],
    stackadr: string[],
    stackmem: string[],
    erweitert: boolean,
    _mikro: string,
    _steuerbusanzeige: string,
    _aluOp: string
  ): void {
    this.ac = ac
    this.srz = eqflag ? '*' : ' '
    this.srn = ltflag ? '*' : ' '
    this.srv = ovflag ? '*' : ' '
    this.src = crflag ? '*' : ' '
    this.ir1 = ir1
    this.ir2 = ir2
    this.pc = pc
    this.sp = sp
    this.progadr = progadr
    this.progmem = progmem
    this.dataadr = dataadr
    this.datamem = datamem
    this.stackadr = stackadr
    this.stackmem = stackmem
    this.erweitert = erweitert
    this.Zeichnen()
  }

  /**
   * Draws registers, status flags, and the nearby memory values.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuBildGross.java#L19|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L676|Original Javascript source code}
   */
  Zeichnen(): void {
    const breite = this.myCanvas.width
    const höhe = this.myCanvas.height
    this.ctx.clearRect(0, 0, breite, höhe)
    this.ctx.fillStyle = `rgb(243, 243, 243)`
    this.ctx.fillRect(0, 0, breite, höhe)
    this.ctx.strokeRect(0, 0, breite, höhe)

    this.ctx.font = '15px sans-serif'
    this.ctx.strokeRect(20, 20, 200, this.erweitert ? 150 : 120)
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
    if (this.erweitert) {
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

    this.ctx.strokeRect(380, 20, 200, this.erweitert ? 170 : 120)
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
    if (this.erweitert) {
      this.ctx.strokeRect(480, 120, 80, 20)
      this.ctx.strokeRect(480, 140, 80, 20)
    }

    this.ctx.fillText(this.pc, 75, 55)
    this.ctx.fillText(this.ir1, 75, 85)
    this.ctx.fillText(this.ir2, 135, 85)
    this.ctx.fillText(this.ac, 75, 115)
    if (this.erweitert) {
      this.ctx.fillText(this.sp, 75, 145)
    }
    this.ctx.fillText(this.srz, 297, 58)
    this.ctx.fillText(this.srn, 297, 88)
    this.ctx.fillText(this.srv, 297, 118)
    this.ctx.fillText(this.src, 297, 148)
    this.ctx.fillText(this.progadr[0], 395, 55)
    this.ctx.fillText(this.progmem[0], 485, 55)
    this.ctx.fillText(this.progadr[1], 395, 75)
    this.ctx.fillText(this.progmem[1], 485, 75)
    this.ctx.fillText(this.dataadr[0], 395, 105)
    this.ctx.fillText(this.datamem[0], 485, 105)
    if (this.erweitert) {
      this.ctx.fillText(this.stackadr[0], 395, 135)
      this.ctx.fillText(this.stackmem[0], 485, 135)
      this.ctx.fillText(this.stackadr[1], 395, 155)
      this.ctx.fillText(this.stackmem[1], 485, 155)
    }
  }

  /**
   * Updates controls and keeps the micro-step button disabled in this view.
   *
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/java/src/main/java/CpuAnzeige2.java#L153|Original Java source code}
   * @see {@link https://github.com/Josef-Friedrich/minimaschine/blob/main/orig/web/inc/CpuBilder.js#L758|Original Javascript source code}
   */
  setExecutionControlsEnabled(aktivieren: boolean): void {
    super.setExecutionControlsEnabled(aktivieren)
    getButton('cpumikro').disabled = true
  }
}
