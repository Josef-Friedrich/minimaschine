'use strict';
export {};

const { parentPort } = require('node:worker_threads');
const fs = require('node:fs');
const path = require('node:path');

const vendor = path.join(__dirname, '..', 'vendor', 'minimaschine');
const files = ['CpuKonstanten.js', 'Speicher.js', 'FehlerVerwaltung.js', 'Assembler.js', 'Pseudocode.js', 'CPUs.js'];
const source = files.map(file => fs.readFileSync(path.join(vendor, file), 'utf8')).join('\n');
const createMachine = new Function(`${source}
  return { derSpeicher, FehlerVerwaltung, Scanner, Parser, ParserEinfach, ParserErweitert,
    Cpu, CpuDetail, CpuEinfach, MikroSchritte, assemblerbefehle };
`);
const lib = createMachine();
const memory = lib.derSpeicher;
const detail = new lib.CpuDetail(memory);
const simple = new lib.CpuEinfach(memory);
let cpu = detail;
let detailed = true;
let extended = false;
let format = 0;
let seconds = 5;
let display;
let enabled = true;
let cpuError;
const observer = {
  Befehlsmeldung(...args) { display = structuredClone(args); },
  KnöpfeAktivieren(value) { enabled = value; },
  Fehlermeldung(text) { cpuError = text; }
};
detail.Registrieren(observer);
simple.Registrieren(observer);
cpu.ZurückSetzen();

function failure(errors, generated = false) {
  if (!errors.FehlerAufgetreten()) return undefined;
  return {
    message: errors.FehlertextMelden(),
    line: errors.FehlerzeileMelden(),
    column: errors.FehlerpositionMelden(),
    generated
  };
}

function assemble(sourceText: string, clear: boolean, generated = false): any {
  if (clear) memory.SpeicherLöschen();
  const errors = new lib.FehlerVerwaltung();
  new lib.Parser(new lib.Scanner(sourceText), memory, errors, extended).Parse();
  const error = failure(errors, generated);
  if (!error) cpu.ZurückSetzen();
  return error;
}

function translate(sourceText: string): any {
  const errors = new lib.FehlerVerwaltung();
  const parser = extended ? new lib.ParserErweitert(sourceText, errors) : new lib.ParserEinfach(sourceText, errors);
  const text = parser.Parse();
  const error = failure(errors);
  if (error) {
    const position = error.column ?? error.line;
    if (!Number.isInteger(position)) throw new Error(`Fehler ohne Quellposition: ${error.message}`);
    const prefix = sourceText.slice(0, Math.max(0, position - 1));
    const lines = prefix.split('\n');
    error.line = lines.length;
    error.column = lines[lines.length - 1].length + 1;
  }
  return { text, error };
}

function state(): any {
  const opcodes = [];
  for (let i = 0; i < 256; i++) opcodes.push(lib.assemblerbefehle.MnemonicGeben(i));
  return { memory: memory.speicher.slice(), display, enabled, detailed, extended, format, seconds, opcodes };
}

function handle(message: any): any {
  cpuError = undefined;
  let result: any = {};
  switch (message.type) {
    case 'state': break;
    case 'assemble': result.error = assemble(message.source, !message.keep); break;
    case 'translate': {
      result = translate(message.source);
      if (!result.error && !message.showOnly) result.error = assemble(result.text, true, true);
      break;
    }
    case 'run': cpu.Ausführen(); break;
    case 'step': cpu.Schritt(); break;
    case 'micro': cpu.MikroSchritt(); break;
    case 'reset': cpu.ZurückSetzen(); break;
    case 'detail':
      if (typeof message.value !== 'boolean') throw new Error('Ungültiger CPU-Modus');
      if (message.value !== detailed) {
        const next = message.value ? detail : simple;
        if (detailed && cpu.mikroStatus === lib.MikroSchritte.fetch_opcode) {
          lib.Cpu.prototype.Übertragen.call(cpu, next);
        } else {
          cpu.Übertragen(next);
        }
        cpu = next;
        detailed = message.value;
        cpu.AbbruchSchrankeSetzen(seconds);
        cpu.Melden('', '', '', '', '', true, cpu.pc.WertGeben(), -1, cpu.sp.WertGeben(), '', '');
      }
      break;
    case 'extended':
      if (typeof message.value !== 'boolean') throw new Error('Ungültiger erweiterter Modus');
      extended = message.value;
      cpu.ErweitertSetzen(extended);
      break;
    case 'format':
      if (!Number.isInteger(message.value) || message.value < 0 || message.value > 3) throw new Error('Ungültiges Anzeigeformat');
      format = message.value;
      for (const item of [detail, simple]) {
        item.UnsigendSetzen(format === 1);
        item.HexaSetzen(format === 2);
      }
      cpu.AnzeigeWiederholen();
      break;
    case 'limit':
      if (!Number.isFinite(message.value) || message.value <= 0) throw new Error('Die Abbruchschranke muss positiv sein');
      seconds = message.value;
      cpu.AbbruchSchrankeSetzen(seconds);
      break;
    case 'write':
      if (!Number.isInteger(message.address) || message.address < 0 || message.address > 65535) throw new Error('Adresse muss zwischen 0 und 65535 liegen');
      if (!Number.isInteger(message.value) || message.value < -32768 || message.value > 65535) throw new Error('Wert muss zwischen -32768 und 65535 liegen');
      memory.WortSetzen(message.address, message.value);
      cpu.AnzeigeWiederholen();
      break;
    default: throw new Error(`Unbekannte Aktion: ${message.type}`);
  }
  if (cpuError) result.runtimeError = cpuError;
  return { ...result, state: state() };
}

parentPort.on('message', message => {
  try {
    parentPort.postMessage({ id: message.id, result: handle(message) });
  } catch (error) {
    parentPort.postMessage({ id: message.id, error: error instanceof Error ? error.message : String(error), state: state() });
  }
});
