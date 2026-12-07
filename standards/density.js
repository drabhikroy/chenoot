// Comment density, the one house rule Chenoot keeps for itself. The writing
// rules live in house-standards/, the copy every app carries.

// Comment density is measured in lines and not characters because the
// standard is about how much of the file explains reasoning, and a reader
// experiences that as vertical space. Blank lines are excluded from the
// denominator so that generously spaced files are not credited for whitespace.
//
// A line counts as a comment when it opens with a line comment marker or falls
// inside a block comment. Trailing comments on a code line are not counted,
// which makes the measure conservative, not flattering.
//
// JSX comments are recognized too. The brace-wrapped form is the only way to
// comment inside markup, so treating those lines as code would make
// documenting a component lower its measured density.
function commentDensity(source) {
  const lines = source.split('\n');
  let commentLines = 0;
  let meaningfulLines = 0;
  let insideBlock = false;

  lines.forEach(function (rawLine) {
    const line = rawLine.trim();
    if (line.length === 0) {
      return;
    }
    meaningfulLines += 1;

    if (insideBlock) {
      commentLines += 1;
      // Closes on the plain terminator or on the brace-wrapped JSX form.
      if (line.indexOf('*/') !== -1) {
        insideBlock = false;
      }
      return;
    }
    if (line.startsWith('//')) {
      commentLines += 1;
      return;
    }
    if (line.startsWith('/*') || line.startsWith('{/*')) {
      commentLines += 1;
      if (line.indexOf('*/') === -1) {
        insideBlock = true;
      }
    }
  });

  return {
    commentLines,
    meaningfulLines,
    ratio: meaningfulLines === 0 ? 0 : commentLines / meaningfulLines
  };
}

// Report every British spelling, with the American form it should take. Tokens
// are whole identifiers or words, and an identifier on the allowlist is passed
// as a unit before it is split, so a kept legacy key is not reported by parts.
function findBritishSpellings(text) {
  const findings = [];
  const pattern = /[A-Za-z]+/g;
  let match = pattern.exec(text);
  while (match !== null) {
    if (!SPELLING_ALLOWLIST.has(match[0])) {
      wordsInToken(match[0]).forEach(function (word) {
        const american = americanFor(word);
        if (american) {
          findings.push({ word, american, line: lineNumberAt(text, match.index) });
        }
      });
    }
    match = pattern.exec(text);
  }
  return findings;
}

module.exports = { commentDensity };
