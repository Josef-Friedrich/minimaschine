export {}

const vscodeMemory = acquireVsCodeApi()
declare function acquireVsCodeApi(): { postMessage(message: unknown): void }
type MemoryState = { memory: number[]; format: number; opcodes: string[] }
type MemoryStateMessage = { type: 'state'; state: MemoryState }

function getMemoryElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id)
  if (!element) {
    throw new Error(`Element nicht gefunden: ${id}`)
  }
  return element as T
}

const viewport = getMemoryElement<HTMLDivElement>('memory')
const rows = getMemoryElement<HTMLDivElement>('rows')
const space = getMemoryElement<HTMLDivElement>('space')
const format = getMemoryElement<HTMLSelectElement>('format')
const rowHeight = 24
const rowCount = 6554
let state: MemoryState | undefined
space.style.height = `${rowCount * rowHeight}px`

function valueAt(address: number): string {
  if (!state) {
    return ''
  }
  const value = state.memory[address]
  const unsigned = value < 0 ? value + 65536 : value
  switch (state.format) {
    case 1:
      return String(unsigned)
    case 2:
      return unsigned.toString(16).padStart(4, '0')
    case 3: {
      if (address % 2) {
        return String(unsigned)
      }
      const mode = Math.trunc(unsigned / 256)
      return (
        String(state.opcodes[unsigned % 256] || '') +
        (mode === 2 ? 'I' : mode === 3 ? ' @' : '')
      )
    }
    default:
      return String(value)
  }
}
function render(): void {
  if (!state) {
    return
  }
  const first = Math.max(0, Math.floor(viewport.scrollTop / rowHeight) - 2)
  const last = Math.min(
    rowCount,
    first + Math.ceil(viewport.clientHeight / rowHeight) + 5
  )
  rows.style.transform = `translateY(${first * rowHeight}px)`
  const fragment = document.createDocumentFragment()
  for (let row = first; row < last; row++) {
    const line = document.createElement('div')
    line.className = 'memory-row'
    const label = document.createElement('span')
    label.className = 'row-label'
    label.textContent = String(row * 10)
    line.appendChild(label)
    for (let column = 0; column < 10; column++) {
      const cell = document.createElement('span')
      const address = row * 10 + column
      cell.textContent = address <= 65535 ? valueAt(address) : ''
      line.appendChild(cell)
    }
    fragment.appendChild(line)
  }
  rows.replaceChildren(fragment)
}
viewport.addEventListener('scroll', (): void => render())
window.addEventListener('resize', (): void => render())
format.addEventListener('change', (): void =>
  vscodeMemory.postMessage({ type: 'format', value: Number(format.value) })
)
getMemoryElement<HTMLButtonElement>('write').addEventListener(
  'click',
  (): void => {
    vscodeMemory.postMessage({
      type: 'write',
      address: getMemoryElement<HTMLInputElement>('address').valueAsNumber,
      value: getMemoryElement<HTMLInputElement>('value').valueAsNumber
    })
  }
)
window.addEventListener(
  'message',
  (event: MessageEvent<MemoryStateMessage>): void => {
    if (event.data.type !== 'state') {
      return
    }
    state = event.data.state
    format.value = String(state.format)
    render()
  }
)
vscodeMemory.postMessage({ type: 'state' })
