import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

function validate(target, tag) {
  return spawnSync(
    process.execPath,
    [fileURLToPath(new URL('./validate-release.mjs', import.meta.url)), target],
    {
      encoding: 'utf8',
      env: { ...process.env, GITHUB_REF_NAME: tag }
    }
  )
}

describe('release tag validation', () => {
  for (const target of ['vsce', 'core-ng']) {
    const { version } = JSON.parse(
      readFileSync(
        new URL(`../packages/${target}/package.json`, import.meta.url)
      )
    )
    it(`accepts the matching ${target} tag`, () => {
      assert.equal(validate(target, `${target}-v${version}`).status, 0)
    })
    it(`rejects invalid and mismatched ${target} tags`, () => {
      for (const tag of [
        `${target}-v01.0.0`,
        `${target}-v999999.0.0`,
        `v${version}`,
        `${target === 'vsce' ? 'core-ng' : 'vsce'}-v${version}`
      ]) {
        assert.notEqual(validate(target, tag).status, 0, tag)
      }
    })
  }
  it('rejects unknown release targets', () => {
    assert.notEqual(validate('unknown', 'unknown-v0.1.0').status, 0)
  })
})
