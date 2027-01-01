import { describe, expect, it } from 'vitest'

import { ebnfIsoIec14977, ebnfW3c } from './index.js'

describe('Pseudocode grammars', (): void => {
  it('exports an ISO/IEC 14977 grammar with the program structure', (): void => {
    expect(ebnfIsoIec14977).toContain('program =')
    expect(ebnfIsoIec14977).toContain('"endeprogramm"')
    expect(ebnfIsoIec14977).toContain('end of input')
  })

  it('exports a matching W3C grammar with statements and expressions', (): void => {
    expect(ebnfW3c).toContain('Program ::= ')
    expect(ebnfW3c).toContain('Statement ::= ')
    expect(ebnfW3c).toContain('Expression ::= ')
  })

  it('documents comments consistently in both grammar formats', (): void => {
    expect(ebnfIsoIec14977).toContain('comment = "//"')
    expect(ebnfW3c).toContain('Comment ::= "//"')
  })
})
