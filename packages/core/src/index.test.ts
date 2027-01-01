import { describe, expect, it } from 'vitest'

import { languages } from './index.js'
import * as pseudo from './languages/pseudo/index.js'

describe('Library entry point', (): void => {
  it('exports the pseudocode language API', (): void => {
    expect(languages.pseudo).toBe(pseudo)
  })

  it('does not expose an unrelated language module', (): void => {
    expect(Object.keys(languages)).toEqual(['pseudo'])
  })
})
