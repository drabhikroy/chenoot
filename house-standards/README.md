# house-standards

The writing rules every app follows, checked the same way everywhere. One
list of rules, `lexicon.json`, is read by two runners that give the same
verdicts: `standards.py` for projects that already use Python and
`standards.mjs` for projects that use Node.

## What it checks

- Em and en dashes.
- Contractions.
- Blocked words, in every form listed for them.
- "Drawn" in the sense of pulled or derived (`drawn from`, `draws on`).
  Rendering (`drawn to scale`, `drawn on a track`) is fine.
- British spellings, including inside names such as `colourMap`, since a
  name reaches readers in saved files and exports.

## Running it

From an app folder that carries a copy:

    python3 house-standards/standards.py
    node house-standards/standards.mjs

Each prints its findings as `file:line: rule 'text'` and exits with
status 1 if there are any.

## An app's settings

Each app keeps `standards.config.json` at its root:

- `extensions` and `names`: the files to check. In a git repository the
  runner reads tracked and new untracked files and skips ignored ones;
  elsewhere it walks the folder.
- `exclude`: path patterns to skip, where `*` and `?` match any characters.
- `technical`: identifiers a platform defines that contain a blocked word.
  An entry is a name, or `{"token": "...", "extensions": [".swift"]}` to
  limit it to some file types. A match is skipped only when the whole
  identifier around it is listed.
- `spelling_technical`: the same, for British spellings fixed by an API.
- `allowed_terms`: exact text removed from a line before the word checks,
  for code shapes and fixed terms such as `instrumental variable`.
- `proper_nouns`: names of real published things.
- `quoted_phrases`: text that marks a line as quoting someone else, such
  as a cited title. The contraction, word and spelling checks skip that
  line, so the quotation stays exact; dashes are still checked.

A line carrying `standards: allow` and a reason in a comment is treated the
same way.

## Changing the rules

Edit `tools/lexicon_source.py`, run `python3 tools/build_lexicon.py`, raise
`VERSION`, and run `tests/run.sh`. Then copy the result into each app with
`tools/sync.sh APP_FOLDER`, and confirm with `tools/check_family.sh` that
every app carries the same copy.
