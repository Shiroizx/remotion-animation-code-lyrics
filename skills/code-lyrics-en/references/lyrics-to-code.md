# Turning lyrics into code

- The lyric stays readable when code punctuation is ignored: "i kept your side warm" -> `i.kept(your.side.warm);`
- At most 34 characters per line. Split long lyric lines in two; take the boundary from the word timings.
- Vary the shapes: method chains, `return "word";`, `await`, `//` comments for inner whispers, continuation lines `  .method();`.
- Rust: `use memories::you;`, `async fn name() {`, `Name::Property;`, `return Err("...");`. Python: `#` comments, no semicolons.
- Put free text such as apostrophes into comments or double-quoted strings.
- Follow the chosen language's syntax loosely; it does not have to run.
- Indent with `indent`; leading spaces in `code` are only for continuation lines.

## Long vocals and `words`

- A long held word is written with repeated letters in proportion to its length: "I" held for 0.8 s becomes `iiiiii`.
- Cut `code` at the boundaries of sung words; code punctuation goes with the nearest word:
  `back_patio.at(BoweryHotel);` -> `"back_"`, `"patio."`, `"at("`, `"Bowery"`, `"Hotel);"`.
- A pause between two words stays as a time gap; typing pauses too.
- A Tab word is its own chunk, timed to when that word starts being sung.

## Automatic colors

Names before `(` are gold, keywords orange-red, strings pink, numbers orange, comments faded italic purple, names after `).` teal, the rest cream. Arrange the code so important words land in strong colors.

## Choosing effects

- `tab`: the most decisive word. The other options should mean the opposite or express a hope (`stay` / `goodbye`).
- `error` + `hint`: the painful moments. Short labels, in the `ui` language.
- `mark`: a word of hope, or one being held on to.
