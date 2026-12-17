# The three tools, and how I wire them

Claude can't hear. Left alone it makes sound effects up in code, and you can tell. These three free tools fix that between them. None of them is mine except the small script that ties them together.

## What each one does

| Tool | Whose | Its job in my setup |
|---|---|---|
| Real SFX | Alexander Korbanov at Clipwing, github.com/Clipwing/skills | Finds the moments in a video that need a sound, places a real recorded sound on the exact frame, mixes it under the voice, and grades its own result. It uses YOUR sound library. It ships with 78 UI sounds and no other sounds |
| Openverse | The WordPress project, openverse.org | A free search over openly licensed audio. No key. This is where a sound comes from when your own library doesn't have it |
| earshot | Leon Lin, github.com/Leonxlnx/earshot | The ears. It runs two models on your computer and tells the agent how well a sound matches a description and how real it sounds |
| openverse.py (this skill) | Mine, MIT | The glue. It searches Openverse, checks every licence, downloads a few candidates and has earshot judge them. It only picks a sound that clears both bars |

## The order

1. Real SFX reads the video and writes a cue sheet: one line per moment that wants a sound.
2. It fills every cue it can from your own library.
3. For a cue your library can't fill, you add an `openverse` block: a search and one plain sentence on what the sound should be.
4. `openverse.py fallback` fills only those cues. Licence first, then earshot.
5. Real SFX mixes the sheet. You listen to the five moments it tells you to check.

## The two bars

- **Match, z 2.5 or more.** earshot scores the sound against your sentence and against other things it could be. 2.5 is its own line for a plausible match, 3 and up is strong.
- **Realness, p_real 0.77 or more.** How likely it is a real recording and not a synth made in code.

Miss either one and the cue stays quiet. A quiet moment beats a wrong sound.

## Licences, in plain words

- Allowed: CC0, Public Domain Mark, CC BY. The script asks Openverse for those three and then checks every result's licence link again.
- CC BY needs a credit in your video's description. `openverse.py credits` prints the lines.
- Never NC (no commercial use) and never ND (no changes).
- Never CC BY-SA either. It allows paid use, but its own text says a sound recording timed to moving pictures always makes an adaptation, and an adaptation has to carry BY-SA too. One BY-SA sound under your video would put that licence on the video. The text: creativecommons.org/licenses/by-sa/4.0/legalcode.en, sections 1(a) and 3(b).
- Openverse lists what the uploader said. It does not promise a licence is right. For paid client work, open each sound's source page and read it.
- I can't tell you a sound is safe for every use. Nobody can from here.

## Limits you will hit

- Openverse without a key: 20 searches a minute, 200 a day, 240 results a search.
- earshot loads its models on every call from the command line, 20 to 40 seconds on a busy laptop. This script sends its candidates in one batch, so the models load once per search.
- earshot is a big install: about 1.1 GB of models plus PyTorch.
- Real SFX on a Mac wants the full ffmpeg (`brew install ffmpeg-full`). The standard one lacks two filters it uses.
- Real SFX's repo has no licence file yet. Its README says the scripts are MIT. That is why your agent installs it from its own repo and I don't host a copy.
- Nobody has answered yet whether sounds rendered from earshot's own sound bank can go in paid client work. Sounds from Openverse are a separate thing with their own licences.

## What stays on your computer

Your video and your audio never leave it. Three things do go out: the search words to Openverse, the downloads of the candidate sounds from where Openverse points, and the one-time downloads of the tools and models. earshot has an optional command that sends audio to Google's Gemini. It needs a key and a second yes. This setup never installs the extra that command needs, and it never asks for a key.

## Taking the other two out

Only when the person asks. Nothing is deleted by you.

- Real SFX: move `~/.claude/skills/real-sfx` into `~/sound-setup/removed/`.
- earshot's skill: move `~/.claude/skills/earshot` into `~/sound-setup/removed/`.
- earshot itself: `uv tool uninstall earshot`. Its models stay in `~/.cache/earshot` (about 1.1 GB) until the person drags that folder to the Trash.
- If the earshot connector was added to Claude Code: `claude mcp remove earshot --scope user`.
- The sounds my script downloaded are in `~/.cache/openverse-sfx`, each with its licence and source in `manifest.json`. They stay until the person drags that folder to the Trash.
