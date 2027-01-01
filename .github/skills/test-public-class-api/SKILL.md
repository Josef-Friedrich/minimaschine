---
name: test-public-class-api
description: Write complete Vitest unit tests for every public attribute and method of a TypeScript class.
---

# Test a TypeScript Class Public API

Use this skill when a task requires tests for every public attribute and method of a TypeScript class.

## Procedure

1. **Inspect the class and its contract**
   - Read the complete source file, public types, existing tests, relevant callers, and documentation.
   - Inventory all public instance attributes and methods.
   - Exclude the constructor, private members, protected members, inherited implementation details, and members outside the requested class API.

2. **Create or identify the test file**
   - Place the test beside the source and name it `<source-name>.test.ts`.
   - Extend an existing test file if it already exists.
   - Import Vitest utilities and the class using the `.js` extension.

3. **Group the class tests in one describe block**
   - Instantiate a fresh class instance for each test through `beforeEach`.
   - Do not create shared mutable state outside the instance setup.
   - Keep a separate `test` or `it` block for every public attribute and method.

4. **Derive cases from the observable API contract**
   - For public attributes:
     - Test the initial state.
     - Test meaningful assignments or mutations.
     - Test relevant boundaries and optional values.
   - For public methods:
     - Test normal behavior.
     - Test empty, absent, or undefined inputs when applicable.
     - Test first-result or cumulative behavior when the method reads a collection.
     - Test relevant boundaries and edge cases.
   - Base expectations on the documented or established contract, not only on implementation details.

5. **Write the tests in the local style**

   ```ts
   import { beforeEach, describe, expect, test } from 'vitest'

   import { ExampleClass } from './example-class.js'

   describe('ExampleClass', (): void => {
     let instance: ExampleClass

     beforeEach((): void => {
       instance = new ExampleClass()
     })

     test('publicProperty is initially empty', (): void => {
       expect(instance.publicProperty).toEqual([])
     })

     test('publicProperty stores assigned values', (): void => {
       instance.publicProperty.push(1)

       expect(instance.publicProperty).toEqual([1])
     })

     test('publicMethod performs its public behavior', (): void => {
       expect(instance.publicMethod()).toBe('expected result')
     })
   })
   ```

   Adjust assertions to the actual public API. The example method call is illustrative and must not invent behavior not defined by the class.

6. **Validate and report**
   - Run the focused unit test:

     ```bash
     pnpm --dir packages/vsce run test:unit -- src/path/source-name.test.ts
     ```

   - Fix failures caused by incorrect tests or assumptions.
   - Do not change production behavior only to satisfy a test unless the task explicitly requests that behavior change.
   - Report the test file, public attributes and methods covered, and validation result.
