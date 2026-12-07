#!/usr/bin/env node
// House writing standards, the Node runner.
//
// Checks a project's text files for em and en dashes, contractions, blocked
// words, the derivation sense of "drawn", and British spellings. The rules
// live in lexicon.json beside this file, and standards.py reads the same file
// the same way, so the two runners give the same verdicts. The test in
// tests/run.sh holds them to that.
//
// Run from anywhere:
//   node house-standards/standards.mjs [--root DIR] [--config FILE]
//
// A project's standards.config.json, at its root, names the files to check
// and any identifiers that project needs. See README.md.
//
// Exit status is 1 when anything is found, so the runner works as a gate.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ALWAYS_SKIPPED = new Set([".git", "node_modules", ".build", "dist", "target", "renv", "house-standards"]);
const DASHES = [["em dash", "\u2014"], ["en dash", "\u2013"]];
// A blocked word counts only as a word of its own, as \b sees it, so a name
// such as is_enabled or ensureDir is not prose. Spelling is checked inside
// names too, since a British name reaches readers in saved files and exports.
const WORD = /(?<![A-Za-z0-9_])[A-Za-z]+(?![A-Za-z0-9_])/g;
const LETTERS = /[A-Za-z]+/g;
const IDENTIFIER_CHARACTER = /[A-Za-z0-9_$-]/;
const CAMEL = /[A-Z]+(?=[A-Z][a-z])|[A-Z]?[a-z]+|[A-Z]+/g;
const CODE_SPAN = /`[^`]*`/g;
const URL = /https?:\/\/\S+/g;
const ALLOW_MARKER = "standards: allow";

// A path pattern where * and ? match any characters, slashes included.
// Nothing else is special, which keeps the two runners in step.
function globPattern(pattern) {
  const body = [...pattern].map((c) => (c === "*" ? ".*" : c === "?" ? "." : c.replace(/[.+^${}()|[\]\\]/g, "\\$&"))).join("");
  return new RegExp("^" + body + "$", "s");
}

const loadJson = (path) => JSON.parse(readFileSync(path, "utf8"));

// The identifiers an allowlist grants in a file with this extension.
function allowedTokens(entries, extension) {
  const tokens = new Set();
  for (const entry of entries) {
    if (typeof entry === "string") tokens.add(entry);
    else if ((entry.extensions ?? []).includes(extension)) tokens.add(entry.token);
  }
  return tokens;
}

// Replaces each match with spaces, so columns stay where they were.
const blank = (text, pattern) => text.replace(pattern, (m) => " ".repeat(m.length));

function identifierAround(line, start, end) {
  while (start > 0 && IDENTIFIER_CHARACTER.test(line[start - 1])) start -= 1;
  while (end < line.length && IDENTIFIER_CHARACTER.test(line[end])) end += 1;
  return line.slice(start, end);
}

class Standards {
  constructor(lexicon, config) {
    this.blocked = new Set(Object.keys(lexicon.blocked));
    this.british = new Set(Object.keys(lexicon.british));
    this.contraction = new RegExp(lexicon.contraction, "gi");
    this.phrases = lexicon.phrases.map((p) => [p.rule, new RegExp(p.pattern, "gi")]);
    this.technical = [...lexicon.technical, ...(config.technical ?? [])];
    this.properNouns = new Set([...lexicon.proper_nouns, ...(config.proper_nouns ?? [])]);
    this.spellingTechnical = [...lexicon.spelling_technical, ...(config.spelling_technical ?? [])];
    this.quoted = config.quoted_phrases ?? [];
    this.terms = [...lexicon.allowed_terms, ...(config.allowed_terms ?? [])].map((term) => new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"));
  }

  checkLine(line, extension) {
    const findings = [];
    for (const [name, character] of DASHES) {
      if (line.includes(character)) findings.push([name, character]);
    }
    // A line marked as quoting someone else (a cited title, an API's own
    // name) keeps that wording exactly, so only the dash rule applies.
    if (line.includes(ALLOW_MARKER) || this.quoted.some((phrase) => line.includes(phrase))) return findings;
    for (const match of line.matchAll(this.contraction)) findings.push(["contraction", match[0]]);
    let prose = blank(blank(line, CODE_SPAN), URL);
    for (const term of this.terms) prose = blank(prose, term);
    for (const [rule, pattern] of this.phrases) {
      for (const match of prose.matchAll(pattern)) findings.push([rule, match[0]]);
    }
    const technical = allowedTokens(this.technical, extension);
    for (const noun of this.properNouns) technical.add(noun);
    const spellingTechnical = allowedTokens(this.spellingTechnical, extension);
    for (const match of prose.matchAll(WORD)) {
      const word = match[0];
      if (this.blocked.has(word.toLowerCase())) {
        if (!technical.has(identifierAround(prose, match.index, match.index + word.length))) {
          findings.push(["blocked word", word]);
        }
      }
    }
    for (const match of prose.matchAll(LETTERS)) {
      if (spellingTechnical.has(identifierAround(prose, match.index, match.index + match[0].length))) continue;
      for (const part of match[0].match(CAMEL) ?? []) {
        if (this.british.has(part.toLowerCase())) findings.push(["British spelling", part]);
      }
    }
    return findings;
  }
}

function walk(root, prefix = "") {
  const out = [];
  for (const name of readdirSync(join(root, prefix))) {
    const relative = prefix ? prefix + "/" + name : name;
    const stats = statSync(join(root, relative));
    if (stats.isDirectory()) out.push(...walk(root, relative));
    else if (stats.isFile()) out.push(relative);
  }
  return out;
}

function* projectFiles(root, config) {
  const extensions = new Set(config.extensions ?? []);
  const names = new Set(config.names ?? []);
  const excluded = (config.exclude ?? []).map(globPattern);
  let relatives;
  try {
    const listed = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
      { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28 });
    relatives = [...new Set(listed.split("\0").filter(Boolean))].sort();
  } catch {
    relatives = walk(root).sort();
  }
  for (const relative of relatives) {
    const parts = relative.split("/");
    if (parts.slice(0, -1).some((part) => ALWAYS_SKIPPED.has(part))) continue;
    if (excluded.some((pattern) => pattern.test(relative))) continue;
    const name = parts[parts.length - 1];
    const dot = name.lastIndexOf(".");
    const suffix = dot >= 0 ? name.slice(dot) : "";
    if (extensions.has(suffix) || names.has(name)) {
      const path = join(root, relative);
      if (existsSync(path) && statSync(path).isFile()) yield [relative, suffix];
    }
  }
}

export function run(root, config, lexicon) {
  const standards = new Standards(lexicon, config);
  const findings = [];
  for (const [relative, suffix] of projectFiles(root, config)) {
    const data = readFileSync(join(root, relative));
    if (data.includes(0)) continue;
    const text = new TextDecoder("utf-8").decode(data);
    text.split("\n").forEach((line, index) => {
      for (const [rule, match] of standards.checkLine(line, suffix)) {
        findings.push(`${relative}:${index + 1}: ${rule} '${match}'`);
      }
    });
  }
  return findings;
}

function main() {
  const args = process.argv.slice(2);
  const option = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const root = resolve(option("--root") ?? ".");
  const config = loadJson(option("--config") ?? join(root, "standards.config.json"));
  const findings = run(root, config, loadJson(join(HERE, "lexicon.json")));
  for (const finding of findings) console.log(finding);
  console.log(`${findings.length} findings`);
  process.exit(findings.length ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
