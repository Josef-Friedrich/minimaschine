/**
 * Pseudocode is often perceived as an informal description of algorithmic
 * structures without precise definitions of its structural elements. However,
 * pseudocode is a precisely defined language, as it is in the Cornelsen
 * textbooks. In addition to the typical algorithmic elements, such as single-
 * and double-sided conditional statements, loops with entry and exit
 * conditions, and counting loops, multiple selection and iteration over all
 * elements of an array are also implemented. Subprograms (methods or
 * procedures) are also available.
 *
 * All mathematical operators (addition, subtraction, multiplication, division,
 * and remainder of division), comparisons, and the logical operations AND, OR,
 * and NOT are included in the terms. The operator hierarchy corresponds to the
 * languages used in the classroom.
 *
 * Due to the simplicity of the target machine, certain restrictions are
 * necessary. For example, there is no support for floating-point numbers
 * because the Minimaschine does not support them. Classes and objects are not
 * supported. As in assembly language programming, the results of algorithms
 * must be stored in memory. Variables are initialized directly at the beginning
 * of a program.
 *
 * https://schule.awiedemann.de/manualmini/pseudocode.html
 *
 * @module
 */

/*
The original EBNF

```ebnf
Programm =
    Kopf [ Variablenvereinbarung ] { Prozedurvereinbarung } Rumpf .
Kopf =
    "PROGRAM" Bezeichner ";" .
Rumpf =
    "BEGIN" Anweisungsfolge "END" Bezeichner "." .
Variablenvereinbarung =
    "VAR" Variable { "," Variable } ";" .
Variable =
    Bezeichner [ "[" Zahl "]" ] .
Prozedurvereinbarung =
    ( "PROCEDURE" | "FUNCTION" ) Bezeichner "(" [ Parameterliste ] ")" [ Variablenvereinbarung ]
    "BEGIN" Anweisungsfolge "END" Bezeichner ";" .
Parameterliste =
    Parameter { "," Parameter } .
Parameter =
    [ "VAR" ] Bezeichner [ "[" Zahl "]" ] .
Anweisungsfolge =
    Anweisung { ";" Anweisung } .
Anweisung =
    [ Zuweisung | BedingteAnweisung | WiederholungMitEingangsbedingung |
    WiederholungMitAusgangsbedingung | ZaehlWiederholung
    | Prozeduraufruf | ReturnAnweisung ] .
Zuweisung =
    Bezeichner [ "[" Ausdruck "]" ] ":=" Ausdruck .
BedingteAnweisung =
    "IF" Bedingung "THEN" Anweisungsfolge
    [ "ELSE" Anweisungsfolge ] "END" .
WiederholungMitEingangsbedingung =
    "WHILE" Bedingung "DO" Anweisungsfolge "END" .
WiederholungMitAusgangsbedingung =
    "REPEAT" Anweisungsfolge "UNTIL" Bedingung .
ZaehlWiederholung =
    "FOR" Bezeichner ":=" Ausdruck "TO" Ausdruck
    [ "BY" [ "+" | "-" ] Zahl ] "DO" Anweisungsfolge "END" .
Prozeduraufruf =
    Bezeichner "(" [ Ausdruck { "," Ausdruck } ] ")" .
ReturnAnweisung =
    "RETURN" [ Ausdruck ] .
Bedingung =
    Ausdruck ( "=" | "<>" | ">" | ">=" | "<" | "<=" ) Ausdruck .
Ausdruck =
    [ "+" | "-" ] Term { ( "+" | "-" ) Term } .
Term =
    Faktor { ( "*" | "/" | "%" ) Faktor } .
Faktor =
    Bezeichner [ "[" Ausdruck "]" ] | Zahl | "(" Ausdruck ")" | Funktionsaufruf .
Funktionsaufruf =
    Bezeichner "(" [ Ausdruck { "," Ausdruck } ] ")" .
Bezeichner =
    "A" .. "Z" | "a" .. "z" { "A" .. "Z" | "a" .. "z" | "0" .. "9" | "_" | "$" } .
Zahl =
    "0" .. "9" { "0" .. "9" } .
```
*/

/**
 * ISO/IEC 14977 grammar of the extended pseudocode parser.
 *
 * This describes normal parsing, not error recovery or unintended token
 * consumption. Type checking, declaration lookup, numeric limits and other
 * semantic checks are outside the grammar.
 */
export const ebnfIsoIec14977 = `(* The scanner skips spaces, horizontal tabs and carriage returns between
   tokens. It uses maximal munch for identifiers, numbers and operators;
   whitespace cannot be inserted within a token. Keywords are case-sensitive.
   A comment produces a line token, including when it ends at end of input. *)

program =
    "programm", identifier, line,
    { variable declaration | method declaration | line },
    block, "endeprogramm", { line }, end of input ;

variable declaration =
    ( "attribut" | "var" ), identifier list, ":", type, line ;
(* The parser accepts missing and trailing commas in identifier lists. *)
identifier list =
    identifier, { [ "," ], identifier }, [ "," ] ;

(* The current parser requires at least one statement in a method body:
   it does not consume "endemethode" when the body is empty. *)
method declaration =
    "methode", identifier, "(", [ parameter list ], ")",
    [ "->", type ], line,
    { variable declaration | line },
    statement, block, "endemethode" ;
(* A trailing comma is also accepted in parameter lists. *)
parameter list =
    parameter, { ",", parameter }, [ "," ] ;
parameter =
    identifier, ":", type ;
type =
    identifier | "FELD", "<", identifier, ">", "[", number, "]" ;

block = { statement | line } ;
statement =
    ( assignment | conditional statement | multiple choice statement
    | return statement | procedure call | while statement | until statement
    | count statement | for all statement ), line ;
assignment =
    identifier, [ "[", expression, "]" ], "=", expression ;
procedure call =
    identifier, "(", [ expression, { ",", expression } ], ")" ;
return statement = "return", [ expression ] ;

expression = and expression, { "oder", and expression } ;
and expression = comparison expression, { "und", comparison expression } ;
comparison expression =
    additive expression, [ comparison operator, additive expression ] ;
comparison operator = "==" | "!=" | "<>" | "<" | ">" | "<=" | ">=" ;
additive expression =
    multiplicative expression, { ( "+" | "-" ), multiplicative expression } ;
multiplicative expression =
    factor, { ( "*" | "/" | "%" ), factor } ;
factor =
    ( "+" | "-" | "nicht" ), factor
    | procedure call
    | identifier, [ "[", expression, "]" ]
    | number
    | "(", expression, ")" ;

conditional statement =
    "falls", expression, "dann", line, block,
    { "sonstfalls", expression, "dann", line, block },
    [ "sonst", line, block ], "endefalls" ;
multiple choice statement =
    "unterscheide", expression, line,
    { "fall", number, { ",", number }, ":", line, block },
    [ "sonst", ":", line, block ], "endeunterscheide" ;
while statement =
    "wiederhole", "solange", expression, line, block, "endewiederhole" ;
until statement =
    "wiederhole", block, "bis", expression ;
count statement =
    "zähle", identifier, "von", expression, "bis", expression,
    [ "schritt", [ "+" | "-" ], number ],
    line, block, "endezähle" ;
for all statement =
    "für", ( "alle" | "jedes" ), identifier, "in", expression,
    line, block, "endefür" ;

identifier = ( letter, { identifier continuation } ) - keyword ;
identifier continuation =
    ? a UTF-16 code unit c for which ECMAScript c.toUpperCase() is lexicographically between A and Z inclusive, or equals Ä, Ö or Ü, or c is ß, an underscore, or an ASCII digit ? ;
letter =
    "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "J" | "K" | "L" | "M" |
    "N" | "O" | "P" | "Q" | "R" | "S" | "T" | "U" | "V" | "W" | "X" | "Y" | "Z" |
    "Ä" | "Ö" | "Ü" |
    "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k" | "l" | "m" |
    "n" | "o" | "p" | "q" | "r" | "s" | "t" | "u" | "v" | "w" | "x" | "y" | "z" |
    "ä" | "ö" | "ü" | "ß" ;
keyword =
    "programm" | "endeprogramm" | "attribut" | "var" | "FELD"
    | "methode" | "endemethode" | "return"
    | "falls" | "dann" | "sonstfalls" | "sonst" | "endefalls"
    | "wiederhole" | "solange" | "endewiederhole" | "bis"
    | "zähle" | "von" | "schritt" | "endezähle"
    | "für" | "alle" | "jedes" | "in" | "endefür"
    | "unterscheide" | "fall" | "endeunterscheide"
    | "und" | "oder" | "nicht" ;
number = digit, { digit } ;
digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" ;
line = line feed | comment ;
comment = "//", { ? any UTF-16 code unit except line feed ? },
    ( line feed | end of input ) ;
line feed = ? the line feed character U+000A ? ;
end of input = ? end of input, without consuming a character ? ;
`

/**
 * W3C EBNF transcription of {@link ebnfIsoIec14977}.
 *
 * The complete input must match Program; lexical and semantic constraints not
 * expressible in W3C EBNF are described in the grammar.
 */
export const ebnfW3c = `/* The scanner skips spaces, horizontal tabs and carriage returns between
   tokens, but not within them. It uses maximal munch for identifiers,
   numbers and operators. Keywords are case-sensitive. A comment consumes
   through the next line feed, or through end of input if there is none,
   and produces one Line token. The complete input must match Program.
   Type checking, declaration lookup, numeric limits and error recovery are
   outside this grammar. */

Program ::= "programm" Identifier Line
    (VariableDeclaration | MethodDeclaration | Line)*
    Block "endeprogramm" Line*

VariableDeclaration ::= ("attribut" | "var") IdentifierList ":" Type Line
/* The parser accepts missing and trailing commas in identifier lists. */
IdentifierList ::= Identifier (","? Identifier)* ","?

/* The parser does not consume "endemethode" if the method body is empty. */
MethodDeclaration ::= "methode" Identifier "(" ParameterList? ")"
    ("->" Type)? Line
    (VariableDeclaration | Line)*
    Statement Block "endemethode"
/* The parser also accepts a trailing comma in parameter lists. */
ParameterList ::= Parameter ("," Parameter)* ","?
Parameter ::= Identifier ":" Type
Type ::= Identifier | "FELD" "<" Identifier ">" "[" Number "]"

Block ::= (Statement | Line)*
Statement ::= (Assignment | ConditionalStatement | MultipleChoiceStatement
    | ReturnStatement | ProcedureCall | WhileStatement | UntilStatement
    | CountStatement | ForAllStatement) Line
Assignment ::= Identifier ("[" Expression "]")? "=" Expression
ProcedureCall ::= Identifier "(" (Expression ("," Expression)*)? ")"
ReturnStatement ::= "return" Expression?

Expression ::= AndExpression ("oder" AndExpression)*
AndExpression ::= ComparisonExpression ("und" ComparisonExpression)*
ComparisonExpression ::= AdditiveExpression (ComparisonOperator AdditiveExpression)?
ComparisonOperator ::= "==" | "!=" | "<>" | "<" | ">" | "<=" | ">="
AdditiveExpression ::= MultiplicativeExpression (("+" | "-") MultiplicativeExpression)*
MultiplicativeExpression ::= Factor (("*" | "/" | "%") Factor)*
Factor ::= ("+" | "-" | "nicht") Factor
    | ProcedureCall
    | Identifier ("[" Expression "]")?
    | Number
    | "(" Expression ")"

ConditionalStatement ::= "falls" Expression "dann" Line Block
    ("sonstfalls" Expression "dann" Line Block)*
    ("sonst" Line Block)? "endefalls"
MultipleChoiceStatement ::= "unterscheide" Expression Line
    ("fall" Number ("," Number)* ":" Line Block)*
    ("sonst" ":" Line Block)? "endeunterscheide"
WhileStatement ::= "wiederhole" "solange" Expression Line Block "endewiederhole"
UntilStatement ::= "wiederhole" Block "bis" Expression
CountStatement ::= "zähle" Identifier "von" Expression "bis" Expression
    ("schritt" ("+" | "-")? Number)? Line Block "endezähle"
ForAllStatement ::= "für" ("alle" | "jedes") Identifier "in" Expression
    Line Block "endefür"

Identifier ::= (Letter IdentifierContinuation*) - Keyword
Letter ::= [A-Za-zÄÖÜäöüß]
/* These ranges reflect the scanner's ECMAScript toUpperCase comparisons
   for UTF-16 code units. They depend on the runtime's Unicode case mappings. */
IdentifierContinuation ::= [#x30-#x39#x41-#x5A#x5F#x61-#x7A#xC4#xD6#xDC#xDF#xE4#xF6#xFC#x131#x17F#x1F0#x1E96-#x1E9A#xFB00-#xFB06]
Keyword ::= "programm" | "endeprogramm" | "attribut" | "var" | "FELD"
    | "methode" | "endemethode" | "return"
    | "falls" | "dann" | "sonstfalls" | "sonst" | "endefalls"
    | "wiederhole" | "solange" | "endewiederhole" | "bis"
    | "zähle" | "von" | "schritt" | "endezähle"
    | "für" | "alle" | "jedes" | "in" | "endefür"
    | "unterscheide" | "fall" | "endeunterscheide"
    | "und" | "oder" | "nicht"
Number ::= [0-9]+
Line ::= #xA | Comment
/* The optional line feed may be absent only at end of input. */
Comment ::= "//" [^#xA]* #xA?
`
