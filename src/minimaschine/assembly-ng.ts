/**
 * @module
 *
 * Parses assembly syntax without assembling or modifying machine state.
 * Both basic and extended addressing forms are recognized regardless of the
 * selected machine mode. Mnemonic, operand and label validation are separate
 * semantic concerns and are not performed here.
 *
 * All ranges are zero-based, half-open UTF-16 offsets into the original
 * source. Tokens cover the entire source, including whitespace, comments,
 * line endings and invalid input, so their text can be joined losslessly.
 * The line token lists include their line endings and partition the token list.
 * An invalid or incomplete operand can retain a partial structure; its line
 * tokens always retain any remaining unparsed text. In particular, `(SP)` is
 * syntactically indirect: its mode-dependent meaning is resolved later.
 */

export interface AssemblyRange {
  start: number
  end: number
}

export type AssemblyTokenKind =
  | 'identifier'
  | 'number'
  | 'colon'
  | 'plus'
  | 'minus'
  | 'dollar'
  | 'at'
  | 'openParen'
  | 'closeParen'
  | 'whitespace'
  | 'comment'
  | 'lineBreak'
  | 'invalid'

export interface AssemblyToken {
  kind: AssemblyTokenKind
  text: string
  range: AssemblyRange
}

export interface AssemblyDiagnostic {
  message: string
  range: AssemblyRange
}

export interface AssemblyOperand {
  kind:
    | 'direct'
    | 'indirect'
    | 'immediate'
    | 'offset'
    | 'offsetIndirect'
    | 'offsetImmediate'
    | 'invalid'
  range: AssemblyRange
  prefix?: AssemblyToken
  sign?: AssemblyToken
  value?: AssemblyToken
  openParen?: AssemblyToken
  register?: AssemblyToken
  closeParen?: AssemblyToken
}

export interface AssemblyLine {
  /**
   * Includes the line ending, if present.
   */
  range: AssemblyRange
  tokens: AssemblyToken[]
  label?: {
    name: AssemblyToken
    colon: AssemblyToken
  }
  instruction?: {
    mnemonic: AssemblyToken
    operand?: AssemblyOperand
  }
}

export interface AssemblyParseResult {
  source: string
  tokens: AssemblyToken[]
  lines: AssemblyLine[]
  diagnostics: AssemblyDiagnostic[]
}

function isIdentifierStart(character: string): boolean {
  return /^[A-Za-z_ÄÖÜäöüß]$/.test(character)
}

function isIdentifierPart(character: string): boolean {
  const upper = character.toUpperCase()
  return (
    (upper >= 'A' && upper <= 'Z') ||
    (character >= '0' && character <= '9') ||
    upper === 'Ä' ||
    upper === 'Ö' ||
    upper === 'Ü' ||
    character === 'ß' ||
    character === '_' ||
    character === '$'
  )
}

function tokenize(
  source: string,
  diagnostics: AssemblyDiagnostic[]
): AssemblyToken[] {
  const tokens: AssemblyToken[] = []
  const punctuation: Partial<Record<string, AssemblyTokenKind>> = {
    ':': 'colon',
    '+': 'plus',
    '-': 'minus',
    $: 'dollar',
    '@': 'at',
    '(': 'openParen',
    ')': 'closeParen'
  }
  let position = 0
  while (position < source.length) {
    const start = position
    const character = source[position]
    let kind: AssemblyTokenKind
    if (character === ' ' || character === '\t') {
      kind = 'whitespace'
      while (source[position] === ' ' || source[position] === '\t') {
        position++
      }
    } else if (character === '#') {
      kind = 'comment'
      while (
        position < source.length &&
        source[position] !== '\r' &&
        source[position] !== '\n'
      ) {
        position++
      }
    } else if (character === '\r' || character === '\n') {
      kind = 'lineBreak'
      position += character === '\r' && source[position + 1] === '\n' ? 2 : 1
    } else if (character >= '0' && character <= '9') {
      kind = 'number'
      if (character === '0' && /[xX]/.test(source[position + 1] ?? '')) {
        position += 2
        const digits = position
        while (
          position < source.length &&
          /[0-9A-Fa-f]/.test(source[position])
        ) {
          position++
        }
        if (position === digits) {
          kind = 'invalid'
        }
      } else {
        while (position < source.length && /[0-9]/.test(source[position])) {
          position++
        }
      }
    } else if (isIdentifierStart(character)) {
      kind = 'identifier'
      position++
      while (position < source.length && isIdentifierPart(source[position])) {
        position++
      }
    } else {
      kind = punctuation[character] ?? 'invalid'
      const codePoint = source.codePointAt(position)!
      position += codePoint > 0xffff ? 2 : 1
    }
    const token = {
      kind,
      text: source.slice(start, position),
      range: { start, end: position }
    }
    tokens.push(token)
    if (kind === 'invalid') {
      diagnostics.push({
        message: 'Ungültiges Zeichen oder Zahl',
        range: token.range
      })
    }
  }
  return tokens
}

class LineParser {
  private position = 0
  private readonly significant: AssemblyToken[]

  constructor(
    private readonly line: AssemblyLine,
    private readonly diagnostics: AssemblyDiagnostic[]
  ) {
    this.significant = line.tokens.filter(
      (token) =>
        token.kind !== 'whitespace' &&
        token.kind !== 'comment' &&
        token.kind !== 'lineBreak'
    )
  }

  private peek(): AssemblyToken | undefined {
    return this.significant[this.position]
  }

  private take(kind: AssemblyTokenKind): AssemblyToken | undefined {
    const token = this.peek()
    if (token?.kind !== kind) {
      return undefined
    }
    this.position++
    return token
  }

  private error(message: string): void {
    const token = this.peek()
    const offset =
      this.significant[this.position - 1]?.range.end ?? this.line.range.start
    this.diagnostics.push({
      message,
      range: token?.range ?? { start: offset, end: offset }
    })
  }

  private value(operand: AssemblyOperand): void {
    operand.sign = this.take('plus') ?? this.take('minus')
    operand.value = this.take('identifier') ?? this.take('number')
    if (!operand.value && this.peek()?.kind !== 'invalid') {
      this.error('Zahl oder Bezeichner erwartet')
    }
  }

  private stackSuffix(operand: AssemblyOperand): void {
    operand.openParen = this.take('openParen')
    if (!operand.openParen) {
      this.error("'(' erwartet")
      return
    }
    operand.register = this.take('identifier')
    if (!operand.register || !['SP', 'sp'].includes(operand.register.text)) {
      this.errorAtRegister(operand.register)
    }
    operand.closeParen = this.take('closeParen')
    if (!operand.closeParen) {
      this.error("')' erwartet")
    }
  }

  private errorAtRegister(register: AssemblyToken | undefined): void {
    if (register) {
      this.diagnostics.push({ message: "'SP' erwartet", range: register.range })
    } else {
      this.error("'SP' erwartet")
    }
  }

  private operand(): AssemblyOperand {
    const start = this.peek()!.range.start
    const operand: AssemblyOperand = {
      kind: 'direct',
      range: { start, end: start }
    }
    const prefix = this.take('dollar') ?? this.take('at')
    if (prefix) {
      operand.prefix = prefix
      operand.kind = prefix.kind === 'dollar' ? 'immediate' : 'offsetIndirect'
      if (prefix.kind !== 'at' || this.peek()?.kind !== 'openParen') {
        this.value(operand)
      }
      if (prefix.kind === 'at' || this.peek()?.kind === 'openParen') {
        if (prefix.kind === 'dollar') {
          operand.kind = 'offsetImmediate'
        }
        this.stackSuffix(operand)
      }
    } else if (this.peek()?.kind === 'openParen') {
      operand.kind = 'indirect'
      operand.openParen = this.take('openParen')
      this.value(operand)
      operand.closeParen = this.take('closeParen')
      if (!operand.closeParen) {
        this.error("')' erwartet")
      }
    } else if (
      this.peek()?.kind === 'identifier' ||
      this.peek()?.kind === 'number' ||
      this.peek()?.kind === 'plus' ||
      this.peek()?.kind === 'minus'
    ) {
      this.value(operand)
      if (this.peek()?.kind === 'openParen') {
        operand.kind = 'offset'
        this.stackSuffix(operand)
      }
    } else {
      operand.kind = 'invalid'
      if (this.peek()?.kind !== 'invalid') {
        this.error('Operand erwartet')
      }
      this.position++
    }
    operand.range.end = this.significant[this.position - 1]?.range.end ?? start
    return operand
  }

  parse(): void {
    const first = this.take('identifier')
    if (!first) {
      if (this.peek() && this.peek()?.kind !== 'invalid') {
        this.error('Bezeichner erwartet')
      }
      return
    }
    const colon = this.take('colon')
    if (colon) {
      this.line.label = { name: first, colon }
      if (!this.peek()) {
        return
      }
    }
    const mnemonic = colon ? this.take('identifier') : first
    if (!mnemonic) {
      if (this.peek()?.kind !== 'invalid') {
        this.error('Befehl erwartet')
      }
      return
    }
    this.line.instruction = { mnemonic }
    if (this.peek()) {
      this.line.instruction.operand = this.operand()
    }
    if (this.peek() && this.peek()?.kind !== 'invalid') {
      this.error('Unerwartetes Token')
    }
  }
}

/**
 * Parse a source document while retaining all input, even on syntax errors. A
 * final newline produces an empty final line. If no token follows missing
 * syntax, its diagnostic has an empty range at the insertion position.
 */
export function parseAssembly(source: string): AssemblyParseResult {
  const diagnostics: AssemblyDiagnostic[] = []
  const tokens = tokenize(source, diagnostics)
  const lines: AssemblyLine[] = []
  let lineTokens: AssemblyToken[] = []
  let start = 0
  for (const token of tokens) {
    lineTokens.push(token)
    if (token.kind === 'lineBreak') {
      lines.push({ range: { start, end: token.range.end }, tokens: lineTokens })
      lineTokens = []
      start = token.range.end
    }
  }
  lines.push({ range: { start, end: source.length }, tokens: lineTokens })
  for (const line of lines) {
    new LineParser(line, diagnostics).parse()
  }
  return { source, tokens, lines, diagnostics }
}
