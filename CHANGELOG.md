# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.0] - 2026-12-25

### Added

- Minisprache support in the VS Code extension, including syntax highlighting,
  new-file commands, translation, and execution.
- Pseudocode syntax highlighting and language-specific editor actions.
- CPU commands in the command palette for running, stepping, micro-stepping,
  and resetting programs.
- A publishable npm package with a `minimaschine` command-line interface,
  package exports, generated API documentation, and automated publishing.
- VS Code integration tests for CPU controls and memory display formats.

### Changed

- Assembly operand types are integrated consistently across the machine,
  command-line interface, and documentation.
- Build, test, and packaging output paths are corrected and build scripts now
  work consistently across platforms.
- The repository structure, package metadata, and test setup are prepared for
  npm and VS Code extension publishing.

### Fixed

- The Minisprache editor action now applies only to `.mis` files.
- Webview stylesheet resources and machine worker startup work correctly
  while running or debugging.

## [0.2.0] - 2026-12-15

### Added

- Pseudocode translation to assembler with a command to show the generated
  assembler text.
- Commands to create new assembler and pseudocode files.
- Editor title actions for assembling and translating source files.
- Automated unit and integration test execution with GitHub Actions.

### Changed

- CPU and memory views now open together after assembly.
- Webview and Minimaschine source files use a consistent structure and naming.
- Expanded documentation, linting, formatting, and test coverage.

## [0.1.0] - 2026-12-14

### Added

- VS Code extension commands to assemble Minimaschine programs, translate
  pseudocode, and view the generated assembler.
- Interactive CPU and memory views with execution controls, detailed and
  extended modes, editable memory, and configurable display formats.
- Minimaschine assembler syntax highlighting and source diagnostics.
- Example assembler and pseudocode programs.
