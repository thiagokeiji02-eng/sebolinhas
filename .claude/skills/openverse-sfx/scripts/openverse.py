#!/usr/bin/env python3
"""Find free, openly licensed sound effects on Openverse, and let earshot listen to each one before you use it.

Openverse (openverse.org) is a free search over openly licensed media. This script searches its audio (Freesound
recordings only), keeps only CC0, Public Domain Mark and CC BY sounds, downloads a few short candidates, and asks earshot
(a local tool that measures sound) whether each one matches what you described and sounds like a real recording.
Only a sound that passes both checks is picked. Made using Openverse. Not endorsed by Openverse.

  python openverse.py search "coin drop"                          # licence-clean candidates, nothing downloaded
  python openverse.py pull "coin drop" --says "metal coins dropping on a table" --n 4
  python openverse.py demo ["coin drop" "glass clink" "paper rustle"]     # a clean table for a screen recording
  python openverse.py fallback cues.json --out cues_ov.json      # fill the cues your sound library cannot
  python openverse.py credits cues_ov.json                        # the credit lines for the CC BY sounds you used
  python openverse.py selfcheck                                   # offline test of the licence and pass rules

What you need:
- Python 3.9 or newer. search and selfcheck need nothing else.
- earshot, installed on this Mac, for pull, demo and fallback. The script uses the Python that runs earshot: the
  EARSHOT_PYTHON variable if set, else the Python named on the first line of the `earshot` program (on your PATH or in
  ~/.local/bin). EARSHOT_THREADS defaults to 2.
- Real SFX (the Claude Code skill) only for fallback, which asks its picker whether your library already has a
  fitting sound. Looked for in REAL_SFX_SCRIPTS, else ~/.claude/skills/real-sfx/scripts.
- Downloads and the manifest go to ~/.cache/openverse-sfx (or OPENVERSE_SFX_CACHE).

Rules this script keeps:
- Openverse is reached with no key and a plain User-Agent ("openverse-sfx/1.0"). Nothing personal is sent. Without a
  key Openverse allows 20 requests a minute and 200 a day; every search is one request. On HTTP 429 the script waits
  20 seconds and tries again, up to three tries. Do not loop it over pages to bulk download: the Openverse terms
  forbid scraping.
- Three licences only: cc0, pdm, by. The query asks for them AND every result is checked again: its licence must be
  one of the three and its licence URL must be the Creative Commons URL of that exact licence and version
  (publicdomain/zero/1.0, publicdomain/mark/1.0, licenses/by/X). Missing or mismatched: out. Results marked mature
  are out. Openverse does not verify licences, so this check is yours.
- CC BY-SA is left out on purpose. Its text says a sound recording timed to moving pictures always makes an
  adaptation, and an adaptation of a BY-SA work has to carry BY-SA too. So one BY-SA sound under your video would put
  that licence on the video. NC (no commercial use) and ND (no changes) are out as well.
- Only https downloads, and only results whose id is a plain Openverse id. A redirect to a plain http address is
  refused. Files in the cache are plain files: a link sitting where a cache file should be is never followed.
- Candidates are short and small: at most 8 seconds (6 in demo) and at most 1 MB.
- A cue goes to Openverse only when it carries an "openverse" block AND your library has no fitting sound for its
  "pick" spec (the Real SFX picker returns nothing). A cue with file / id / uisfx was chosen by hand and is never
  touched.
- No candidate is picked blind: earshot finds the best trim, then judges that trim for match (z against the cue's
  description) and realness (p_real). Gate: z >= 2.5 (earshot "plausible") and p_real >= 0.77 (earshot "likely
  real"). If nothing passes, the cue stays quiet and the report says so.
- A failed search, download or earshot run skips that candidate or cue, is logged, and is listed in the report.
- Every downloaded sound keeps its title, creator, licence and source URL in the cache manifest and in the report.
  CC BY sounds must be credited where you publish: `credits` prints the lines.
- Cache: files ov_<full Openverse id>.<ext>, manifest keyed by the full id. An earshot reading is reused only for
  the same query, alternatives, audio (sha1 of the file) and judge settings.

Cue sheet block (any cue of a Real SFX mix.py sheet):
  {"t": 35.85, "label": "coins from the bottle", "role": "coin",
   "pick": {"role": "coin", "query": "coin"},
   "openverse": {"q": "coins dropping", "says": "a few metal coins dropping and clattering on a table",
                 "alts": ["keys jingling"], "max_s": 6}}
After `fallback` a filled cue also has: file, slice [start, length], source "openverse", ov {id, title, creator,
license, license_url, source_url, attribution, z, p_real, ...}. mix.py reads file and slice as usual.
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

API = "https://api.openverse.org/v1/audio/"
UA = "openverse-sfx/1.0"
LICENSES = ("cc0", "pdm", "by")
NO_CREDIT = ("cc0", "pdm")          # anything else we ever picked gets a credit line
ID_RE = re.compile(r"[0-9a-fA-F][0-9a-fA-F-]{7,63}")
LOCAL_RE = re.compile(r"ov_[0-9a-fA-F][0-9a-fA-F-]{7,63}\.[a-z0-9]{1,5}")
BY_VERSIONS = ("1.0", "2.0", "2.5", "3.0", "4.0")       # the CC BY versions that exist
CACHE = Path(os.environ.get("OPENVERSE_SFX_CACHE") or Path.home() / ".cache" / "openverse-sfx")
MIN_Z, MIN_P_REAL = 2.5, 0.77
MAX_BYTES = 1_000_000
GENERIC_ALTS = ["an 8-bit video game sound effect", "a synthesizer tone", "music", "people talking"]
EARSHOT_INSTALL = ('earshot is not installed. Install it first: uv tool install "earshot[mcp] @ '
                   'git+https://github.com/Leonxlnx/earshot@4ac3d2ac2b151e1c23376f9ce7f3047a17050013" '
                   '(that commit is version 0.4.1) then earshot doctor --fetch '
                   '(or set EARSHOT_PYTHON to the Python that has earshot).')

# Runs in earshot's own Python; models load once for the whole batch.
JUDGE = r'''
import json, sys
from earshot import api
jobs = json.load(open(sys.argv[1]))
out = []
for j in jobs:
    rec = {"key": j["key"]}
    try:
        f = api.find(j["file"], j["query"], top=3)
        segs = f.get("segments") or []
        clean = [s for s in segs if "head cut" not in (s.get("cut") or "")]
        seg = (clean or segs or [None])[0]
        st, en = (seg["start"], seg["end"]) if seg else (None, None)
        m = api.match(j["file"], j["query"], alts=j.get("alts") or None, start=st, end=en)
        r = api.realness(j["file"], start=st, end=en)
        rec.update(start=st, end=en, cut=(seg or {}).get("cut"), z=m.get("z"), match=m.get("verdict"),
                   p_vs_alts=m.get("p_vs_alts"), sounds_like=[c["term"] for c in (m.get("closest_vocab") or [])[:3]],
                   p_real=r.get("p_real"), real=r.get("verdict"))
    except Exception as e:
        rec["error"] = str(e)[:300]
    out.append(rec)
print("@@EARSHOT@@" + json.dumps(out))
'''
# The judge settings: a change to the judge program (trim search, top) re-judges every sound. The thread count only
# changes speed, so it is not part of the key.
JUDGE_ID = hashlib.sha1(JUDGE.encode("utf-8")).hexdigest()[:12]


class OvError(Exception):
    """A search, download or earshot failure: the caller skips that candidate or cue and logs it."""


class SetupError(Exception):
    """A missing tool (earshot or Real SFX): the command stops with one plain line."""


_EARSHOT_PY = []


def _shebang_python(prog):
    """The interpreter named on the #! line of the earshot program, or None."""
    try:
        with open(prog, "rb") as fh:
            head = fh.read(2048).decode("utf-8", "replace").splitlines()
    except OSError:
        return None
    if not head or not head[0].startswith("#!"):
        return None
    parts = head[0][2:].strip().split()
    if not parts:
        return None
    if Path(parts[0]).name == "env":                    # #!/usr/bin/env python3
        args = [x for x in parts[1:] if not x.startswith("-")]
        return shutil.which(args[0]) if args else None
    if Path(parts[0]).name == "sh" and len(head) > 1:  # launcher for long paths: line 2 runs exec '/path/python'
        m = re.search(r"exec'\s+'([^']+)'", head[1])
        return m.group(1) if m else None
    return parts[0]


def earshot_python():
    """The Python that has earshot: EARSHOT_PYTHON, else the #! line of the earshot program. Raises SetupError.
    If `earshot` is a small shell wrapper that execs the real earshot program, that program's #! line is used."""
    if _EARSHOT_PY:
        return _EARSHOT_PY[0]
    py = os.environ.get("EARSHOT_PYTHON")
    if not py:
        prog = shutil.which("earshot") or Path.home() / ".local" / "bin" / "earshot"
        py = _shebang_python(prog) if Path(prog).is_file() else None
        if py and not Path(py).name.startswith("python"):        # a shell wrapper: follow its exec line once
            try:
                text = Path(prog).read_text(encoding="utf-8", errors="replace")[:4096]
            except OSError:
                text = ""
            m = re.search(r"^\s*exec\s+[\"']?(\S+?/earshot)[\"']?(\s|$)", text, re.M)
            real = os.path.expanduser(os.path.expandvars(m.group(1))) if m else None
            py = _shebang_python(real) if real and Path(real).is_file() else None
        if py and not Path(py).name.startswith("python"):
            py = None
    if not py or not Path(py).is_file() or not os.access(py, os.X_OK):
        raise SetupError(EARSHOT_INSTALL)
    _EARSHOT_PY.append(py)
    return py


class _HttpsOnly(urllib.request.HTTPRedirectHandler):
    """A redirect may only lead to another https address."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not str(newurl).lower().startswith("https://"):
            raise urllib.error.URLError(f"a redirect to a non-https address was refused ({str(newurl)[:80]})")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


_OPEN = urllib.request.build_opener(_HttpsOnly)


def _https(url):
    """True for an address urllib can parse, with the https scheme and a host name."""
    try:
        u = urllib.parse.urlparse(url)
        return u.scheme == "https" and bool(u.hostname)
    except ValueError:
        return False


def _no_link(path):
    """Cache files are plain files. A link in their place is never read or written through."""
    if Path(path).is_symlink():
        raise OvError(f"{path} is a link, and this script only uses plain files in its cache folder. Move it aside.")


def _write(path, data):
    """Write one cache file without following a link: a new private file beside it, then a rename over the name."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=str(path.parent), prefix="." + path.name + ".", suffix=".tmp")
    try:
        with os.fdopen(fd, "wb") as fh:
            fh.write(data)
        os.replace(tmp, path)
    except BaseException:
        try:
            os.unlink(tmp)
        except OSError:
            pass
        raise


def log(msg):
    print("  openverse: " + msg, file=sys.stderr, flush=True)


def _norm_url(u):
    u = (u if isinstance(u, str) else "").strip().lower()
    u = re.sub(r"^https?://(www\.)?", "", u)
    return u.rstrip("/")


def expected_license_url(lic, ver):
    """The Creative Commons URL of this exact license and version, or None if the pair is not one we accept."""
    ver = ver.strip() if isinstance(ver, str) else ""
    if lic == "cc0":
        return "creativecommons.org/publicdomain/zero/1.0" if ver == "1.0" else None
    if lic == "pdm":
        return "creativecommons.org/publicdomain/mark/1.0" if ver == "1.0" else None
    if lic == "by" and ver in BY_VERSIONS:
        return f"creativecommons.org/licenses/by/{ver}"
    return None


def license_ok(r):
    lic = r.get("license")
    lic = lic.strip().lower() if isinstance(lic, str) else ""
    if lic not in LICENSES or r.get("mature"):
        return False
    want = expected_license_url(lic, r.get("license_version"))
    return want is not None and _norm_url(r.get("license_url")) == want


def api_get(params):
    url = API + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    for attempt in range(3):
        try:
            with _OPEN.open(req, timeout=30) as resp:
                d = json.loads(resp.read(4_000_000).decode("utf-8"))
            if not isinstance(d, dict) or not isinstance(d.get("results"), list):
                raise ValueError("an answer in a shape this script does not know")
            return d
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise OvError(f"search HTTP {e.code} ({e.reason})")
            if attempt < 2:
                time.sleep(20)
        except (urllib.error.URLError, TimeoutError, ValueError) as e:
            raise OvError(f"search failed ({e})")
    raise OvError("Openverse says slow down (HTTP 429 three times). The free limit is 20 searches a minute and 200 a day.")


def search(q, n=6, max_s=8.0):
    """License-clean, short, small Freesound results, best Openverse relevance first."""
    d = api_get({"q": q, "license": ",".join(LICENSES), "source": "freesound", "page_size": 20, "mature": "false"})
    out = []
    for r in d["results"]:
        if not isinstance(r, dict) or not license_ok(r):
            continue
        if not isinstance(r.get("id"), str) or not ID_RE.fullmatch(r["id"]):
            continue
        if not isinstance(r.get("url"), str) or not _https(r["url"]):
            continue
        dur, size = r.get("duration"), r.get("filesize")
        if isinstance(dur, bool) or not isinstance(dur, (int, float)):
            continue
        dur = dur / 1000.0
        if dur <= 0 or dur > max_s or (isinstance(size, (int, float)) and size > MAX_BYTES):
            continue
        out.append(r)
        if len(out) >= n:
            break
    return out


def load_manifest():
    p = CACHE / "manifest.json"
    _no_link(p)
    if p.exists() and not p.is_file():
        raise OvError(f"{p} is not a plain file. Move it aside and run this again.")
    try:
        man = json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}
        if not isinstance(man, dict):
            raise ValueError("not a table")
        for sid, m in man.items():
            if not isinstance(m, dict) or not isinstance(m.get("local"), str) or not LOCAL_RE.fullmatch(m["local"]):
                raise ValueError(f"entry {str(sid)[:40]} is not one this script wrote")
            readings = m.get("earshot") or {}
            if not isinstance(readings, dict):
                raise ValueError(f"entry {str(sid)[:40]} has readings in a shape this script does not know")
            # only good readings stay cached; an error is retried on the next run
            m["earshot"] = {k: r for k, r in readings.items() if isinstance(r, dict) and not r.get("error") and usable(r)}
    except (ValueError, OSError) as e:
        raise OvError(f"the cache list {p} can't be read ({e}). Move that file aside and run this again.")
    return man


def save_manifest(man):
    _write(CACHE / "manifest.json", json.dumps(man, indent=1, ensure_ascii=False).encode("utf-8"))


def _sha1(path):
    return hashlib.sha1(Path(path).read_bytes()).hexdigest()


def download(r, man, problems):
    """Fetch one candidate into the cache. Returns its full id, or None (logged in `problems`) when it fails."""
    sid = r.get("id") if isinstance(r.get("id"), str) else ""
    ext = re.sub(r"[^a-z0-9]", "", str(r.get("filetype") or "mp3").lower())[:5] or "mp3"
    local = CACHE / f"ov_{sid}.{ext}"
    try:
        if not ID_RE.fullmatch(sid):
            raise OvError("not a plain Openverse id")
        if local.is_symlink():
            raise OvError("a link sits in the cache where this sound would go")
        if local.exists() and not local.is_file():
            raise OvError("something that is not a plain file sits in the cache where this sound would go")
        if not local.exists():
            if not isinstance(r.get("url"), str) or not _https(r["url"]):
                raise OvError("not an https address")
            req = urllib.request.Request(r["url"], headers={"User-Agent": UA})
            with _OPEN.open(req, timeout=60) as resp:
                data = resp.read(MAX_BYTES + 1)
            if len(data) > MAX_BYTES:
                raise OvError(f"over {MAX_BYTES} bytes")
            if not data:
                raise OvError("empty file")
            _write(local, data)
        digest = _sha1(local)
    except (OvError, urllib.error.URLError, TimeoutError, OSError, ValueError) as e:
        msg = f'download skipped: "{r.get("title")}" ({sid}): {e}'
        log(msg)
        problems.append(msg)
        return None
    rec = man.get(sid) or {}
    rec.update(id=sid, title=r.get("title") or "untitled", creator=r.get("creator") or "unknown",
               creator_url=r.get("creator_url"),
               license=r.get("license"), license_version=r.get("license_version"), license_url=r.get("license_url"),
               source_url=r.get("foreign_landing_url"), file_url=r.get("url"), provider=r.get("provider"),
               duration_s=round((r.get("duration") or 0) / 1000.0, 3), attribution=r.get("attribution"),
               local=local.name, sha1=digest)
    rec.setdefault("earshot", {})
    man[sid] = rec
    return sid


def judge_key(sid, q, alts, man):
    """Cache key of one earshot reading: query, alternatives, the audio itself and the judge settings."""
    m = man[sid]
    if not m.get("sha1"):
        m["sha1"] = _sha1(CACHE / m["local"])
    blob = json.dumps({"q": q, "alts": list(alts or []), "audio": m["sha1"], "judge": JUDGE_ID}, sort_keys=True)
    return hashlib.sha1(blob.encode("utf-8")).hexdigest()[:16]


def judge(items, man, problems=None):
    """items: [(sid, query, alts)]. Runs earshot once, on this Mac, for every reading not cached yet.
    Returns [(sid, reading or None)] in the order of items. A sound earshot could not read gets None and one line
    in `problems`. Raises OvError when the earshot run itself fails, when it read none of the new sounds, or when
    a sound could not be read and no `problems` list was given."""
    keyed = [(s, q, a, judge_key(s, q, a, man)) for s, q, a in items]
    todo = [(s, q, a, k) for s, q, a, k in keyed if k not in man[s]["earshot"]]
    if todo:
        py = earshot_python()
        jobs = [{"key": f"{s}|{k}", "file": man[s]["local"], "query": q, "alts": a} for s, q, a, k in todo]
        jobs_name = f"_jobs_{os.getpid()}.json"          # one per run, so two runs never share it
        _write(CACHE / jobs_name, json.dumps(jobs).encode("utf-8"))
        env = dict(os.environ)
        env.setdefault("EARSHOT_THREADS", "2")
        try:
            # -I: isolated mode, so the cache folder (the working folder) is never searched for Python modules
            p = subprocess.run([py, "-I", "-", jobs_name], input=JUDGE, capture_output=True, text=True, timeout=900,
                               cwd=str(CACHE), env=env)
        except subprocess.TimeoutExpired as e:
            raise OvError(f"earshot timed out after {e.timeout:.0f} s")
        except OSError as e:
            raise OvError(f"earshot could not start: {e}")
        finally:
            (CACHE / jobs_name).unlink(missing_ok=True)
        if p.returncode != 0:
            raise OvError(f"earshot exited {p.returncode}: " + ((p.stderr or "").strip().splitlines() or ["?"])[-1])
        line = next((ln for ln in (p.stdout or "").splitlines() if ln.startswith("@@EARSHOT@@")), None)
        if line is None:
            raise OvError("earshot gave no result: " + ((p.stderr or "").strip().splitlines() or ["?"])[-1])
        try:
            recs = json.loads(line[len("@@EARSHOT@@"):])
            if not isinstance(recs, list):
                raise ValueError("not a list")
        except ValueError as e:
            raise OvError(f"earshot returned invalid JSON ({e})")
        by_key = {(s, k): (q, a) for s, q, a, k in todo}
        bad = []
        for rec in recs:
            if not isinstance(rec, dict):
                bad.append("a malformed reading")
                continue
            try:
                s, k = str(rec.pop("key")).split("|", 1)
                q, a = by_key[(s, k)]
            except (KeyError, ValueError, AttributeError):
                bad.append("a reading with an unknown key")
                continue
            if rec.get("error") or not usable(rec):
                bad.append(f'"{man[s]["title"]}": ' + str(rec.get("error") or "no z or p_real"))
                continue                     # never cached: the next run retries it
            rec.update(query=q, alts=a, judge=JUDGE_ID)
            man[s]["earshot"][k] = rec
        missing = sum(1 for s, _, _, k in todo if k not in man[s]["earshot"])
        if missing:
            msg = f"earshot could not read {missing} of {len(todo)} sound(s): " + "; ".join(bad or ["readings missing"])[:400]
            if missing == len(todo) or problems is None:
                raise OvError(msg)
            log(msg)
            problems.append(msg)
    return [(s, man[s]["earshot"].get(k)) for s, _, _, k in keyed]


def usable(rec):
    """A reading we may cache and judge by: z and p_real are both numbers."""
    return isinstance(rec.get("z"), (int, float)) and isinstance(rec.get("p_real"), (int, float))


def passes(e):
    return e.get("z") is not None and e["z"] >= MIN_Z and (e.get("p_real") or 0) >= MIN_P_REAL


def best(judged):
    ok = [(s, e) for s, e in judged if passes(e)]
    ok.sort(key=lambda t: (-t[1]["z"], -(t[1]["p_real"] or 0)))
    return ok[0] if ok else None


def pull(q, says, alts, n, max_s, man, problems):
    """Search, download n candidates, earshot-judge each on its best trim. Returns (winner or None, all judged).
    A failed download is skipped and logged; a failed search or earshot run raises OvError.
    Raises SetupError before any search when earshot is not installed."""
    earshot_python()
    cands = search(q, n=n, max_s=max_s)
    sids = [s for s in (download(r, man, problems) for r in cands) if s]
    save_manifest(man)
    if not sids:
        return None, []
    try:
        judged = [(s, e) for s, e in judge([(s, says, list(alts or []) + GENERIC_ALTS) for s in sids], man, problems) if e]
    finally:
        save_manifest(man)          # keeps the good readings of a batch that failed part way
    return best(judged), judged


def real_sfx_picker():
    """Import the Real SFX picker from REAL_SFX_SCRIPTS or ~/.claude/skills/real-sfx/scripts. Raises SetupError."""
    d = Path(os.environ.get("REAL_SFX_SCRIPTS") or Path.home() / ".claude" / "skills" / "real-sfx" / "scripts")
    if not (d / "picker.py").is_file():
        raise SetupError(f"Real SFX is not installed (no picker.py in {d}). Install the Real SFX skill, "
                         "or set REAL_SFX_SCRIPTS to its scripts folder.")
    if str(d) not in sys.path:
        sys.path.insert(0, str(d))
    import picker
    return picker


_INDEX = []


def library_index():
    """The Real SFX sound index, read once. Raises SetupError when Real SFX or its index is missing."""
    if not _INDEX:
        picker = real_sfx_picker()
        try:
            _INDEX.append(picker.load_index())
        except SystemExit as e:             # Real SFX exits when its index was never built
            raise SetupError(f"Real SFX has no sound index yet ({e}). Run its setup first: "
                             "python3 scripts/setup.py init --index, inside the real-sfx skill folder.")
    return _INDEX[0]


def hand_chosen(c):
    return bool(c.get("file") or c.get("id") is not None or c.get("uisfx"))


def local_fits(c):
    """How many library sounds fit this cue's pick spec (all tiers). 0 means the library cannot fill it."""
    if not c.get("pick"):
        return 0
    index = library_index()
    try:
        return len(real_sfx_picker().rank(index, dict(c["pick"])))
    except SystemExit as e:
        raise SetupError(f"Real SFX stopped while looking in your library ({e}).")


def ov_fields(sid, e, man):
    m = man[sid]
    keep = ("id", "title", "creator", "creator_url", "license", "license_version", "license_url", "source_url",
            "attribution", "provider")
    d = {k: m.get(k) for k in keep}
    d.update(z=e.get("z"), match=e.get("match"), p_real=e.get("p_real"), real=e.get("real"),
             p_vs_alts=e.get("p_vs_alts"), sounds_like=e.get("sounds_like"), trim=[e.get("start"), e.get("end")])
    return d


def credit_line(o):
    lic = (o.get("license") or "").lower()
    ver = o.get("license_version") or ""
    name = {"cc0": f"CC0 {ver}", "pdm": "Public Domain Mark"}.get(lic, f"CC {lic.upper()} {ver}").strip()
    return f'"{o.get("title")}" by {o.get("creator")} ({o.get("source_url")}), {name} ({o.get("license_url")})'


def credits_from(cues):
    seen, need, free = set(), [], []
    for c in cues:
        o = c.get("ov")
        if not o or o["id"] in seen:
            continue
        seen.add(o["id"])
        (free if (o.get("license") or "").lower() in NO_CREDIT else need).append(o)
    return need, free


def cmd_fallback(a):
    rep = Path(a.out).with_name(Path(a.out).stem + "_openverse.md")
    if Path(a.sheet).resolve() in (Path(a.out).resolve(), rep.resolve()):
        raise SetupError("--out, or the report beside it, is the sheet you gave me. Give the new sheet another name: "
                         "the old one is never written over.")
    sheet = json.loads(Path(a.sheet).read_text(encoding="utf-8"))
    cues = [c for c in sheet.get("cues", []) if c.get("openverse") and not hand_chosen(c)]
    if any(c.get("pick") for c in cues):
        library_index()                 # stop before any search when the library cannot be asked
    man = load_manifest()
    rows, used = [], set()      # rows: (cue, status, why, picked sid, judged, problems)
    for c in sheet.get("cues", []):
        ov = c.get("openverse")
        if not ov:
            continue
        if hand_chosen(c):
            rows.append((c, "skipped", "chosen by hand, skipped", None, [], []))
            continue
        n_local = local_fits(c)
        if n_local:
            rows.append((c, "library", f"library has {n_local} fitting sound(s): Openverse not used", None, [], []))
            continue
        problems = []
        if not ov.get("q"):
            c["skip_reason"] = "openverse: the block has no search words (q)"
            rows.append((c, "FAILED", "FAILED: the openverse block has no search words (q): cue stays quiet", None, [], problems))
            continue
        says = ov.get("says") or ov["q"]
        try:
            win, judged = pull(ov["q"], says, ov.get("alts"), ov.get("n", a.n), ov.get("max_s", 8.0), man, problems)
        except OvError as e:
            log(f'cue {c["t"]:.2f}s FAILED: {e}')
            c["skip_reason"] = f"openverse failed: {e}"
            rows.append((c, "FAILED", f"FAILED: {e}: cue stays quiet", None, [], problems))
            continue
        if win and win[0] in used:      # another cue already took it: next passing one
            rest = [(s, e) for s, e in judged if passes(e) and s not in used]
            rest.sort(key=lambda t: (-t[1]["z"], -(t[1]["p_real"] or 0)))
            win = rest[0] if rest else None
        if not win:
            why = "no Openverse candidate passed earshot" if judged else "no eligible Openverse candidate"
            c["skip_reason"] = "openverse: " + why
            rows.append((c, "quiet", why + ": cue stays quiet", None, judged, problems))
            continue
        sid, e = win
        used.add(sid)
        c["file"] = str(CACHE / man[sid]["local"])
        c.pop("skip_reason", None)
        if e.get("start") is not None and e.get("end") is not None:
            c["slice"] = [round(e["start"], 3), round(e["end"] - e["start"], 3)]
        c["source"] = "openverse"
        c["ov"] = ov_fields(sid, e, man)
        c.pop("pick", None)
        rows.append((c, "picked", "Openverse pick", sid, judged, problems))
    Path(a.out).write_text(json.dumps(sheet, indent=1, ensure_ascii=False), encoding="utf-8")
    rep.write_text(report_md(rows, man, sheet), encoding="utf-8")
    print(f"sheet: {a.out}\nreport: {rep}")
    for c, status, why, sid, _, _ in rows:
        o = c.get("ov") if sid else None
        tail = f' -> "{o["title"]}" {o["license"].upper()} by {o["creator"]}, z {o["z"]:+.1f}, p_real {o["p_real"]:.2f}' if o else ""
        print(f'  {c["t"]:6.2f}s {c.get("label", ""):28s} {why}{tail}')


def report_md(rows, man, sheet):
    failed = [(c, why, probs) for c, status, why, _, _, probs in rows if status in ("FAILED", "quiet")]
    judged_rows = [(s, e) for _, _, _, _, judged, _ in rows for s, e in judged]
    n_cues = sum(1 for r in rows if r[4])
    n_zfail = sum(1 for _, e in judged_rows if e.get("z") is None or e["z"] < MIN_Z)
    n_pfail = sum(1 for _, e in judged_rows if e.get("z") is not None and e["z"] >= MIN_Z and (e.get("p_real") or 0) < MIN_P_REAL)
    L = ["# Openverse fallback report", "",
         f"Gate: earshot match z >= {MIN_Z} and p_real >= {MIN_P_REAL}, judged on the trim earshot found. "
         "Licenses allowed: CC0 1.0, PDM 1.0, CC BY, with the license URL matching license and version "
         "(checked on every result). Source: Openverse (Freesound).", "",
         f"Totals: {len(judged_rows)} candidates judged over {n_cues} cue(s); "
         f"{len(judged_rows) - n_zfail - n_pfail} passed, {n_zfail} failed on match z, {n_pfail} failed on p_real.", "",
         "## Failed or quiet cues", ""]
    L += [f'- {c["t"]:.2f} s {c.get("label", "")}: {why}' + (f' ({"; ".join(p)})' if p else "") for c, why, p in failed] or ["- none"]
    L.append("")
    for c, status, why, sid, judged, probs in rows:
        L.append(f'## {c["t"]:.2f} s: {c.get("label", "")}')
        L.append(f"- {why}")
        L += [f"- problem: {p}" for p in probs]
        if c.get("openverse"):
            L.append(f'- query "{c["openverse"].get("q")}", earshot description "{c["openverse"].get("says") or c["openverse"].get("q")}"')
        if judged:
            L += ["", "| pick | sound | license | creator | match z | p_real | trim (s) | source |", "|---|---|---|---|---|---|---|---|"]
            for s, e in judged:
                m = man[s]
                mark = "PICK" if s == sid else ("pass" if passes(e) else "fail")
                tr = f'{e.get("start") or 0:.2f}-{e.get("end") or 0:.2f}' if e.get("end") else "-"
                z = f'{e["z"]:+.2f}' if e.get("z") is not None else e.get("error", "?")
                pr = f'{e["p_real"]:.2f}' if e.get("p_real") is not None else "-"
                L.append(f'| {mark} | {m["title"]} | {m["license"].upper()} {m.get("license_version") or ""} | '
                         f'{m["creator"]} | {z} | {pr} | {tr} | {m["source_url"]} |')
        L.append("")
    need, free = credits_from(sheet.get("cues", []))
    L += ["## Attribution (required for CC BY)", ""]
    L += [f"- {credit_line(o)}" for o in need] or ["- none"]
    L += ["", "## Public domain / CC0 (credit not required, listed for the record)", ""]
    L += [f"- {credit_line(o)}" for o in free] or ["- none"]
    return "\n".join(L) + "\n"


def cmd_credits(a):
    d = json.loads(Path(a.sheet).read_text(encoding="utf-8"))
    cues = d if isinstance(d, list) else d.get("cues", [])
    need, free = credits_from(cues)
    print("Sound credits (Openverse / Freesound):")
    for o in need:
        print("  " + credit_line(o))
    for o in free:
        print("  " + credit_line(o) + "  [no credit required]")
    if not need and not free:
        print("  none")


def cmd_search(a):
    for r in search(a.q, n=a.n, max_s=a.max_s):
        print(f'{r["id"]}  {r["license"].upper():5s} {(r.get("duration") or 0) / 1000:5.2f}s  '
              f'{(r.get("title") or "untitled")[:44]:44s}  {r.get("creator") or "unknown"}  {r.get("foreign_landing_url") or ""}')


def cmd_pull(a):
    man, problems = load_manifest(), []
    win, judged = pull(a.q, a.says or a.q, a.alts, a.n, a.max_s, man, problems)
    if not judged:
        print(f'no eligible Openverse sound for "{a.q}"')
    for s, e in judged:
        m = man[s]
        flag = "PICK" if win and s == win[0] else ("pass" if passes(e) else "fail")
        print(f'{flag:4s}  {m["title"][:40]:40s} {m["license"].upper():5s} {m["creator"][:18]:18s} '
              f'z {e.get("z") or 0:+.2f}  p_real {e.get("p_real") or 0:.2f}  {m["source_url"]}')
    for p in problems:
        print("  problem: " + p)


def cmd_demo(a):
    qs = a.queries or ["coin drop", "glass clink", "paper rustle"]
    earshot_python()
    man, problems = load_manifest(), []
    print("\n  Openverse  ->  earshot      free sounds, checked by ear before use")
    print("  licenses allowed: CC0, Public Domain, CC BY   (never NC, ND or SA)\n")
    rows = []
    for q in qs:
        print(f"  searching Openverse for \"{q}\" ...", flush=True)
        try:
            cands = search(q, n=a.n, max_s=6.0)
        except OvError as e:
            problems.append(f'"{q}": {e}')
            cands = []
        sids = [s for s in (download(r, man, problems) for r in cands) if s]
        save_manifest(man)
        rows.append((q, sids))
    items = [(s, f"a real recording of {q}", GENERIC_ALTS) for q, sids in rows for s in sids]
    judged = {}
    if not items:
        print()
    if items:
        print(f"  earshot is listening to {len(items)} sounds ...\n", flush=True)
        try:
            for (s, q_, _), (_, reading) in zip(items, judge(items, man, problems)):
                if reading:
                    judged[(s, q_)] = reading
        except OvError as e:
            problems.append(str(e))
        save_manifest(man)
    print(f'  {"sound":34s} {"license":9s} {"creator":18s} {"match z":>8s} {"real":>6s}   verdict')
    print("  " + "-" * 90)
    for q, sids in rows:
        sc = [(s, judged[(s, f"a real recording of {q}")]) for s in sids if (s, f"a real recording of {q}") in judged]
        if not sc:
            print(f'  {"(no match)":34s} {"-":9s} {"-":18s} {"-":>8s} {"-":>6s}   NO MATCH  (no eligible sound for "{q}")')
            continue
        w = best(sc)
        s, e = w if w else max(sc, key=lambda t: t[1].get("z") if t[1].get("z") is not None else -99)
        m = man[s]
        lic = {"cc0": "CC0", "pdm": "Public Dom", "by": "CC BY"}.get(m["license"], m["license"])
        print(f'  {m["title"][:34]:34s} {lic:9s} {m["creator"][:18]:18s} {e.get("z") or 0:>+8.1f} '
              f'{e.get("p_real") or 0:>6.2f}   {"PASS" if w else "FAIL"}  (best of {len(sc)} for "{q}")')
    print("\n  PASS = earshot hears a match (z 2.5+) AND a real recording (0.77+).")
    print("  Every sound keeps its license, creator and source link in the manifest.")
    print("  Made using Openverse. Not endorsed by Openverse.\n")
    for p in problems:
        print("  note: " + p)


def cmd_selfcheck(a):
    """Offline checks of the licence rule, the credit line and the earshot gate. No network, no earshot."""
    zero = "https://creativecommons.org/publicdomain/zero/1.0/"
    by4 = {"license": "by", "license_version": "4.0", "license_url": "https://creativecommons.org/licenses/by/4.0/"}
    credit_by = {"title": "Coins", "creator": "someone", "license": "by", "license_version": "4.0",
                 "source_url": "https://freesound.org/s/1/", "license_url": "https://creativecommons.org/licenses/by/4.0/"}
    cases = [
        ("CC0 1.0 passes", lambda: license_ok({"license": "cc0", "license_version": "1.0", "license_url": zero})),
        ("PDM 1.0 passes", lambda: license_ok({"license": "pdm", "license_version": "1.0",
                                               "license_url": "http://creativecommons.org/publicdomain/mark/1.0"})),
        ("BY 4.0 with its own URL passes", lambda: license_ok(by4)),
        ("BY-NC fails", lambda: not license_ok({"license": "by-nc", "license_version": "4.0",
                                                "license_url": "https://creativecommons.org/licenses/by-nc/4.0/"})),
        ("BY 4.0 with a BY 3.0 URL fails",
         lambda: not license_ok(dict(by4, license_url="https://creativecommons.org/licenses/by/3.0/"))),
        ("BY 4.0 with a BY-NC URL fails",
         lambda: not license_ok(dict(by4, license_url="https://creativecommons.org/licenses/by-nc/4.0/"))),
        ("BY 4.0 with no URL fails", lambda: not license_ok(dict(by4, license_url=None))),
        ("mature CC0 fails", lambda: not license_ok({"license": "cc0", "license_version": "1.0", "mature": True,
                                                     "license_url": zero})),
        ("expected URL for cc0 1.0",
         lambda: expected_license_url("cc0", "1.0") == "creativecommons.org/publicdomain/zero/1.0"),
        ("expected URL for by 3.0",
         lambda: expected_license_url("by", "3.0") == "creativecommons.org/licenses/by/3.0"),
        ("BY-SA 4.0 fails", lambda: not license_ok({"license": "by-sa", "license_version": "4.0",
                                                    "license_url": "https://creativecommons.org/licenses/by-sa/4.0/"})),
        ("no expected URL for by-sa 4.0", lambda: expected_license_url("by-sa", "4.0") is None),
        ("a CC BY version that does not exist fails",
         lambda: not license_ok({"license": "by", "license_version": "9.9",
                                 "license_url": "https://creativecommons.org/licenses/by/9.9/"})),
        ("a licence that is not text fails", lambda: not license_ok({"license": 4, "license_version": 1.0,
                                                                    "license_url": None})),
        ("a plain Openverse id is accepted", lambda: bool(ID_RE.fullmatch("ce913340-b078-4fcd-a014-d7705e4fb8df"))),
        ("an id with a path in it is refused", lambda: not ID_RE.fullmatch("../../ce913340-b078")),
        ("no expected URL for cc0 2.0", lambda: expected_license_url("cc0", "2.0") is None),
        ("no expected URL for by-nc 4.0", lambda: expected_license_url("by-nc", "4.0") is None),
        ("credit line for CC BY 4.0", lambda: credit_line(credit_by) ==
         '"Coins" by someone (https://freesound.org/s/1/), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)'),
        ("credit line for CC0 1.0", lambda: credit_line({"title": "T", "creator": "c", "license": "cc0",
                                                         "license_version": "1.0", "source_url": "u",
                                                         "license_url": "l"}) == '"T" by c (u), CC0 1.0 (l)'),
        ("z 2.5 and p_real 0.77 pass", lambda: passes({"z": 2.5, "p_real": 0.77})),
        ("z 2.49 fails", lambda: not passes({"z": 2.49, "p_real": 0.95})),
        ("p_real 0.76 fails", lambda: not passes({"z": 4.0, "p_real": 0.76})),
        ("missing z fails", lambda: not passes({"z": None, "p_real": 0.95})),
        ("missing p_real fails", lambda: not passes({"z": 4.0})),
        ("best takes the highest passing z", lambda: best([("a", {"z": 3.0, "p_real": 0.9}),
                                                           ("b", {"z": 5.0, "p_real": 0.8}),
                                                           ("c", {"z": 9.0, "p_real": 0.5})])[0] == "b"),
        ("best breaks a z tie on p_real", lambda: best([("a", {"z": 3.0, "p_real": 0.8}),
                                                        ("b", {"z": 3.0, "p_real": 0.9})])[0] == "b"),
        ("best is None when nothing passes", lambda: best([("a", {"z": 2.0, "p_real": 0.99})]) is None),
    ]
    for name, check in cases:
        try:
            ok = check()
        except Exception as e:          # a crash is a failure of that case
            ok, name = False, f"{name} (raised {type(e).__name__}: {e})"
        print(("ok    " if ok else "FAIL  ") + name)
        if not ok:
            print(f"SELFCHECK_FAILED: {name}")
            sys.exit(1)
    print("SELFCHECK_OK")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd", required=True)
    s = sp.add_parser("search"); s.add_argument("q"); s.add_argument("--n", type=int, default=8); s.add_argument("--max-s", type=float, default=8.0)
    p = sp.add_parser("pull"); p.add_argument("q"); p.add_argument("--says"); p.add_argument("--alts", nargs="*")
    p.add_argument("--n", type=int, default=4); p.add_argument("--max-s", type=float, default=8.0)
    f = sp.add_parser("fallback"); f.add_argument("sheet"); f.add_argument("--out", required=True); f.add_argument("--n", type=int, default=5)
    c = sp.add_parser("credits"); c.add_argument("sheet")
    d = sp.add_parser("demo"); d.add_argument("queries", nargs="*"); d.add_argument("--n", type=int, default=3)
    sp.add_parser("selfcheck")
    a = ap.parse_args()
    try:
        {"search": cmd_search, "pull": cmd_pull, "fallback": cmd_fallback, "credits": cmd_credits, "demo": cmd_demo,
         "selfcheck": cmd_selfcheck}[a.cmd](a)
    except OvError as e:
        sys.exit(f"openverse: {e}")
    except SetupError as e:
        sys.exit(str(e))


if __name__ == "__main__":
    main()
