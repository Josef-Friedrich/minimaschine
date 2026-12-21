---
name: identifiers-de-to-en-translation
description: Safely translate or standardize identifiers across TypeScript source and related tests while preserving behavior and updating call sites.
---

# Translating TypeScript Identifiers

Use this skill when renaming identifiers in one or more TypeScript files, especially when translating names to English or bringing names into idiomatic TypeScript casing.

## Procedure

1. **Establish scope and inventory**
   - Inspect the target source, its tests, repository guidance, and all in-repository references to the affected declarations.
   - Distinguish identifiers declared by the target code from imported APIs. Rename an imported API only when its definition and all required callers are in scope.
   - Identify exported classes, methods, and properties. Their names are public API, even when they are only used internally in the current repository.
   - If a public rename may break downstream consumers and compatibility requirements are unspecified, ask whether to retain aliases. Do not silently add aliases or promise compatibility.

2. **Choose idiomatic names**
   - Follow nearby TypeScript conventions: `PascalCase` for classes and types; `camelCase` for methods, properties, parameters, and local variables; use the repository's existing convention for constants.
   - Choose precise English names that describe the existing meaning. Do not alter behavior as part of a naming-only change.

3. **Rename safely**
   - Prefer TypeScript-aware rename/refactor tooling or AST-based edits that distinguish identifiers from strings and comments.
   - Avoid blind global text replacement. It can change diagnostics, source examples, serialized data, or template-literal text, and can miss references inside template interpolations.
   - Update relevant documentation tags such as `@param` when parameter names change.
   - Preserve user-facing wording, language-specific syntax, serialized keys, and test fixture contents unless the request explicitly includes them. For example, renaming a property `quelle` to `source` does not mean changing an error string such as `'Zahl erwartet'`.
   - Avoid modifying links (`{@link ...}`) within `@see` tags.

4. **Update dependents**
   - Update direct call sites, tests, and tightly coupled documentation in the same change.
   - Update tests to use the new names while keeping assertions for existing behavior and output unchanged.
   - Do not leave a mix of old and new names in the affected API. Old names may remain intentionally in preserved user-facing text or in APIs outside the requested scope.

5. **Validate**
   - Search the repository for affected old identifiers and review each remaining match to determine whether it is intentionally preserved or outside scope.
   - Review the diff for accidental string, fixture, or behavior changes.
   - Run the narrowest relevant tests, then the repository's type-check/build when call sites or exported types changed. Format only the files changed.

## Example

For an identifier-only rename:

```ts
scanner.NächstesToken()
scanner.bezeichner
```

becomes:

```ts
scanner.nextToken()
scanner.identifier
```

Keep unrelated runtime text such as `'Bezeichner erwartet'` unchanged, and update any in-repository caller of an exported method whose name changed.
