'use strict';

const vscode = acquireVsCodeApi();
const detailPicture = new CpuBildDetail();
const simplePicture = new CpuBildEinfach();
const detail = document.getElementById('detail');
const extended = document.getElementById('extended');
const limit = document.getElementById('limit');

document.querySelectorAll('[data-action]').forEach(button => {
  button.addEventListener('click', () => vscode.postMessage({ type: button.dataset.action }));
});
detail.addEventListener('change', () => vscode.postMessage({ type: 'detail', value: detail.checked }));
extended.addEventListener('change', () => vscode.postMessage({ type: 'extended', value: extended.checked }));
document.getElementById('setLimit').addEventListener('click', () => vscode.postMessage({ type: 'limit', value: limit.valueAsNumber }));

window.addEventListener('message', event => {
  if (event.data.type !== 'state') return;
  const state = event.data.state;
  detail.checked = state.detailed;
  extended.checked = state.extended;
  limit.value = String(state.seconds);
  const picture = state.detailed ? detailPicture : simplePicture;
  picture.erweitert = state.extended;
  if (state.display) picture.Befehlsmeldung(...state.display);
  else picture.Zeichnen();
  picture.KnöpfeAktivieren(state.enabled);
});
vscode.postMessage({ type: 'state' });
