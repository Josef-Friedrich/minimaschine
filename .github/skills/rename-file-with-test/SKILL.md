---
name: rename-file-with-test
description: Rename a TypeScript source file and its colocated test file, update all references, and verify the rename without changing behavior.
---

# Renaming a TypeScript File and Its Test

Use this skill when asked to rename a TypeScript source file together with its corresponding `<name>.test.ts` file and update imports or other references to those paths.

## Procedure

1. **Inspect the scope**
   - Read repository instructions and inspect the source file, its colocated test, and nearby naming conventions.
   - Confirm the exact old and new paths for both files. The test should retain the `.test.ts` suffix, for example `src/example/old-name.ts` and `src/example/old-name.test.ts` become `src/example/new-name.ts` and `src/example/new-name.test.ts`.
   - Search the entire repository for references to the old paths and module specifiers. Check imports, re-exports, dynamic imports, test mocks, configuration, scripts, and documentation as applicable.
   - Distinguish references to the moved files from unrelated occurrences of the same words.

2. **Rename only the files**
   - Use a file-aware rename/refactor operation or `git mv` to rename both files while preserving their contents.
   - If the rename changes only letter casing, use an intermediate filename if required by the platform or Git.
   - Do not rename exported symbols, local identifiers, test descriptions, or runtime strings unless separately requested.

3. **Update path references**
   - Update every reference that points to either renamed file, including references in tests and non-TypeScript project files.
   - Preserve the repository's import-specifier convention. For example, when the project uses `.js` specifiers in TypeScript:

     ```ts
     import { Example } from './old-name.js'
     ```

     becomes:

     ```ts
     import { Example } from './new-name.js'
     ```

   - Do not use blind global replacement: change only references that resolve to the renamed paths, and leave unrelated names and content untouched.

4. **Validate**
   - Search again for the old source and test paths/specifiers. Review each remaining match and confirm it is not a stale reference.
   - Review the diff (including rename detection) to confirm the source and test contents are unchanged apart from necessary path-reference edits.
   - Run the focused test for the renamed test file and the narrowest applicable type-check/build. Follow repository instructions; for extension tests, use `pnpm --dir packages/vsce run test:unit -- <package-relative-test-path>` and run the type-check/build with `pnpm run check`.
   - Report the old and new paths, references updated, and validation commands/results. Surface any failed checks rather than implying the rename succeeded.

## Example

Renaming `packages/vsce/src/minimaschine/old-name.ts` and `packages/vsce/src/minimaschine/old-name.test.ts` to `new-name.ts` and `new-name.test.ts` also requires updating the test's source import and any imports elsewhere that resolve to `old-name`. Keep the exported API and test assertions unchanged.
