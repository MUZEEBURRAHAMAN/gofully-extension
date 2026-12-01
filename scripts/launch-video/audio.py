#!/usr/bin/env python3
"""Music bed, sound effects and voice-over mix for the GoFully launch video.

Everything is synthesised here (no downloaded audio), so the track is free to use anywhere.
Usage: python3 audio.py timeline.json out.wav
"""
import json, sys, wave
import numpy as np
from scipy.signal import butter, lfilter, sosfilt, fftconvolve

SR = 44100
rng = np.random.default_rng(7)
timeline = json.load(open(sys.argv[1]))
N = int((timeline["total"] + 1.0) * SR)


def env(n, attack, release):
    e = np.ones(n)
    a, r = int(attack * SR), int(release * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e


def lowpass(x, cutoff):
    # One-pole low-pass, enough to soften noise and pads.
    k = np.exp(-2 * np.pi * cutoff / SR)
    return lfilter([1 - k], [1, -k], x)


def note(f):
    return 440.0 * 2 ** ((f - 69) / 12)


# ─── Music: original track in the style of upbeat product films. ───
# 100 BPM, F major, F Dm Bb C one bar each: warm pad, marimba-like pluck in eighths, soft
# bass, kick on 1 and 3, finger-snap on 2 and 4, quiet shaker.
def music(fade_in=1.5, fade_out=3.0):
    out = np.zeros(N)
    beat = 60 / 100
    bar = beat * 4
    chords = [[41, 53, 57, 60, 65], [38, 50, 53, 57, 62], [34, 46, 50, 53, 58], [36, 48, 52, 55, 60]]  # F Dm Bb C
    i = 0
    pos = 0.0
    while pos < N / SR:
        ch = chords[i % 4]
        start, n = int(pos * SR), int(bar * SR)
        tt = np.arange(n) / SR
        seg = np.zeros(n)
        for m in ch[1:]:
            f = note(m)
            seg += 0.11 * (np.sin(2 * np.pi * f * tt) + 0.6 * np.sin(2 * np.pi * f * 1.004 * tt + 1) + 0.2 * np.sin(2 * np.pi * 2 * f * tt))
        seg *= env(n, 0.35, 0.35)
        end = min(N, start + n)
        out[start:end] += seg[: end - start]
        arp = [ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[4] + 12, ch[3] + 12, ch[2] + 12, ch[4] + 12, ch[3] + 24]
        for k in range(8):
            s0 = start + int(k * beat / 2 * SR)
            ln = int(0.5 * SR)
            if s0 + ln >= N: break
            t2 = np.arange(ln) / SR
            f = note(arp[k])
            mar = np.sin(2 * np.pi * f * t2) * np.exp(-t2 * 9) + 0.35 * np.sin(2 * np.pi * 4 * f * t2) * np.exp(-t2 * 40)
            out[s0:s0 + ln] += 0.11 * mar * np.minimum(1, t2 / 0.003)
            if k % 2 == 0:  # bass on quarter notes
                fb = note(ch[0])
                lb = int(0.4 * SR); t3 = np.arange(lb) / SR
                if s0 + lb < N:
                    out[s0:s0 + lb] += 0.22 * np.sin(2 * np.pi * fb * t3) * np.exp(-t3 * 5) * np.minimum(1, t3 / 0.01)
        for k in range(4):
            s0 = start + int(k * beat * SR)
            if k % 2 == 0 and s0 + 9000 < N:
                t3 = np.arange(9000) / SR
                out[s0:s0 + 9000] += 0.42 * np.sin(2 * np.pi * (48 + 80 * np.exp(-t3 * 32)) * t3) * np.exp(-t3 * 13)
            if k % 2 == 1 and s0 + 5000 < N:
                t3 = np.arange(5000) / SR
                snap = rng.standard_normal(5000) * np.exp(-t3 * 70) + 0.5 * np.sin(2 * np.pi * 1900 * t3) * np.exp(-t3 * 120)
                out[s0:s0 + 5000] += 0.09 * snap
            for h in range(4):
                s1 = s0 + int(h * beat / 4 * SR)
                if s1 + 1800 < N:
                    out[s1:s1 + 1800] += (0.018 if h % 2 else 0.01) * rng.standard_normal(1800) * np.exp(-np.arange(1800) / SR * 90)
        pos += bar
        i += 1
    out = lowpass(out, 7000)
    out *= env(N, fade_in, fade_out)
    return out


# ─── Sound effects ───────────────────────────────────────────────────────────
# Each cue is synthesised fresh with small random pitch/level changes, so repeated clicks and
# pops never sound copy-pasted. Effects are stereo (panned) and share a short room reverb.
def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype="high", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype="low", fs=SR, output="sos"), x)


def swept(x, f0, f1, q=4.0, blocks=48):
    """Band-pass whose centre glides from f0 to f1 (log), block by block with overlap-add."""
    n = len(x); out = np.zeros(n); hop = n // blocks + 1; win = np.hanning(hop * 2)
    for b in range(blocks + 1):
        s0 = max(0, b * hop - hop // 2); s1 = min(n, s0 + hop * 2)
        if s1 - s0 < 16: continue
        fc = f0 * (f1 / f0) ** min(1, b / blocks)
        bw = fc / q
        seg = bp(x[s0:s1], max(30, fc - bw), min(SR / 2 - 100, fc + bw))
        out[s0:s1] += seg * win[: s1 - s0]
    return out


def ex(n, rate):
    return np.exp(-np.arange(n) / SR * rate)


def t_(n):
    return np.arange(n) / SR


def fm_bell(f, dur, ratio=3.5, index=2.2, decay=3.0):
    n = int(dur * SR); tt = t_(n)
    mod = index * ex(n, decay * 1.6) * np.sin(2 * np.pi * f * ratio * tt)
    return np.sin(2 * np.pi * f * tt + mod) * ex(n, decay) * np.minimum(1, tt / 0.002)


def layer(*parts):
    """Sum signals of different lengths: layer((sig, offset_seconds, gain), ...)."""
    n = max(int(o * SR) + len(x) for x, o, g in parts); y = np.zeros(n)
    for x, o, g in parts:
        i = int(o * SR); y[i:i + len(x)] += g * x
    return y


def make(kind, v):
    """v: 0..1 random variation for this instance."""
    pitch = 2 ** ((v - 0.5) * 0.25)  # about ±1.5 semitones
    if kind == "whoosh":  # airy pass-by: swept band of noise, fast in, soft out
        n = int(0.7 * SR); x = rng.standard_normal(n)
        shape = np.concatenate([np.linspace(0, 1, int(n * 0.45)) ** 2, np.linspace(1, 0, n - int(n * 0.45)) ** 1.5])
        y = swept(x, 350 * pitch, 3200 * pitch, q=2.5) * shape
        return 0.55 * y, -0.6 + 1.2 * v
    if kind == "riser":  # tension: rising noise plus a sine glide, ends in a lift
        n = int(1.4 * SR); tt = t_(n); x = rng.standard_normal(n)
        g = np.linspace(0, 1, n) ** 2.4
        y = swept(x, 300, 6000, q=3) * g + 0.12 * np.sin(2 * np.pi * np.cumsum(180 + 900 * g) / SR) * g
        return 0.4 * y * np.concatenate([np.ones(n - 600), np.linspace(1, 0, 600)]), 0
    if kind == "click":  # trackpad/mouse: sharp press + softer release 70 ms later
        n = int(0.12 * SR); y = np.zeros(n)
        for off, lvl, f in ((0, 1.0, 3800), (int(0.07 * SR), 0.45, 3000)):
            m = int(0.012 * SR); burst = rng.standard_normal(m) * ex(m, 900)
            body = np.sin(2 * np.pi * 180 * pitch * t_(m)) * ex(m, 300) * 0.6
            y[off:off + m] += lvl * (bp(burst, 1500, f * pitch) + body)
        return 0.6 * y, 0.15
    if kind == "key":  # soft laptop key: short thock + top click
        n = int(0.05 * SR); tt = t_(n)
        y = 0.7 * bp(rng.standard_normal(n), 1800, 6500) * ex(n, 650) + 0.5 * np.sin(2 * np.pi * 240 * pitch * tt) * ex(n, 120)
        return 0.32 * y * (0.7 + 0.6 * v), -0.3 + 0.6 * v
    if kind == "tick":  # glassy UI tick
        y = fm_bell(2400 * pitch, 0.18, ratio=2.01, index=1.2, decay=28)
        top = fm_bell(4800 * pitch, 0.1, 1.5, 0.5, 40); y[: len(top)] += 0.3 * top
        return 0.28 * y, 0.2
    if kind == "pop":  # bubble pop: quick upward pitch blip with a little air
        n = int(0.16 * SR); tt = t_(n)
        f = (420 + 900 * (1 - ex(n, 60))) * pitch
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * ex(n, 26) * np.minimum(1, tt / 0.003)
        y += 0.15 * bp(rng.standard_normal(n), 2000, 7000) * ex(n, 120)
        return 0.42 * y * (0.8 + 0.4 * v), -0.5 + v
    if kind == "shutter":  # camera: mirror slap, curtain whirr, second slap, with metallic ring
        n = int(0.32 * SR); y = np.zeros(n)
        for off, lvl in ((0, 1.0), (int(0.11 * SR), 0.8)):
            m = int(0.03 * SR)
            slap = bp(rng.standard_normal(m), 900, 7000) * ex(m, 220)
            thump = np.sin(2 * np.pi * 120 * t_(m)) * ex(m, 90)
            y[off:off + m] += lvl * (slap + 0.8 * thump)
        w0, w1 = int(0.02 * SR), int(0.11 * SR)
        y[w0:w1] += 0.25 * bp(rng.standard_normal(w1 - w0), 2500, 9000) * np.hanning(w1 - w0)
        ring = 0.12 * fm_bell(3100, 0.25, 1.41, 1.5, 22)
        y[: len(ring)] += ring
        return 0.7 * y, 0
    if kind == "beep":  # countdown: soft rounded tone with octave
        n = int(0.22 * SR); tt = t_(n)
        y = (np.sin(2 * np.pi * 880 * tt) + 0.3 * np.sin(2 * np.pi * 1760 * tt)) * ex(n, 14) * np.minimum(1, tt / 0.004)
        return 0.26 * y, 0
    if kind == "chime":  # bright two-note bell, a fifth apart, wide in stereo
        y = layer((fm_bell(1046.5, 2.2, 3.5, 1.8, 2.2), 0, 1), (fm_bell(2093, 1.6, 2.0, 1.0, 3.5), 0, 0.5),
                  (fm_bell(1568, 2.0, 3.5, 1.6, 2.4), 0.11, 1), (fm_bell(3136, 1.2, 2.0, 0.8, 4), 0.11, 0.4))
        return 0.16 * y, "wide"
    if kind == "hit":  # soft cinematic impact: sub drop, felt thud, air
        n = int(0.9 * SR); tt = t_(n)
        sub = np.sin(2 * np.pi * np.cumsum(42 + 110 * ex(n, 22)) / SR) * ex(n, 5)
        thud = lp(rng.standard_normal(n), 900) * ex(n, 30)
        air = hp(rng.standard_normal(n), 4000) * ex(n, 14) * 0.15
        return 0.6 * (sub + 0.6 * thud + air), 0
    if kind == "sparkle":  # glittery run for logo shine
        y = np.zeros(int(0.9 * SR))
        for k, f in enumerate([2093, 2637, 3136, 3951, 4186, 5274]):
            b = fm_bell(f * pitch, 0.5, 2.0, 0.6, 9); off = int(k * 0.05 * SR)
            y[off: off + len(b)] += b * (0.9 - k * 0.1)
        return 0.11 * y, "wide"
    raise ValueError(kind)


def place(bus, sig, at, gain, pan):
    i = int(at * SR); j = min(bus.shape[0], i + len(sig))
    if j <= i: return
    s = sig[: j - i] * gain
    if pan == "wide":  # tiny delay between channels for width
        d = int(0.012 * SR); r = np.concatenate([np.zeros(d), s])[: len(s)]
        bus[i:j, 0] += s; bus[i:j, 1] += r
    else:
        p = (pan + 1) / 2
        bus[i:j, 0] += s * np.cos(p * np.pi / 2); bus[i:j, 1] += s * np.sin(p * np.pi / 2)


def reverb(bus, seconds=1.1, mix=0.18):
    n = int(seconds * SR)
    out = np.zeros_like(bus)
    for ch in range(2):
        ir = rng.standard_normal(n) * ex(n, 6.5 / seconds)
        ir = lp(ir, 6000); ir[: int(0.012 * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2))
        out[:, ch] = fftconvolve(bus[:, ch], ir)[: len(bus)]
    return bus + mix * out


def read_wav(path):
    w = wave.open(path)
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
    return x


fx = np.zeros((N, 2))
for c in timeline["sfx"]:
    sig, pan = make(c["type"], rng.random())
    place(fx, sig, c["t"], c.get("gain", 1), pan)
fx = reverb(fx)

vo = np.zeros(N)
for v in timeline.get("vo", []):
    x = read_wav(v["file"]) * 1.15
    i = int(v["t"] * SR); j = min(N, i + len(x))
    vo[i:j] += x[: j - i]

# Duck the music about 7 dB while the voice speaks; effects duck a little too.
active = np.convolve((np.abs(vo) > 0.01).astype(float), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
duck = 1 - 0.55 * np.clip(active * 3, 0, 1)
fxduck = 1 - 0.25 * np.clip(active * 3, 0, 1)

mx = music(timeline.get("musicFadeIn", 1.5), timeline.get("musicFadeOut", 3.0))
music_st = np.stack([mx, mx], axis=1) * (timeline.get("musicGain", 0.55) * duck)[:, None]
mix = music_st + 0.85 * fx * fxduck[:, None] + vo[:, None]
mix = np.tanh(mix * 1.1) / np.tanh(1.1)  # gentle limiter
mix = mix / max(1e-9, np.max(np.abs(mix))) * 0.89
pcm = (mix * 32767).astype(np.int16)
w = wave.open(sys.argv[2], "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print("wrote", sys.argv[2])
