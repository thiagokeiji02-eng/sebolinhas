---
name: openverse-sfx
description: Find a real, free, licence-checked sound effect on Openverse and have earshot judge it before it is used. Use when a video needs a sound the person's own library does not have, when asked for a free or open licence sound effect, to fill the cues Real SFX could not, to print the credit lines for the sounds used, or to undo, remove or uninstall this sound setup.
---

# Openverse sounds, checked by ear

Claude can't hear. So a sound never gets picked because its name looks right. This skill searches Openverse, keeps only three licences (CC0, Public Domain Mark, CC BY), downloads a few candidates, and has earshot judge each one: does it match the description, and does it sound like a real recording. Only a sound that clears both bars is picked.

It is one of three tools that work together. How they fit: `references/how-i-wire-them.md`.

`SK` below is this skill's folder: `SK="$HOME/.claude/skills/openverse-sfx"`.

**On this Windows computer** (local note added at install, 2026-11-17): `python3` is not available, use `python` in every command below. `earshot.exe` has no `#!` line, so always prefix the script with `EARSHOT_PYTHON='C:\Users\thiag\AppData\Roaming\uv\tools\earshot\Scripts\python.exe'`. Example: `EARSHOT_PYTHON='C:\Users\thiag\AppData\Roaming\uv\tools\earshot\Scripts\python.exe' python -B "$SK/scripts/openverse.py" demo --n 2`. ffmpeg (full build) and uv were installed with winget; if a shell doesn't find them yet, open a new terminal.

## Rules, every time

- Never pick a sound blind. No earshot reading, no pick. If earshot is not installed, you can search and show licences, and you say plainly that nothing was judged.
- Only these licences: CC0, Public Domain Mark, CC BY. Never NC, ND or SA. The script checks every result twice. Don't work around it.
- Why no CC BY-SA: its own text says a sound recording timed to moving pictures always makes an adaptation, and an adaptation has to carry BY-SA too. One BY-SA sound would put that licence on their video.
- CC BY sounds need a credit. Print the credit lines and tell the person to put them in the video's description.
- Openverse does not promise a licence is right. Say that once. For a paid client job, the person opens the source link of each sound and reads its page.
- The free limit is 20 searches a minute and 200 a day. Don't loop searches.
- Never upload their audio or video anywhere. Never ask for a key. Never run `sudo`.
- When you put one of their file paths into a command, put it inside single quotes. If the path has an apostrophe in it, write that apostrophe as `'\''`.
- Never use `rm` on anything this setup made.

## Find one sound

```sh
SK="$HOME/.claude/skills/openverse-sfx"; python3 -B "$SK/scripts/openverse.py" pull 'coin drop' --says 'a few metal coins dropping on a table' --n 4
```

The first words are the search. `--says` is the plain description earshot judges against, so write what the sound should be, not the file name you hope for. It prints every candidate with its licence, its maker, the match score (z) and the realness score (p_real), and marks one PICK or none.

- PICK: it cleared z 2.5 and p_real 0.77. The file is in the cache folder the script names. Tell them the title, the maker, the licence and the source link.
- No PICK: nothing was good enough. Say so. Try one better description, or leave the moment quiet. A wrong sound is worse than none.
- A line that starts with `problem:` means one candidate was skipped: a download failed, or earshot could not read the file. The rest were still judged. Tell them.

Only looking, nothing downloaded: `python3 -B "$SK/scripts/openverse.py" search 'coin drop'`.

## Fill the cues Real SFX could not

Real SFX places sounds from the person's own library. When its cue sheet has a cue the library can't fill, add an `openverse` block to that cue and run:

```sh
SK="$HOME/.claude/skills/openverse-sfx"; python3 -B "$SK/scripts/openverse.py" fallback 'work/cues.json' --out 'work/cues_ov.json'
```

It only touches cues that carry an `openverse` block and have no fitting library sound. It writes a new sheet, never over the old one, plus a report with every candidate. `python3 -B "$SK/scripts/openverse.py" --help` shows the shape of the block. This needs Real SFX installed.

## Credits

```sh
SK="$HOME/.claude/skills/openverse-sfx"; python3 -B "$SK/scripts/openverse.py" credits 'work/cues_ov.json'
```

## See it work

```sh
SK="$HOME/.claude/skills/openverse-sfx"; python3 -B "$SK/scripts/openverse.py" demo --n 2
```

Three searches, a few downloads, one table. `python3 -B "$SK/scripts/openverse.py" selfcheck` tests the licence rules with no network and ends in `SELFCHECK_OK`.

## Undo or remove the setup

Only when they ask, in whatever words: undo, remove, uninstall, take it out. **Never delete anything and never use `rm` for this.** Run this exact line. It moves this skill out of Claude Code's skills folder and deletes nothing.

```sh
SK="$HOME/.claude/skills/openverse-sfx"; S="$(date +%Y%m%d-%H%M%S)"; X="$HOME/sound-setup/removed/openverse-sfx-$S"; if [ -L "$SK" ]; then echo "$SK is a link, so undo won't touch it."; elif [ -f "$SK/.sound-pack-installed" ]; then if mkdir -p "$HOME/sound-setup/removed" && mv "$SK" "$X"; then echo "Moved the skill to $X. Nothing was deleted."; else echo "Undo is not finished: the skill could not be moved. Nothing was deleted."; fi; else echo "Nothing to undo: $SK was not made by this setup."; fi
```

Real SFX and earshot are other people's tools with their own folders. Taking those out is a separate ask, and the steps are at the end of `references/how-i-wire-them.md`.
