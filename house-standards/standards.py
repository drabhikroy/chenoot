#!/usr/bin/env python3
"""House writing standards, the Python runner.

Checks a project's text files for em and en dashes, contractions, blocked
words, the derivation sense of "drawn", and British spellings. The rules
live in lexicon.json beside this file, and standards.mjs reads the same file
the same way, so the two runners give the same verdicts. The test in
tests/run.sh holds them to that.

Run from anywhere:
    python3 house-standards/standards.py [--root DIR] [--config FILE]

A project's standards.config.json, at its root, names the files to check and
any identifiers that project needs. See README.md.

Exit status is 1 when anything is found, so the runner works as a gate.
"""
import argparse
import json
import pathlib
import re
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
ALWAYS_SKIPPED = {".git", "node_modules", ".build", "dist", "target", "renv", "house-standards"}
DASHES = (("em dash", "\u2014"), ("en dash", "\u2013"))
# A blocked word counts only as a word of its own, as \b sees it, so a name
# such as is_enabled or ensureDir is not prose. Spelling is checked inside
# names too, since a British name reaches readers in saved files and exports.
WORD = re.compile(r"(?<![A-Za-z0-9_])[A-Za-z]+(?![A-Za-z0-9_])", re.ASCII)
LETTERS = re.compile(r"[A-Za-z]+", re.ASCII)
IDENTIFIER_CHARACTER = re.compile(r"[A-Za-z0-9_$-]", re.ASCII)
CAMEL = re.compile(r"[A-Z]+(?=[A-Z][a-z])|[A-Z]?[a-z]+|[A-Z]+", re.ASCII)
CODE_SPAN = re.compile(r"`[^`]*`")
URL = re.compile(r"https?://\S+")
ALLOW_MARKER = "standards: allow"


def glob_pattern(pattern):
    """A path pattern where * and ? match any characters, slashes included.
    Nothing else is special, which keeps the two runners in step."""
    return re.compile("".join(".*" if c == "*" else "." if c == "?" else re.escape(c)
                              for c in pattern) + r"\Z")


def load_json(path):
    return json.loads(pathlib.Path(path).read_text(encoding="utf-8"))


def allowed_tokens(entries, extension):
    """The identifiers an allowlist grants in a file with this extension."""
    tokens = set()
    for entry in entries:
        if isinstance(entry, str):
            tokens.add(entry)
        elif extension in entry.get("extensions", []):
            tokens.add(entry["token"])
    return tokens


def blank(text, pattern):
    """Replaces each match with spaces, so columns stay where they were."""
    return pattern.sub(lambda m: " " * len(m.group(0)), text)


def identifier_around(line, start, end):
    while start > 0 and IDENTIFIER_CHARACTER.match(line[start - 1]):
        start -= 1
    while end < len(line) and IDENTIFIER_CHARACTER.match(line[end]):
        end += 1
    return line[start:end]


class Standards:
    def __init__(self, lexicon, config):
        self.blocked = lexicon["blocked"]
        self.british = lexicon["british"]
        self.contraction = re.compile(lexicon["contraction"], re.ASCII | re.IGNORECASE)
        self.phrases = [(p["rule"], re.compile(p["pattern"], re.ASCII | re.IGNORECASE))
                        for p in lexicon["phrases"]]
        self.technical = lexicon["technical"] + config.get("technical", [])
        self.proper_nouns = set(lexicon["proper_nouns"] + config.get("proper_nouns", []))
        self.spelling_technical = lexicon["spelling_technical"] + config.get("spelling_technical", [])
        self.quoted = config.get("quoted_phrases", [])
        self.terms = [re.compile(re.escape(term), re.ASCII | re.IGNORECASE)
                      for term in lexicon["allowed_terms"] + config.get("allowed_terms", [])]

    def check_line(self, line, extension):
        findings = []
        for name, character in DASHES:
            if character in line:
                findings.append((name, character))
        # A line marked as quoting someone else (a cited title, an API's own
        # name) keeps that wording exactly, so only the dash rule applies.
        if ALLOW_MARKER in line or any(phrase in line for phrase in self.quoted):
            return findings
        for match in self.contraction.finditer(line):
            findings.append(("contraction", match.group(0)))
        prose = blank(blank(line, CODE_SPAN), URL)
        for term in self.terms:
            prose = blank(prose, term)
        for rule, pattern in self.phrases:
            for match in pattern.finditer(prose):
                findings.append((rule, match.group(0)))
        technical = allowed_tokens(self.technical, extension) | self.proper_nouns
        spelling_technical = allowed_tokens(self.spelling_technical, extension)
        for match in WORD.finditer(prose):
            word = match.group(0)
            if word.lower() in self.blocked:
                if identifier_around(prose, match.start(), match.end()) not in technical:
                    findings.append(("blocked word", word))
        for match in LETTERS.finditer(prose):
            if identifier_around(prose, match.start(), match.end()) in spelling_technical:
                continue
            for part in CAMEL.findall(match.group(0)):
                if part.lower() in self.british:
                    findings.append(("British spelling", part))
        return findings


def project_files(root, config):
    extensions = set(config.get("extensions", []))
    names = set(config.get("names", []))
    excluded = [glob_pattern(pattern) for pattern in config.get("exclude", [])]
    try:
        listed = subprocess.run(
            ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
            cwd=root, capture_output=True, text=True, check=True).stdout
        relatives = sorted(set(name for name in listed.split("\0") if name))
    except (OSError, subprocess.CalledProcessError):
        relatives = sorted(str(p.relative_to(root)).replace("\\", "/")
                           for p in root.rglob("*") if p.is_file())
    for relative in relatives:
        parts = relative.split("/")
        if ALWAYS_SKIPPED & set(parts[:-1]):
            continue
        if any(pattern.match(relative) for pattern in excluded):
            continue
        name = parts[-1]
        suffix = "." + name.rsplit(".", 1)[1] if "." in name else ""
        if suffix in extensions or name in names:
            path = root / relative
            if path.is_file():
                yield relative, suffix


def run(root, config, lexicon):
    standards = Standards(lexicon, config)
    findings = []
    for relative, suffix in project_files(root, config):
        data = (root / relative).read_bytes()
        if b"\0" in data:
            continue
        text = data.decode("utf-8", errors="replace")
        for number, line in enumerate(text.split("\n"), 1):
            for rule, match in standards.check_line(line, suffix):
                findings.append(f"{relative}:{number}: {rule} '{match}'")
    return findings


def main():
    parser = argparse.ArgumentParser(description="Check writing against the house standards.")
    parser.add_argument("--root", default=".", help="project folder (default: current folder)")
    parser.add_argument("--config", help="config file (default: ROOT/standards.config.json)")
    args = parser.parse_args()
    root = pathlib.Path(args.root).resolve()
    config = load_json(args.config or root / "standards.config.json")
    findings = run(root, config, load_json(HERE / "lexicon.json"))
    for finding in findings:
        print(finding)
    print(f"{len(findings)} findings")
    sys.exit(1 if findings else 0)


if __name__ == "__main__":
    main()
