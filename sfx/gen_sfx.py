import array
import math
import random
import wave
from pathlib import Path

SFX_DIR = Path(__file__).resolve().parent
SR = 48000


def write_wav(path: Path, samples: list[float]) -> None:
    peak = max((abs(s) for s in samples), default=1.0)
    scale = 0.90 / peak if peak > 0.90 else 1.0
    pcm = array.array("h")
    for s in samples:
        v = int(max(-0.98, min(0.98, s * scale)) * 32767)
        pcm.append(v)
        pcm.append(v)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def make_whoosh(dur: float = 0.48) -> list[float]:
    n = int(SR * dur)
    rng = random.Random(77)
    out = [0.0] * n
    acc = 0.0
    for i in range(n):
        t = i / SR
        u = t / dur
        env = math.sin(math.pi * u) ** 1.8
        acc = acc * 0.92 + rng.uniform(-1.0, 1.0) * 0.08
        sub = 0.3 * math.sin(2.0 * math.pi * (105.0 - 45.0 * u) * t)
        out[i] = (acc * 2.5 + sub) * env * 0.6
    return out


def make_pop(dur: float = 0.18) -> list[float]:
    n = int(SR * dur)
    out = [0.0] * n
    phase = 0.0
    for i in range(n):
        t = i / SR
        freq = 320.0 + 460.0 * math.exp(-t * 32.0)
        phase += 2.0 * math.pi * freq / SR
        env = math.exp(-t * 24.0) * (1.0 - math.exp(-t * 400.0))
        out[i] = math.sin(phase) * env * 0.7
    return out


def make_spark(dur: float = 0.35) -> list[float]:
    n = int(SR * dur)
    out = [0.0] * n
    for i in range(n):
        t = i / SR
        env = math.exp(-t * 13.0) * (1.0 - math.exp(-t * 260.0))
        sig = (
            0.55 * math.sin(2.0 * math.pi * 1174.66 * t)
            + 0.35 * math.sin(2.0 * math.pi * 1760.0 * t)
        )
        out[i] = sig * env * 0.68
    return out


def make_chime_ok(dur: float = 0.45) -> list[float]:
    n = int(SR * dur)
    out = [0.0] * n
    for i in range(n):
        t = i / SR
        s1 = math.sin(2.0 * math.pi * 659.25 * t) * math.exp(-t * 15.0) if t < 0.18 else 0.0
        t2 = t - 0.11
        s2 = math.sin(2.0 * math.pi * 987.77 * t2) * math.exp(-t2 * 11.0) if t2 >= 0.0 else 0.0
        out[i] = (s1 * 0.55 + s2 * 0.7) * 0.7
    return out


def make_buzz_miss(dur: float = 0.40) -> list[float]:
    n = int(SR * dur)
    out = [0.0] * n
    for i in range(n):
        t = i / SR
        env = math.exp(-t * 8.5) * (1.0 - math.exp(-t * 180.0))
        sig = 0.6 * math.sin(2.0 * math.pi * 185.0 * t) + 0.35 * math.sin(2.0 * math.pi * 277.0 * t)
        out[i] = sig * env * 0.65
    return out


def main() -> None:
    write_wav(SFX_DIR / "whoosh.wav", make_whoosh())
    write_wav(SFX_DIR / "pop.wav", make_pop())
    write_wav(SFX_DIR / "spark.wav", make_spark())
    write_wav(SFX_DIR / "chime_ok.wav", make_chime_ok())
    write_wav(SFX_DIR / "buzz_miss.wav", make_buzz_miss())
    print("Generated 5 tactile SFX WAVs in", SFX_DIR)


if __name__ == "__main__":
    main()
