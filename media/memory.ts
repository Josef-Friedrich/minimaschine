'use strict';

const vscodeMemory = acquireVsCodeApi();
declare function acquireVsCodeApi(): { postMessage(message: unknown): void };
const viewport = document.getElementById('memory');
const rows = document.getElementById('rows');
const space = document.getElementById('space');
const format = document.getElementById('format');
const rowHeight = 24;
const rowCount = 6554;
let state;
space.style.height = `${rowCount * rowHeight}px`;

function valueAt(address) {
  const value = state.memory[address];
  const unsigned = value < 0 ? value + 65536 : value;
  switch (state.format) {
    case 1: return String(unsigned);
    case 2: return unsigned.toString(16).padStart(4, '0');
    case 3: {
      if (address % 2) return String(unsigned);
      const mode = Math.trunc(unsigned / 256);
      return String(state.opcodes[unsigned % 256] || '') + (mode === 2 ? 'I' : mode === 3 ? ' @' : '');
    }
    default: return String(value);
  }
}
function render() {
  if (!state) return;
  const first = Math.max(0, Math.floor(viewport.scrollTop / rowHeight) - 2);
  const last = Math.min(rowCount, first + Math.ceil(viewport.clientHeight / rowHeight) + 5);
  rows.style.transform = `translateY(${first * rowHeight}px)`;
  const fragment = document.createDocumentFragment();
  for (let row = first; row < last; row++) {
    const line = document.createElement('div');
    line.className = 'memory-row';
    const label = document.createElement('span');
    label.className = 'row-label';
    label.textContent = String(row * 10);
    line.appendChild(label);
    for (let column = 0; column < 10; column++) {
      const cell = document.createElement('span');
      const address = row * 10 + column;
      cell.textContent = address <= 65535 ? valueAt(address) : '';
      line.appendChild(cell);
    }
    fragment.appendChild(line);
  }
  rows.replaceChildren(fragment);
}
viewport.addEventListener('scroll', render);
window.addEventListener('resize', render);
format.addEventListener('change', () => vscodeMemory.postMessage({ type: 'format', value: Number((format as HTMLSelectElement).value) }));
document.getElementById('write').addEventListener('click', () => {
  vscodeMemory.postMessage({
    type: 'write',
    address: (document.getElementById('address') as HTMLInputElement).valueAsNumber,
    value: (document.getElementById('value') as HTMLInputElement).valueAsNumber
  });
});
window.addEventListener('message', event => {
  if (event.data.type !== 'state') return;
  state = event.data.state;
  (format as HTMLSelectElement).value = String(state.format);
  render();
});
vscodeMemory.postMessage({ type: 'state' });
