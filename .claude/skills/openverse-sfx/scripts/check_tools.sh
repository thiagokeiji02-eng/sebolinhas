#!/bin/sh
# Looks at what is on this computer for the three sound tools. It only looks. It installs nothing and changes nothing.

for c in git curl tar; do
  if command -v "$c" >/dev/null 2>&1; then echo "$c: ok"; else echo "$c: MISSING"; fi
done

if command -v python3 >/dev/null 2>&1; then
  V="$(python3 -c 'import sys; print("%d.%d" % sys.version_info[:2])' 2>/dev/null)"
  OK="$(python3 -c 'import sys; print("yes" if sys.version_info[:2] >= (3, 9) else "no")' 2>/dev/null)"
  if [ "$OK" = "yes" ]; then echo "PYTHON: ok ($V)"; else echo "PYTHON: TOO OLD ($V, needs 3.9 or newer)"; fi
else
  echo "PYTHON: MISSING"
fi

if command -v uv >/dev/null 2>&1; then echo "UV: ok ($(uv --version 2>/dev/null))"
elif [ -x "$HOME/.local/bin/uv" ]; then echo "UV: ok ($HOME/.local/bin/uv, not on the PATH)"
else echo "UV: MISSING (earshot is installed with it)"; fi

if command -v ffmpeg >/dev/null 2>&1; then
  F="$(ffmpeg -hide_banner -filters 2>/dev/null)"
  D="no"; R="no"
  echo "$F" | grep -q " drawtext " && D="yes"
  echo "$F" | grep -q " rubberband " && R="yes"
  echo "FFMPEG: ok ($(command -v ffmpeg)), drawtext $D, rubberband $R"
  if [ "$D" = "no" ] || [ "$R" = "no" ]; then echo "FFMPEG NOTE: Real SFX uses drawtext and rubberband. On a Mac the full build has both (brew install ffmpeg-full). earshot works with this build as it is"; fi
else
  echo "FFMPEG: MISSING (all three steps need it)"
fi
if command -v ffprobe >/dev/null 2>&1; then echo "FFPROBE: ok"; else echo "FFPROBE: MISSING (Real SFX and earshot need it)"; fi
if command -v brew >/dev/null 2>&1; then echo "HOMEBREW: found"; else echo "HOMEBREW: not found"; fi
if command -v node >/dev/null 2>&1; then echo "NODE: ok ($(node -v 2>/dev/null)), optional"; else echo "NODE: not found (optional, nothing here needs it)"; fi
if command -v claude >/dev/null 2>&1; then echo "CLAUDE_CLI: found"; else echo "CLAUDE_CLI: not found on the PATH"; fi

FREE="$(df -g "$HOME" 2>/dev/null | tail -1 | awk '{print $4}')"
[ -n "$FREE" ] && echo "DISK: $FREE GB free (all three need about 3.5 GB, most of it earshot)"

for s in real-sfx earshot openverse-sfx; do
  if [ -e "$HOME/.claude/skills/$s" ] || [ -L "$HOME/.claude/skills/$s" ]; then echo "SKILL $s: already in your skills folder"; else echo "SKILL $s: not there"; fi
done
if command -v earshot >/dev/null 2>&1; then echo "EARSHOT: installed ($(command -v earshot))"
elif [ -x "$HOME/.local/bin/earshot" ]; then echo "EARSHOT: installed ($HOME/.local/bin/earshot, not on the PATH)"
else echo "EARSHOT: not installed"; fi
