# When something fails

| What you see | Why | What to do |
|---|---|---|
| `cue "…" is not in scene 04` | The words of `at` are not in the scene's text letter for letter | Copy the words from `script.json`; mind the capital at the start of a sentence |
| `icon "…" does not exist` | Not a Lucide name | Search: `grep -o '"[a-z0-9-]*truck[a-z0-9-]*"' SKILL/assets/video/icons.js` |
| `picture does not load` | The path is relative to `W`, or the file is broken | Put pictures in `W/img/`, use `img/name.png` |
| `no headless browser` | The browser is not installed, or it moved | The message ends with the install command. Ask the user first. A browser in another place: give its full path in `STATUS_VIDEO_BROWSER` |
| `ffmpeg and ffprobe are not on this computer` | Not installed, or not on `PATH` | Ask the user first, then install it from the system's package manager |
| `ffmpeg can write H.264` is MISSING | This ffmpeg build has no libx264 | Install a build that has it |
| The browser does not start in a sandbox | Only the headless shell works there, not the full browser | The script picks it by itself; do not switch to the full browser |
| The browser does not start on Linux | System libraries are missing | `node SKILL/vendor/playwright-core/cli.js install-deps chromium` installs them and needs administrator rights: ask the user |
| `VOICE-FAILED no ELEVENLABS_API_KEY` | The key is not in this shell's environment | Ask the user to set it or to run the command themselves; never look for the key |
| `VOICE-FAILED no voice chosen` | `project.json` has no voice id | The user picks a voice in the ElevenLabs Voice Library; its id goes to `"voice":{"id":"…"}` |
| `FAILED 402` from the voice | The voice needs a paid ElevenLabs plan | Another voice, or a paid plan: the user decides |
| `VOICE-FAILED not enough credits` | The month's credits are used | Say how many are left; the user decides |
| `could not listen to the voice` | The read-back service did not answer | Run the same command again: the voice is kept, only the listening is done again |
| `the timing does not match the text` | A special character in the text | Plain letters and punctuation only. The same text is not sent again, so change it first |
| The check says a scene was heard wrong | The voice stumbled, or the listener wrote a name differently | Compare `t` and `heard` in `W/audio/<id>.json`. A name spelled differently: reword or respell it. A real slip: change the sentence a little and voice again |
| `the page has no words for "sv"` | The page's fixed words are ready only in English and Finnish | Add the named words to `page.words` in `project.json` |
| A worker failed, or the computer slept | Rendering stopped half way | `render W --resume` draws only the missing parts |
| `the timing is from the present words and voice` fails | The words or the voice changed after `time` | `time W`, `look W`, `render W`, `page W` |
| `run "look" again` | The pictures changed after they were looked at, or a picture was added to `W` | `look W` without `--scenes`, and open the sheets |
| `the video is drawn from the present scenes` fails | Something was changed after the last render, or the render never ran | `render W`; only one scene changed → `render W --scenes 05`, naming every changed scene. If something else changed too, it draws everything |
| `nothing stands still over 7 s` fails | A long sentence with no picture change | Give the scene one more thing that moves on a cue |
| Video over 31 MB | Over 5 minutes long | Shorten the script; under 4 minutes looks best |
| The page is refused when publishing | An unknown file type | Only `.html`, `.mp4` and `.jpg` go up; captions are inside the page |

What it needs: node 20 or newer, ffmpeg with libx264, Playwright's headless browser. No Python and no npm install. The
network is used for the voice, for `shot`, and by the finished page, which loads its two fonts from Google Fonts. The
music and the sounds are made by the script, so nothing needs a licence. Fonts: Archivo and Big Shoulders (OFL). Icons:
Lucide (ISC). Browser driver: playwright-core (Apache-2.0), in `vendor/`.
