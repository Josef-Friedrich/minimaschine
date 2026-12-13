'use strict';

declare function acquireVsCodeApi(): { postMessage(message: unknown): void };
declare class CpuBildDetail {
  erweitert: boolean;
  Befehlsmeldung(...args: unknown[]): void;
  Zeichnen(): void;
  KnöpfeAktivieren(value: boolean): void;
}
declare class CpuBildEinfach {
  erweitert: boolean;
  Befehlsmeldung(...args: unknown[]): void;
  Zeichnen(): void;
  KnöpfeAktivieren(value: boolean): void;
}

const vscodeCpu = acquireVsCodeApi();
const detailPicture = new CpuBildDetail();
const simplePicture = new CpuBildEinfach();
const detail = document.getElementById('detail');
const extended = document.getElementById('extended');
const limit = document.getElementById('limit');

document.querySelectorAll('[data-action]').forEach(button => {
  button.addEventListener('click', () => vscodeCpu.postMessage({ type: (button as HTMLElement).dataset.action }));
});
detail.addEventListener('change', () => vscodeCpu.postMessage({ type: 'detail', value: (detail as HTMLInputElement).checked }));
extended.addEventListener('change', () => vscodeCpu.postMessage({ type: 'extended', value: (extended as HTMLInputElement).checked }));
document.getElementById('setLimit').addEventListener('click', () => vscodeCpu.postMessage({ type: 'limit', value: (limit as HTMLInputElement).valueAsNumber }));

window.addEventListener('message', event => {
  if (event.data.type !== 'state') return;
  const state = event.data.state;
  (detail as HTMLInputElement).checked = state.detailed;
  (extended as HTMLInputElement).checked = state.extended;
  (limit as HTMLInputElement).value = String(state.seconds);
  const picture = state.detailed ? detailPicture : simplePicture;
  picture.erweitert = state.extended;
  if (state.display) picture.Befehlsmeldung(...state.display);
  else picture.Zeichnen();
  picture.KnöpfeAktivieren(state.enabled);
});
vscodeCpu.postMessage({ type: 'state' });
