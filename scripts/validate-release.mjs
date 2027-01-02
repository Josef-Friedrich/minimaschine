import { readFileSync } from 'node:fs'

const packages = {
  vsce: { prefix: 'vsce-v', manifest: '../packages/vsce/package.json' },
  'core-ng': {
    prefix: 'core-ng-v',
    manifest: '../packages/core-ng/package.json'
  }
}

const target = process.argv[2]
if (!Object.hasOwn(packages, target)) {
  throw new Error(`Unknown release target: ${target}`)
}

const { prefix, manifest } = packages[target]
const tag = process.env.GITHUB_REF_NAME
const { version } = JSON.parse(readFileSync(new URL(manifest, import.meta.url)))
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/

if (
  !tag?.startsWith(prefix) ||
  !versionPattern.test(tag.slice(prefix.length))
) {
  throw new Error(`Invalid release tag: ${tag}. Expected ${prefix}X.Y.Z.`)
}
if (tag !== `${prefix}${version}`) {
  throw new Error(
    `Tag ${tag} does not match ${target} package version ${version}.`
  )
}
