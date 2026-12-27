# Hyphenating words

Supply plain, whitespace-separated patterns and exceptions, such as the
`.pat.txt` and `.hyp.txt` files in [hyph-utf8](https://github.com/hyphenation/tex-hyphen).
Check the license for each language. No dictionaries ship with this package.

Use alphabetic scalars and straight or curly apostrophes. A dot anchors
a pattern at a word edge. One ASCII digit per gap sets its weight, including
before or after the pattern. At each gap the largest matching weight wins.
Odd weights allow a break. A whole-word exception replaces these scores.
Use hyphens for allowed gaps or a bare word to suppress all breaks.
The last exception for a word wins. Both minima apply to exceptions too.

Matching uses Unicode simple lowercase. Supply the same normalization
form for words and patterns. Minima count scalars, and results are interior
UTF-8 byte offsets in the original word. Malformed input reports a byte
offset relative to the offending argument. Use trusted dictionaries because
the trie's Map is susceptible to hash flooding.

## Combining with linebreak

For a narrow column, keep the ordinary line breaks and add candidates
inside an overlong word. Here the word starts at byte 4. Allow room for a
visible hyphen only when selecting a discretionary break.

```blood
let text = "Try hyphenation"
let d = incantation.hyphen.Dictionary.new("hy3ph hen5at", "", 2, 3)?
let ordinary: Vec<u64> = []
let _ = incantation.linebreak.visit_breaks(text) { at, _ =>
    ordinary.push(at)
    true
}
let discretionary: Vec<u64> = []
for offset in d.points(text[4..text.len()]) {
    discretionary.push(4 + offset)
}
assert ordinary == [4u64, 15]
assert discretionary == [6u64, 10]
```
