# Where We Are

An agent skill that makes a narrated status video of a project: what is done, what is missing and what comes next.

![Moments from the example video: the opening, the pipeline, the plan and the final status of an invented bakery](docs/demo.gif)

You ask your coding agent "where are we now?". It reads the records of the project and makes one web page. The page has a video
of about three minutes, chapter buttons, captions and the same facts as a short list.

## Install

In the second line, write the path of the skills folder of your coding agent. Then run the three lines:

```bash
git clone https://github.com/BuildexLabsAI/where-we-are
SKILLS_FOLDER="$HOME/path/to/your/agent/skills"
ln -s "$PWD/where-we-are/src/where-are-we-now" "$SKILLS_FOLDER/where-are-we-now"
```

If your agent has no skills folder, tell the agent to read `where-we-are/src/where-are-we-now/SKILL.md`. Give it the full
path of that file.

Then see what is missing on your computer:

```bash
node where-we-are/src/where-are-we-now/scripts/run.mjs doctor
```

The last line is `DOCTOR-PASSED`, or `DOCTOR-FAILED` below a list of the missing parts and their install commands.

## Usage

Open the folder of your project and ask your coding agent:

```
Where are we now?
Make a status video of this project.
Missä olemme nyt?
```

The agent works for some time and shows you the number of letters before it uses your voice credits. The result is the folder
`outputs/status-video-<date>/page/` in your project. Open its `index.html` in a browser.

To see the example without an account and without cost, run these lines in the clone:

```bash
node src/where-are-we-now/scripts/run.mjs new outputs/bread-club --example
node src/where-are-we-now/scripts/run.mjs time outputs/bread-club
node src/where-are-we-now/scripts/run.mjs look outputs/bread-club
```

The last command makes a picture sheet of each scene in `outputs/bread-club/tmp/look/`. The example is about Bread Club, an
invented bakery.

## What it does

```mermaid
flowchart TD
    A[Records of the project] -- claims --> B[evidence.md: each claim, its source and its check]
    B -- facts --> C[Script: 300 to 400 words]
    C -- words --> D[Scenes: pictures tied to words]
    D -- picture sheets --> E{Layout faults?}
    E -- yes --> D
    E -- no --> F[Voice, captions and sound]
    F -- timing --> G[Video and page]
    G -- finished files --> H{Check passed?}
    H -- no --> D
    H -- yes --> I[One page to open or publish]
```

- **Truth.** The agent writes each claim, its source and its check to `evidence.md`. The check fails if a scene has no claim or if
  a source file does not exist.
- **The whole first.** The video shows the full pipeline before any detail. It ends with what you must do.
- **Ready scene types.** The skill has 13 scene types. The [gallery](src/where-are-we-now/references/gallery.jpg) shows them. The
  agent uses the colors, logo and screens of your project.
- **Timing from the voice.** Each change of a picture is tied to spoken words. If the voice changes, the pictures move with it.
- **Low cost of updates.** A scene with unchanged words keeps its voice. Only changed scenes use credits.
- **One last check.** `check` examines the video, the sound, the evidence and the page. A finished video must end with `CHECK-PASSED`.

| Command | What it makes |
|---|---|
| `doctor` | a list of what is missing on this computer |
| `new` | the starter files, or a finished example with `--example` |
| `shot` | a picture of a web page for the video |
| `time` | the timing of the scenes |
| `look` | picture sheets and a list of layout faults |
| `sound` | the voice, music and effects in one file |
| `render` | the video |
| `page` | the page with the video, chapters and facts |
| `check` | a line with PASS or FAIL for each rule |

## What it does not do

- It does not publish the page. The page stays on your computer until you move it.
- It does not send your files out. The scripts send the words and the voice of the video to ElevenLabs. `shot` opens the address
  that you give, as a browser does. The finished page loads its fonts from Google Fonts.
- It does not make marketing videos. The subject is the status of a project.
- It does not prove that a claim is true. It makes sure that each scene has a claim and that the source files exist.
- It does not have a voice of its own. You choose a voice in your ElevenLabs account.

## Requirements

- A coding agent that can read files, write files and run commands.
- Node.js 20 or newer.
- FFmpeg with the `libx264` encoder.
- Chromium's headless browser. If it is missing, `doctor` shows the install command.
- An [ElevenLabs](https://elevenlabs.io) account for the voice. One finished video used 1,677 credits for 2,667 letters. A free
  account cannot use the voices of the Voice Library through the API.

The skill reads the key of the account only from this environment variable:

```bash
export ELEVENLABS_API_KEY=your-key
```

**Tested on:** macOS with Apple silicon, and Ubuntu in the checks of this repository. The skill also looks for the browser in
the Windows folders, but nobody has tested it on Windows.

## Configuration

These settings are optional:

| Setting | When to use it |
|---|---|
| `~/.config/where-are-we-now/setup.md` | The agent reads this file first. Write your standing choices in it: who watches, the language, the voice, the place of the page. Do not write a key in it. |
| `STATUS_VIDEO_BROWSER` | The full path of a headless browser that is not in the usual folder. |
| `PLAYWRIGHT_BROWSERS_PATH` | The folder of the browsers, if you moved it. |

## Run it locally

There is nothing to build. Run the fast tests, about one minute:

```bash
node --test tests/quick.test.mjs
```

If you changed the scripts, also make a whole video with a stand-in voice made of noise. This test takes some minutes:

```bash
node --test tests/full.test.mjs
```

The tests do not call ElevenLabs.

## Deploy

Not deployed.

## Media and large files

- `src/where-are-we-now/vendor/playwright-core/` is 14 MB. It drives the browser and is in git, thus the skill works when you
  copy only its folder.
- The gallery and the example pictures are in `src/where-are-we-now/`. The picture at the top of this page is in `docs/`.
- Git ignores the videos that you make in `outputs/`.

## First-time setup

Once per clone, switch on the check that runs before every commit:

```bash
git config core.hooksPath .github/hooks
```

## Owner

@eskokoivula

## License

MIT. Playwright, the Lucide icons and the two fonts have their own licenses: see
[third-party notices](docs/third-party-notices.md).
