# @minimaschine/core

Kernbibliothek der Minimaschine: Assembler, Übersetzer für Minisprache und
Pseudocode, CPU, Speicher und Fehlerverwaltung.

```js
import { ErrorManager, Memory, Parser, Scanner } from '@minimaschine/core'

const memory = new Memory()
const errors = new ErrorManager()
new Parser(new Scanner('LOADI 42\nHALT'), memory, errors, false).parse()
```

Die SVG-Darstellung der CPU benötigt ein DOM und liegt deshalb im eigenen
Einstiegspunkt `@minimaschine/core/cpu-images`.
