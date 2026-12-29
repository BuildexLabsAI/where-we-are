---
name: where-are-we-now
description: "Where are we now? Makes a narrated status video of a project (animated 1080p graphics, a voice, captions, about 3 minutes) on one page with chapter buttons and a short fact list: the whole pipeline from start to finish, what is done, half done and missing, what comes next and what is needed from the viewer. Works for any project and in any language with a voice. Use it when someone says 'where are we now', 'where do we stand', 'status video', 'make a video about the project', 'show me where the project is', in Finnish 'missä olemme nyt', 'missä mennään', 'missä nyt mennään', 'tilannevideo', 'tilannekatsaus videona', or asks to be brought up to date on a project in a visual form, even when the word video is not used but a picture of the whole is what they need. Also for updating an earlier status video. Not for marketing videos or a one-line status answer."
---

# Where are we now?

A wall of text does not tell a busy reader where a project stands. A three-minute video does. The result is one page:
the video with a voice, chapter buttons, captions, and under it the same facts as a short list. It works when it is
**true, whole and short**: every sentence comes from the project's own records, the whole pipeline is shown before any
detail, and the end says exactly what is needed from the viewer.

`SKILL` below is this folder, `W` the work folder. All commands: `node "SKILL/scripts/run.mjs" <command> "W"`. Keep the
quotes: folder names can have spaces.

## 0. Before anything

- **Personal set-up:** if `~/.config/where-are-we-now/setup.md` exists, read it first. It holds the user's standing
  choices: who watches, the language, the voice, how the voice key is reached, where the page goes. It wins over the
  defaults below. It never holds a key. When the user states a standing choice, offer to write it there.
- **First time on this computer:** `node "SKILL/scripts/run.mjs" doctor`. It names what is missing and how to install
  it. Installing is the user's decision: ask first.
- **Same project again?** Look for an earlier `outputs/status-video-*` folder. If there is one: copy its sources to a new
  `W`, change what has changed, say in the video what moved since last time, and publish to the **same address**.
  Unchanged scenes keep their voice and cost nothing.
- **W** = `<project>/outputs/status-video-<YYYY-MM-DD>/`. Not a temporary folder: a restart can empty it. `new "W"` copies
  the starter files; `new "W" --example` copies a finished example (an invented bakery) to look at.
- **Who watches?** Anyone other than the user (a partner, a client, the public) → nothing private goes in, and the user
  reads the script before it is voiced.

## 1. Find out what is true

Read the project's own records first: notes, plans, decisions, then the things themselves (code, live page, pull
requests, database, files). Records go stale, so check with a tool every claim that a tool can check: count the steps,
open the file, ask the code host for the state. Write each claim to `W/evidence.md` while you read, one row per claim:
`| scene | claim | source | check |`. Name files as paths in backticks: a full path, `~/…`, or `./…` inside `W`. The check
script looks that they exist. In the check column write what you did today ("read", "counted: 37", "open, 0 comments"),
or "from the record, not run". A web address, a pull request or a git version (`origin/main:docs/plan.md`, when the local
copy is behind) goes in as it is and is not opened by the script.

You are looking for five things:

1. **The pipeline:** the 4–8 stages from the first input to the final result (money, a published product, a finished client).
2. **The works:** the 2–4 separate jobs it is built as, if there are several.
3. **State of each stage:** done, half done or missing, and the one fact that shows it. Built but switched off, or not
   proven yet, is half done: say which.
4. **What comes next:** the plan's phases, the number of steps, the releases.
5. **What is needed from the viewer:** at most three things, each concrete.

A record that contradicts the code is a finding: say what the code shows. What cannot be checked is left out, or said
as it is ("this is written down, nobody has run it").

## 2. Write the script

`W/script.json`: scenes with `id` ("01", "02" …), `t` (the spoken words) and, on the first scene and each new chapter,
`chapter` (1–2 words, becomes a button). 300–400 words in 8–10 scenes makes about three minutes. Write it in the
viewer's language and set `lang` in `project.json`. **Read `references/script.md` before writing**: the order that works,
the voice's habits and the numbers rule.

## 3. Build the scenes

Fill `W/project.json` (name, colours, fonts and logo from the project's own brand, the pipeline's stages with icons,
the page's texts) and `W/scenes.js`. Every picture change is tied to spoken words (`at:'The orders become'`), so the
timing follows the voice by itself. **Read `references/scenes.md`** for the scene types and look at
`references/gallery.jpg` to see them. Use the project's real things: its logo, screenshots of its screens, its pictures. A
public or local page's screen comes with `shot W <address> <name> [--phone] [--click "Text;Text"]`: one picture into
`W/img/` at the start and one after each click. It prints the address
that each picture shows. Never sign in or send a form with it. A picture that only illustrates
gets a `note` ("Illustration"); sample data on a screen is called sample data.

Give the video one moment that belongs only to this project (the opening picture assembling from dots, a `custom`
scene). The rest comes from the ready scene types.

    node "SKILL/scripts/run.mjs" time "W"      # draft timing while there is no voice
    node "SKILL/scripts/run.mjs" look "W"      # pictures of every scene + list of layout faults

`look` prints a contact sheet for each scene. Open every one and look: is the text whole, does the right thing show
when it is said, is any second empty, does anything cover something else? Fix, then `look W --scenes 04,06` or
`look W --at 31.5`. The fault list must end empty. Do all of this before the voice, because the voice is what costs.

## 4. Voice

The voice comes from ElevenLabs with the user's own key, and it costs their credits. One finished video: 2,667 letters
took 1,677 credits. The key is read only from the environment variable `ELEVENLABS_API_KEY`. Never read, print, ask for
in the chat or store the key; the user sets it in the terminal or in their secret store.

1. The user picks a voice at elevenlabs.io/app/voice-library, and its id goes to `project.json`: `"voice":{"id":"…"}`.
2. `node "SKILL/scripts/voice.mjs" "W" --dry` costs nothing. It shows the letters to voice and the credits left.
3. Tell the user both numbers and wait for a yes, unless their set-up says that voicing needs no question.
4. `node "SKILL/scripts/voice.mjs" "W"` voices only the scenes whose words changed, listens to each one back as text and
   ends with `VOICE-DONE`.

Then `time W` again (now the real timing) and `look W` again: the voice's pace moves everything. Another voice service
or a recorded voice works too when it writes the two files in "Another voice" of `references/script.md`.

## 5. Sound, video, page, check

    node "SKILL/scripts/run.mjs" sound "W"
    node "SKILL/scripts/run.mjs" render "W"    # minutes: run it in the background, start nothing heavy beside it
    node "SKILL/scripts/run.mjs" page "W"
    node "SKILL/scripts/run.mjs" check "W"

After a small fix: `look W`, then `render W --scenes 05` draws only that part again, then `page W`. After a crash
`render W --resume`. `render` mixes the sound again by itself; `sound` alone is for listening to it before.

`check` prints PASS or FAIL for each rule and must end `CHECK-PASSED`: the video drawn from the present scenes, picture
size, frames, length, loudness, black or frozen picture, the voice against the script, layout faults, evidence for every
scene, the page at two widths, the video jumping to every chapter. Fix the cause of a FAIL; never edit the check. A text
overlap that is meant to be there goes to `layoutAccepted` in `project.json` only after you have looked at that second.
Open the two page pictures it names and look at them too.

## 6. Hand over and save

- The page is the folder `W/page/`: `index.html`, `media/<slug>.mp4` and `media/poster.jpg`. It opens straight from the
  disk in a browser. It goes to the web only where the user says, and stays private until they share it. An update of an
  earlier video goes to the same address, and people who have that address see the new version at once: say so.
- Keep in the project: `project.json`, `script.json`, `scenes.js`, `evidence.md`, `img/`, `audio/`, `page/`. `W/tmp` is
  large and can be deleted.
- Write the page's address or path, the date and the folder into the project's own notes, so the next video finds them.

## 7. Tell the user

Short: the link first, then the one thing the video says that they may not know, and what was **not** checked (for
example "the app was not run, the code was read"). Say how many credits it took. The things needed from them are in the
video; repeat only the first.

## When something fails

`references/troubleshooting.md`: a missing browser, ffmpeg or voice key, a cue that is not in the text, a stuck render, a
file that is too big, a word the voice says wrong.
