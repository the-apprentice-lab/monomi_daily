import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { parseFeed, clip } from "./lib/parse";

const rss = parseFeed(readFileSync("scripts/fixtures/rss.xml", "utf8"));
assert.equal(rss.length, 1, "l'item sans URL valide est écarté");
assert.equal(rss[0].title, "Un & deux");
assert.equal(rss[0].summary, "Salut toi ici");
assert.equal(rss[0].date, "2026-12-07T08:00:00.000Z");

const atom = parseFeed(readFileSync("scripts/fixtures/atom.xml", "utf8"));
assert.equal(atom.length, 2);
assert.equal(atom[0].url, "https://ex.com/r/1", "lien alternate préféré");
assert.equal(atom[0].summary, "Notes de version");
assert.equal(atom[1].date, "2026-12-05T10:00:00.000Z");

assert.equal(clip("abc", 10), "abc");
assert.ok(clip("mot ".repeat(50), 40).endsWith("…"));
console.log("parse : ok");
