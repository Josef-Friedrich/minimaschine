---
name: jsdoc
description: Complete or improve English JSDoc documentation for TypeScript declarations, using repository style and preserving existing links.
---

# Writing and Completing JSDoc

Use this skill when asked to add or complete JSDoc comments for TypeScript declarations.

## Procedure

1. **Inspect the declarations**
   - Read the complete target file and its directly relevant tests and callers.
   - Identify every public export, class, constructor, method, function, property, interface, and type that lacks sufficient documentation.
   - Determine parameter names and types directly from the signatures. Do not infer names or meanings from comments alone.

2. **Write documentation in English**
   - Document in clear, concise English while preserving established German terminology, identifiers, and user-facing strings.
   - Start method and function summaries with imperative verbs, such as `Add`, `Report`, `Return`, or `Create`.
   - Describe behavior and observable results rather than restating implementation details.

3. **Complete missing tags**
   - At the beginning of every TypeScript file, insert a `@module` block comment that contains a summary of all the code in that file.
   - Document all attributes, including private attributes.
   - Add `@param <name> - <description>` for every parameter, including optional parameters.
   - Mark optional parameters with wording such as `Optional ...` when this is useful.
   - Add `@returns <description>` to every non-`void` return value.
   - Describe boolean returns explicitly, for example:

     ```ts
     @returns `true` if at least one error has been recorded; otherwise `false`.
     ```

   - Describe optional or union returns explicitly, including `undefined` when the signature permits it:

     ```ts
     @returns The source position, or `undefined` if it was not recorded.
     ```

   - Do not add `@returns` to constructors or functions that return `void`.
   - Preserve existing `@see`, `@module`, `{@link ...}`, and source-location tags. Add tags only where missing unless the task explicitly requests broader documentation changes.

4. **Follow repository formatting**
   - Place the summary first, followed by parameter and return tags, and then existing structural or source tags.
   - Separate tag sections with blank lines when the file already uses that style.
   - Use backticks for literal booleans, `undefined`, values, and symbols.
   - Keep one parameter or return description per JSDoc tag.
   - There should be an empty line before every block comment.

5. **Use the attached example as a model**
   - Match the style demonstrated by `packages/vsce/src/minimaschine/error-manager.ts`:

     ```ts
     /**
      * Add an error message and its one-based source location.
      *
      * @param message - Error message to record.
      * @param line - One-based source line number.
      * @param position - Optional one-based source column or position.
      *
      * @see {@link https://example.com/source|Original source code}
      */
     addError(message: string, line: number, position?: number): void {
       // Implementation.
     }
     ```

     ```ts
     /**
      * Report whether at least one error has been recorded.
      *
      * @returns `true` if at least one error has been recorded; otherwise `false`.
      */
     hasErrors(): boolean {
       return true
     }
     ```

6. **Validate and report**
   - Review the diff to ensure every parameter and non-`void` return has a matching JSDoc tag.
   - Preserve method signatures and runtime behavior.
   - Run `pnpm run check` for TypeScript documentation changes when dependencies are available.
   - Report the updated file and validation result. Surface failures rather than presenting them as successful checks.
