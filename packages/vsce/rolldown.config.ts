import { defineConfig } from 'rolldown'

// The VSIX is packaged without node_modules, and webviews cannot resolve bare
// module specifiers, so workspace dependencies are bundled into dist/.
export default defineConfig([
  {
    input: { extension: 'src/extension.ts', worker: 'src/worker.ts' },
    platform: 'node',
    external: ['vscode'],
    output: { dir: 'dist', format: 'esm' }
  },
  {
    input: { cpu: 'src/web-views/cpu.ts', memory: 'src/web-views/memory.ts' },
    platform: 'browser',
    output: { dir: 'dist/web-views', format: 'esm' }
  }
])
