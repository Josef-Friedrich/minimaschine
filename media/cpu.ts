'use strict'

declare function acquireVsCodeApi(): { postMessage(message: unknown): void }
declare class CpuBildDetail {
  erweitert: boolean
  Befehlsmeldung(...args: unknown[]): void
  Zeichnen(): void
  KnöpfeAktivieren(value: boolean): void
}
declare class CpuBildEinfach {
  erweitert: boolean
  Befehlsmeldung(...args: unknown[]): void
  Zeichnen(): void
  KnöpfeAktivieren(value: boolean): void
}

type CpuState = {
  detailed: boolean
  extended: boolean
  seconds: number
  display?: unknown[]
  enabled: boolean
}
type CpuStateMessage = { type: 'state'; state: CpuState }

function getCpuElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id)
  if (!element) throw new Error(`Element nicht gefunden: ${id}`)
  return element as T
}

const vscodeCpu = acquireVsCodeApi()
const detailPicture = new CpuBildDetail()
const simplePicture = new CpuBildEinfach()
const detail = getCpuElement<HTMLInputElement>('detail')
const extended = getCpuElement<HTMLInputElement>('extended')
const limit = getCpuElement<HTMLInputElement>('limit')

document
  .querySelectorAll<HTMLElement>('[data-action]')
  .forEach((button: HTMLElement): void => {
    button.addEventListener('click', (): void =>
      vscodeCpu.postMessage({ type: button.dataset.action })
    )
  })
detail.addEventListener('change', (): void =>
  vscodeCpu.postMessage({ type: 'detail', value: detail.checked })
)
extended.addEventListener('change', (): void =>
  vscodeCpu.postMessage({ type: 'extended', value: extended.checked })
)
getCpuElement<HTMLButtonElement>('setLimit').addEventListener(
  'click',
  (): void =>
    vscodeCpu.postMessage({ type: 'limit', value: limit.valueAsNumber })
)

window.addEventListener(
  'message',
  (event: MessageEvent<CpuStateMessage>): void => {
    if (event.data.type !== 'state') return
    const state = event.data.state
    detail.checked = state.detailed
    extended.checked = state.extended
    limit.value = String(state.seconds)
    const picture = state.detailed ? detailPicture : simplePicture
    picture.erweitert = state.extended
    if (state.display) picture.Befehlsmeldung(...state.display)
    else picture.Zeichnen()
    picture.KnöpfeAktivieren(state.enabled)
  }
)
vscodeCpu.postMessage({ type: 'state' })
