# where-we-are

An agent skill that makes a narrated status video of a project: what is done, what is missing and what comes next.

## Commands

- Install: ffmpeg and one headless browser, `node src/where-are-we-now/vendor/playwright-core/cli.js install --only-shell chromium`
- Run: `node src/where-are-we-now/scripts/run.mjs` (prints its commands)
- Test: `node --test tests/quick.test.mjs tests/full.test.mjs` (minutes: it makes a whole video)
- Fast tests: `node --test tests/quick.test.mjs` (about a minute)
- Sanity check: `node src/where-are-we-now/scripts/run.mjs doctor` (seconds)
- The repository's own pictures: `node scripts/make-pictures.mjs`

## Project conventions

- The skill is `src/where-are-we-now/`. It must work alone when only that folder is copied or linked. The top-level
  `scripts/` and `tests/` are for maintaining it.
- **No dependency to install from a package registry.** `vendor/playwright-core` is the published package, unchanged:
  replace the whole folder, never edit it, write the version in `docs/third-party-notices.md`, and check the two lines of
  `.gitleaksignore` again.
- **One picture is one moment.** Everything in `kit.js` and in a scene is drawn from the time `t` alone: no timers, no
  random numbers, no CSS animation. The video is drawn by several browsers at once, and each starts in the middle.
- **The example is an invented project.** Bread Club, its numbers, its screens and its people do not exist. Never put a
  real project, person or customer in the example, the tests or the pictures.
- **Personal choices stay out of the repository.** The voice, the language and the place of the page belong to the
  user's own `~/.config/where-are-we-now/setup.md`. The key of the voice service comes only from the environment.
- `check` is the judge of a finished video. A new way to fail gets a rule there and a planted fault in `tests/`.
- The tests never call the voice service: `tests/helper.mjs` makes a stand-in voice made of noise.
- The repository's text names no agent tool: write "agent skill" or "coding agent".

## Traps

- A change to `kit.js`, `index.html` or a colour changes the pictures: run `node scripts/make-pictures.mjs gallery` and
  look at the result.
- The screens in `example/img/` are photographed from `scripts/example-screens/` with the `shot` command. Change the
  source, then photograph again.
- `example/evidence.md` counts lines of `example/records/`. A change in one needs a change in the other: a test compares
  them.

<!-- buildexlabs-standard:start (copy of src/agents-block.md in BuildexLabsAI/.github; edit it there, not here) -->
## BuildexLabsAI repository standard

Every repository in the BuildexLabsAI organization follows these rules. The full version, with
the reasons, is CONTRIBUTING.md in the BuildexLabsAI/.github repository.

- **Layout.** The top level holds README.md, AGENTS.md, CLAUDE.md, DECISIONS.md, .gitignore,
  src/, tests/, docs/, scripts/, tool config files, and folders a tool requires at the root
  (such as public/ or supabase/). All code lives in src/. Inside src/ the framework's own
  convention wins: src/app/ for Next.js, src/<package>/ for Python.
- **Names.** Lowercase kebab-case (`athlete-model.md`) for the repository, the top level and
  everything in docs/. Everywhere: no spaces, no non-ASCII characters, and no two names that
  differ only by letter case. Inside src/, tests/ and scripts/, follow the language's own
  convention (`snake_case.py`, `Button.tsx`).
- **Never commit** secrets (.env files, keys, tokens). Media, documents and large files may go
  into git; GitHub itself refuses any file over 100 MiB. Small assets the app ships (icons,
  fonts, wasm) belong in src/ or public/.
- **Exceptions** go in `.github/standard-exceptions`, one path per line with its reason:
  `prisma  # Prisma reads its schema from a folder at the root`.
- **Branches.** Never commit to main directly. Name branches `feat/…`, `fix/…`, `docs/…`,
  `chore/…`, `refactor/…` or `test/…`. Agent tools' own prefixes (`claude/…`, `codex/…`) are
  accepted.
- **Commits and pull request titles** follow Conventional Commits:
  `feat(api): add athlete height endpoint`. Pull requests are squash-merged, so the title
  becomes the commit on main.
- **Decisions** that the code and git log cannot show go in DECISIONS.md, one dated line each.
- **README.md** is written with the readme-generator skill: its sections for the project type,
  plus the template's Run it locally, Deploy, Media and large files, First-time setup and Owner.
  Then the simple-english skill makes one Simplified Technical English (STE) pass over all prose,
  in its default mode. Run every command before it goes in and keep only the ones that work.
  Codex reviews it at high reasoning effort before it reaches main.
- **Check before you push:** `bash .github/scripts/check-standard.sh`. CI runs the same check
  on every pull request.
<!-- buildexlabs-standard:end -->
