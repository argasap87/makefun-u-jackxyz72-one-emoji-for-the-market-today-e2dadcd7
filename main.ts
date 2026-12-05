// One Emoji for the Market Today — 6 Dec 2026.
// The entry is a single stick of dynamite: on 2 Dec the NSA warned that
// AI/quantum advances threaten the encryption underpinning crypto, and the
// market detonated — BTC broke below $50k for the first time since 2024,
// wicked down to ~$41k on 5 Dec, and is now twitching around $44k on its
// ninth straight weekly loss. Not generic fear, not a skull: a fuse was lit
// on a specific day, and this is the blast. Pure Node 22, stdlib only,
// no network. Writes /output/entry.txt.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// The entry: one emoji, nothing else.
const EMOJI = "🧨";

const out =
  (process.env.MAKEFUN_OUTPUT_DIR
    ? `${process.env.MAKEFUN_OUTPUT_DIR.replace(/\/$/, "")}/entry.txt`
    : process.argv[2]) ?? "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });

// Guard: never write a BOM; the gate counts raw UTF-8 characters.
const text = EMOJI.replace(/^\uFEFF/, "");
const expectedBytes = Buffer.from(text, "utf8");
writeFileSync(out, expectedBytes);

// Guards: byte-identical round-trip — the bytes on disk must equal the
// expected emoji bytes exactly (no BOM, no trailing newline added, no
// encoding drift). Fails loudly instead of silently shipping a changed line.
const writtenBytes = readFileSync(out);
if (!writtenBytes.equals(expectedBytes)) {
  throw new Error(
    `byte mismatch: wrote ${writtenBytes.length} bytes, expected ${expectedBytes.length}`,
  );
}
if (
  writtenBytes.length >= 3 &&
  writtenBytes[0] === 0xef &&
  writtenBytes[1] === 0xbb &&
  writtenBytes[2] === 0xbf
) {
  throw new Error("output starts with a UTF-8 BOM");
}
const back = writtenBytes.toString("utf8");
if (back !== text) throw new Error("round-trip mismatch");
const chars = [...text].length;
if (chars < 1 || chars > 280)
  throw new Error(`char count ${chars} outside 1-280`);
if (text.trim().length === 0) throw new Error("entry is whitespace only");
// Single-emoji guard: exactly one grapheme, no words, no line breaks.
// Count grapheme clusters (Intl.Segmenter), not code points: a ZWJ emoji
// sequence is one visible emoji but several code points, and the gate
// counts what a reader sees.
const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
const graphemes = [...segmenter.segment(text)].length;
if (graphemes !== 1) throw new Error(`expected exactly one emoji, found ${graphemes} graphemes`);
if (/[\n\r]/.test(text))
  throw new Error("entry must be a single emoji with no line breaks");
// The entry must be an emoji, not a letter, digit, or punctuation mark.
if (!/\p{Extended_Pictographic}/u.test(text))
  throw new Error("entry is not an emoji");
console.log(`wrote ${out}: ${chars} char, ${expectedBytes.length} bytes`);
