/**
 * @module
 *
 * Handles CPU webview controls and state updates, rendering machine state with
 * the detailed or simplified CPU visualization.
 */

import {
  DetailedCpuPicture,
  SimpleCpuPicture
} from '@minimaschine/core/cpu-images'

/**
 * Declares the VS Code webview API exposed by the extension host.
 */
declare function acquireVsCodeApi(): { postMessage(message: unknown): void }

/**
 * CPU execution and display options received from the extension host.
 */
type CpuState = {
  detailed: boolean
  extended: boolean
  seconds: number
  display?: Parameters<DetailedCpuPicture['onDisplayUpdate']>[0]
  enabled: boolean
}

/**
 * State update sent from the extension host to the CPU webview.
 */
type CpuStateMessage = { type: 'state'; state: CpuState }

/**
 * Looks up a required CPU webview element and fails when it is missing.
 */
function getCpuElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id)
  if (!element) {
    throw new Error(`Element nicht gefunden: ${id}`)
  }
  return element as T
}

const vscodeCpu = acquireVsCodeApi()
const detailPicture = new DetailedCpuPicture()
const simplePicture = new SimpleCpuPicture()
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
    if (event.data.type !== 'state') {
      return
    }
    const state = event.data.state
    detail.checked = state.detailed
    extended.checked = state.extended
    limit.value = String(state.seconds)
    const picture = state.detailed ? detailPicture : simplePicture
    detailPicture.setVisible(state.detailed)
    simplePicture.setVisible(!state.detailed)
    picture.extended = state.extended
    if (state.display) {
      picture.onDisplayUpdate(state.display)
    } else {
      picture.draw()
    }
    picture.setExecutionControlsEnabled(state.enabled)
  }
)
vscodeCpu.postMessage({ type: 'state' })
