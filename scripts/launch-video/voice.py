#!/usr/bin/env python3
"""Voice-over for the launch video with Kokoro (neural TTS, runs offline on Apple Silicon via
mlx-audio), then a spelling check: every line is transcribed back with Whisper and compared word
by word with the script. Lines that do not match are reported and fail the run.

Run it with a Python that has mlx_audio and faster_whisper, and the models cached:
  python voice.py lines.json out_dir voice speed
lines.json: [{"id": "0", "text": "..."}]. Writes out_dir/<id>.wav (44.1 kHz mono) and check.json.
"""
import difflib, json, os, re, subprocess, sys

os.environ.setdefault("HF_HUB_OFFLINE", "1")
lines = json.load(open(sys.argv[1]))
out = sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else "af_heart"
speed = sys.argv[4] if len(sys.argv) > 4 else "0.95"
os.makedirs(out, exist_ok=True)

# How the narrator should say product words. The text on screen is unchanged; this only shapes speech.
SAY = [(r"\bGoFully\b", "GoFully"), (r"\bQR\b", "Q R"), (r"\bPNG\b", "P N G"), (r"\bJPG\b", "J P G"), (r"\bPDF\b", "P D F")]


def spoken(text):
    for pat, rep in SAY:
        text = re.sub(pat, rep, text)
    return text


def words(text):
    t = text.lower().replace("go fully", "gofully").replace("go-fully", "gofully")
    for a, b in (("q r", "qr"), ("p n g", "png"), ("j p g", "jpg"), ("jpeg", "jpg"), ("p d f", "pdf")):
        t = t.replace(a, b)
    # Digits and homophones the transcriber may write differently from the script.
    nums = {"1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten", "ad": "add"}
    return [nums.get(w, w) for w in re.findall(r"[a-z0-9]+", t)]


for ln in lines:
    raw = os.path.join(out, f"{ln['id']}_raw")
    subprocess.run([sys.executable, "-m", "mlx_audio.tts.generate", "--model", "mlx-community/Kokoro-82M-bf16", "--voice", voice,
                    "--lang_code", "a", "--speed", speed, "--text", spoken(ln["text"]), "--output_path", out, "--file_prefix",
                    f"{ln['id']}_raw", "--audio_format", "wav", "--join_audio"], check=True, capture_output=True)
    src = next(os.path.join(out, f) for f in sorted(os.listdir(out)) if f.startswith(f"{ln['id']}_raw") and f.endswith(".wav"))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ar", "44100", "-ac", "1", os.path.join(out, f"{ln['id']}.wav")], check=True)
    os.remove(src)

from faster_whisper import WhisperModel  # noqa: E402

model = WhisperModel("base", device="cpu", compute_type="int8")
report, bad = [], 0
for ln in lines:
    segs, _ = model.transcribe(os.path.join(out, f"{ln['id']}.wav"), language="en", beam_size=5,
                               initial_prompt="GoFully, Redact page, PNG, JPG, PDF, QR codes.")
    heard = " ".join(s.text.strip() for s in segs)
    a, b = words(ln["text"]), words(heard)
    # A difference only counts when the letters differ: "screen shots" = "screenshots", "pop-up" = "popup".
    diff = [f"{op}: {' '.join(a[i1:i2])} -> {' '.join(b[j1:j2])}" for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b).get_opcodes()
            if op != "equal" and "".join(a[i1:i2]) != "".join(b[j1:j2])]
    ok = not diff
    bad += 0 if ok else 1
    report.append({"id": ln["id"], "ok": ok, "script": ln["text"], "heard": heard, "diff": diff})
    print(("OK   " if ok else "DIFF ") + ln["text"] + ("" if ok else f"\n     heard: {heard}\n     " + "; ".join(diff)))
json.dump(report, open(os.path.join(out, "check.json"), "w"), indent=1)
sys.exit(1 if bad else 0)
