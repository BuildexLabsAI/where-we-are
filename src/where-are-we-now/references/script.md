# Writing the script

Contents: the order that works · rules that made it good · writing for the voice · in Finnish · another voice

Spoken language to one person, "you". A friend who knows the project tells where it stands. Direct, warm, no hype.

## The order that works

| # | Scene | What it does | Length |
|---|---|---|---|
| 01 | Hook | The whole idea in three short sentences, the project's name, "Let us see where we are now." | 20–25 words |
| 02 | Whole pipeline | From the first input to the final result **as it must work when finished**, one short sentence per stage | 50–70 |
| 03 | The works | The 2–4 jobs it is built as; one line on how far apart they are | 15–25 |
| 04–06 | Each work | First what is **done**, then what is **half done**, then what is **missing**. Never the other way round: the viewer needs the ground first | 40–60 each |
| 07 | The plan | The phases in order, "first, second, third" | 40–60 |
| 08 | The road | How many steps, how many releases, which comes first | 30–45 |
| 09 | What waits | What is deliberately later (skip it if nothing is) | 10–15 |
| 10 | Where you are now | "So where are you now?" One sentence per work, the next step, what is needed from the viewer, a short ending | 40–55 |

A small project has no 03 and one work in 04–05. Drop scenes, do not stretch them. An update of an earlier video opens
with what has changed since last time, right after the hook.

## Rules that made it good

- **One thing per sentence,** mostly 4–12 words. The picture changes on a sentence, so a long sentence is a dead picture.
- **Say the weak point plainly.** "Deliveries are the weak point." A status video that flatters is useless.
- **Explain a tool or a term the first time,** in the same sentence: "with Stripe, a ready payment service".
- **Done means done.** Code that exists but is switched off: "the code exists, but it is switched off". Sample data: "the
  orders are samples".
- **Every number is counted today,** by a program where possible, and the same number stands in `evidence.md`.
- **What is needed is concrete:** "one photo of you", not "the materials".
- No file names, codes, branch names or internal step names. Nobody can hear "S0".

## Writing for the voice

- Numbers, percent and money as words: "thirty-seven steps", "five euros".
- Abbreviations as they are said, or spelled so that they come out right.
- A name that the voice stumbles on: write it the way that sounds right, and put the pair in `captions` of
  `project.json` so that the caption shows the real spelling: `"captions":{"Kwickbooks":"QuickBooks"}`.
- Full stops give the pauses. No brackets, dashes, slashes, quotation marks or emoji.
- One paragraph per scene, no line breaks.
- Each phrase you use as a cue must appear once in its scene; the first match is used.

Read the whole text once aloud in your head against `evidence.md`: every claim has a row, and nothing in the text says
more than its row.

## In Finnish

- Speak to "sinä". Phrases that worked: "Katsotaan, missä nyt mennään." · "Se on putken heikoin kohta." · "Koodi on
  olemassa, mutta se on pois päältä." · "Tiedot ovat esimerkkejä." · "Eli missä olet nyt?"
- Numbers as words in the right case: "kolmekymmentäseitsemän askelta", "viisi euroa".
- "tekoäly", not "AI". A foreign name is written the way it sounds in Finnish, with the pair in `captions`.
- The page's fixed words are ready in Finnish (`"lang":"fi"`). Use the same state words in the video: Valmis, Kesken,
  Puuttuu.

## Another voice

`time`, `sound` and `check` need two files for each scene in `W/audio/`:

- `<id>.mp3`: the scene read aloud.
- `<id>.json`: `{"t":"the scene's text, exactly as in script.json","voice":"any name","c":[0.0,0.06,…],"end":12.3,"heard":"…"}`.
  `c` has one number for each letter, space and full stop of `t`: the second at which it starts. `end` is the second at
  which the speech ends. `heard` is what a speech-to-text service heard in the mp3; `check` compares it with `t`.
