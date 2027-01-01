---
name: test-module
description: Create or extend focused Vitest unit tests alongside a TypeScript source file, following this repository's testing conventions.
---

# Writing TypeScript Unit Tests

Use this skill when asked to add unit tests for a TypeScript source file.

## Procedure

1. **Inspect the target and its context**
   - Read the complete source file, its public types and exports, any existing tests, and directly relevant callers or documentation.
   - Follow repository instructions and nearby test conventions. Extension tests are colocated under `packages/vsce/src/` and use Vitest.
   - Use `packages/vsce/src/minimaschine/register.ts` and `packages/vsce/src/minimaschine/register.test.ts` as a concrete example of source-to-test mapping and test style.

2. **Choose the test file**
   - Place the test beside its source and name it `<source-name>.test.ts`. For example, tests for `packages/vsce/src/minimaschine/register.ts` belong in `packages/vsce/src/minimaschine/register.test.ts`.
   - Extend an existing test file rather than replacing it. Create the file only if it does not exist.

3. **Derive focused cases**
   - Cover observable behavior of the public API: normal behavior, meaningful boundaries, and relevant edge cases.
   - Derive expected results from the documented or established contract, not just from the implementation. If intended behavior is unclear, ask before locking in an assumption.
   - Prefer a few behavior-focused tests over one test per line or assertions about private implementation details.
   - Use `it.each` for related input/output cases when it improves clarity. Use mocks only when an external interaction needs to be observed or controlled.

4. **Write tests in the local style**
   - Import `describe`, `expect`, and `it` from `vitest`; import the source using the `.js` extension, as in `import { Register } from './register.js'`.
   - Group cases by the class or behavior using `describe`, and give each `it` a clear behavior-oriented description.
   - Keep assertions explicit and deterministic. Follow nearby TypeScript formatting and types.
   - For example, a small test for `Register` can assert its initial value and signed 16-bit boundary behavior; the existing `register.test.ts` demonstrates broader wrapping, increment, decrement, and table-driven cases.

5. **Validate and report**
   - Run the focused unit test with `pnpm --dir packages/vsce run test:unit -- <package-relative-test-path>`, for example `pnpm --dir packages/vsce run test:unit -- src/minimaschine/register.test.ts`.
   - Fix failures caused by the new tests or their assumptions. Do not change production behavior merely to make a test pass unless the task also requests a behavior change.
   - Summarize the test file created or extended, behaviors covered, and validation result.
