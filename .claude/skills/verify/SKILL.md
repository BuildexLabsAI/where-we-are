---
name: verify
description: Checks for this repository, by kind of change. Use before a pull request, a merge or showing the result.
---

# Verify

Run every command from the repository folder. Pass = exit code 0, unless the row says something else.

| Change | Run | Pass |
|---|---|---|
| Any change, fast part | `node --test tests/quick.test.mjs` | "fail 0" |
| `scripts/`, `kit.js`, `index.html`, `page.html` | `node --test tests/full.test.mjs` (minutes, in the background) | "fail 0" |
| Colours, scene types, the example | `node scripts/make-pictures.mjs gallery`, then open `src/where-are-we-now/references/gallery.jpg` | every picture is whole and shows what its label says |
| `voice.mjs` | the fast part, then `--dry` with a real key set by the key's owner | letters and credits shown, nothing voiced |
| Files or names | `bash .github/scripts/check-standard.sh` | OK, 0 errors |

The tests use a stand-in voice made of noise. They do not prove that the voice service answers: that costs credits, so ask the
owner of the key first.

What the user sees: the contact sheets of `look`, the video and the page at two widths. Look at them before showing them.

Log one line per run in `outputs/verify-log.md`: date, commit, what ran, result. When a check fails, fix the cause and run
that check again. After three failed rounds, stop and report.
