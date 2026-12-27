# Formatter

Die Parser-Grundlage und mögliche Ansätze für Editorfunktionen sind unter
[Parser für Assembler und Editorfunktionen](parser.md) beschrieben.

Example

<!-- After /home/jf/repos/vsce/minimaschine/examples/wiedemann/fakultaet.mia -->

```
            LOADI 6
            PUSH
            JSR   factorial
            REL   $1
            STORE result
            HOLD

factorial:
            LOAD  1(SP)
            JNE   recursion
            LOADI 1
            RTS

recursion:
            SUBI  1
            PUSH
            JSR   factorial
            REL   $1
            MUL   1(SP)
            RTS
result:
            WORD  0
```

```jsonc
{
  // whitespace
  "trimTrailingWhitespace": true,
  "useTabs": false,
  "whiteSpaceAfterCommentSign": true,
  "singleBlankLines": true,
  "trimFinalNewlines": true,
  // operators
  "indentOperators": true,
  "alignOperatorsOnLabels": true,
  "uppercaseOpertors": true,
  // operands
  "alignOperands": true,
  // labels
  "labelsOnSeparateLine": false,
  "forceBlankLineBeforeLabel": false
}
```

### `alignOperands`

#### `alignOperands: true`

```
LOADI 6
PUSH
JSR   factorial
REL   $1
STORE result
```

#### `alignOperands: false`

```
LOADI 6
PUSH
JSR factorial
REL $1
STORE result
```

### `trimTrailingWhitespace`

#### `trimTrailingWhitespace: false`

```
LOADI·6·
PUSH··
JSR→factorial→
```

#### `trimTrailingWhitespace: true`

```
LOADI·6
PUSH
JSR→factorial
```
