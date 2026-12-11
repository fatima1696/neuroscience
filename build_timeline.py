import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TIMELINE_PATH = ROOT / "timeline.json"
ASS_PATH = ROOT / "packaging" / "overlays.ass"

FPS = 30
TOTAL_DURATION_SEC = 79.80
TOTAL_FRAMES = math.ceil(TOTAL_DURATION_SEC * FPS)  # 2394

# Exact phrase timestamps locked directly to the uploaded narration audio & frame strips
PHRASES = [
    (0.15, 0.90, "neuroscience shows"),
    (0.90, 1.75, "that when you focus"),
    (1.75, 2.75, "on the good in life,"),
    (2.75, 3.50, "your brain"),
    (3.50, 4.75, "can literally rewire"),
    (4.75, 5.35, "itself"),
    (5.35, 6.80, "to look for even more good."),
    (7.00, 7.95, "and a strange experiment"),
    (7.95, 8.80, "with a newspaper"),
    (8.80, 9.65, "shows how."),
    (9.90, 10.85, "this is the magic"),
    (10.85, 11.85, "of neuroplasticity."),
    (12.00, 12.90, "your brain has"),
    (12.90, 14.55, "about 86 billion neurons."),
    (14.85, 16.00, "every time you notice something,"),
    (16.00, 16.80, "a group of them"),
    (16.80, 17.45, "fires together."),
    (17.55, 18.90, "and neurons that fire together,"),
    (18.90, 19.95, "wire together."),
    (20.20, 20.90, "repeat it,"),
    (20.90, 21.85, "and that connection"),
    (21.85, 22.90, "gets stronger, faster,"),
    (22.90, 23.85, "and easier to use."),
    (24.00, 25.35, "like a path through grass,"),
    (25.45, 26.40, "the more you walk it,"),
    (26.40, 27.45, "the clearer it gets."),
    (27.85, 29.25, "that's why what you repeatedly notice,"),
    (29.25, 30.70, "your brain gets better at finding."),
    (30.95, 31.90, "focus on threats,"),
    (31.90, 33.30, "and you spot more threats."),
    (33.45, 34.35, "focus on the good,"),
    (34.35, 35.70, "and you spot more good."),
    (35.95, 36.85, "here's the weird part."),
    (36.95, 37.90, "a psychologist asked people"),
    (37.90, 38.85, "to count the photos"),
    (38.85, 39.50, "in a newspaper."),
    (39.65, 40.45, "on page two,"),
    (40.45, 41.85, "in letters over two inches high,"),
    (41.85, 43.25, "it said: stop counting."),
    (43.25, 44.75, "there are 43 photographs."),
    (44.95, 46.35, "people who called themselves lucky"),
    (46.35, 47.35, "saw it in seconds."),
    (47.50, 48.40, "the unlucky ones"),
    (48.40, 49.85, "kept counting for about two minutes,"),
    (49.95, 50.90, "and missed a second message"),
    (50.90, 52.75, "offering them $250."),
    (52.85, 53.65, "same page."),
    (53.85, 55.30, "they were just looking for something else."),
    (55.45, 56.40, "and you can train it."),
    (56.50, 57.90, "people who wrote a few thank-you letters"),
    (57.90, 59.40, "had brains more tuned to gratitude"),
    (59.40, 60.55, "three months later."),
    (60.90, 62.40, "and people who wrote down three good things"),
    (62.40, 63.40, "every night,"),
    (63.40, 64.35, "for just one week,"),
    (64.35, 65.35, "were still happier"),
    (65.35, 66.40, "six months later."),
    (66.55, 67.35, "but it's not instant."),
    (67.45, 68.40, "one good thought"),
    (68.40, 69.35, "won't rewire anything."),
    (69.50, 70.45, "it's a skill you train,"),
    (70.45, 71.40, "with small reps,"),
    (71.40, 72.25, "every day."),
    (72.45, 73.35, "tonight, write down"),
    (73.35, 74.80, "three good things from your day,"),
    (74.80, 75.85, "and why they happened."),
    (76.00, 77.35, "tell me one of them in the comments,"),
    (77.45, 78.75, "and send this to someone"),
    (78.75, 79.75, "who needs to hear it."),
]

SFX_EVENTS = [
    {"atSec": 3.55,  "file": "sfx/spark.wav",     "gainDb": -17, "trigger": "Brain pathways rewire gold"},
    {"atSec": 7.00,  "file": "sfx/whoosh.wav",    "gainDb": -18, "trigger": "Camera whip to newspaper teaser"},
    {"atSec": 12.95, "file": "sfx/pop.wav",       "gainDb": -16, "trigger": "86 billion neurons badge"},
    {"atSec": 16.80, "file": "sfx/spark.wav",     "gainDb": -16, "trigger": "Neurons fire together"},
    {"atSec": 18.95, "file": "sfx/chime_ok.wav",  "gainDb": -17, "trigger": "Wire together synapse bridge"},
    {"atSec": 21.85, "file": "sfx/pop.wav",       "gainDb": -17, "trigger": "Myelin rings snap on"},
    {"atSec": 24.00, "file": "sfx/whoosh.wav",    "gainDb": -18, "trigger": "Glide to grass meadow path"},
    {"atSec": 30.95, "file": "sfx/buzz_miss.wav", "gainDb": -18, "trigger": "Threat scanner red highlight"},
    {"atSec": 33.50, "file": "sfx/chime_ok.wav",  "gainDb": -17, "trigger": "Good scanner green highlight"},
    {"atSec": 36.00, "file": "sfx/whoosh.wav",    "gainDb": -18, "trigger": "Whip to newspaper experiment"},
    {"atSec": 42.10, "file": "sfx/pop.wav",       "gainDb": -15, "trigger": "STOP COUNTING 43 photos highlight"},
    {"atSec": 46.30, "file": "sfx/chime_ok.wav",  "gainDb": -16, "trigger": "Lucky saw it in seconds"},
    {"atSec": 51.30, "file": "sfx/buzz_miss.wav", "gainDb": -16, "trigger": "Missed $250 ad"},
    {"atSec": 56.40, "file": "sfx/whoosh.wav",    "gainDb": -18, "trigger": "Glide to gratitude letters & brain"},
    {"atSec": 65.30, "file": "sfx/chime_ok.wav",  "gainDb": -17, "trigger": "6 months happier graph"},
    {"atSec": 68.40, "file": "sfx/buzz_miss.wav", "gainDb": -18, "trigger": "Single spine retracts"},
    {"atSec": 70.60, "file": "sfx/spark.wav",     "gainDb": -16, "trigger": "Daily reps lock spine"},
    {"atSec": 72.50, "file": "sfx/whoosh.wav",    "gainDb": -18, "trigger": "Glide to tonight's notebook"},
]


def split_into_reference_cues() -> list[dict]:
    """Splits phrases into crisp 1-3 word cues matching the vending-machine reference subtitles."""
    cues = []
    for t0, t1, text in PHRASES:
        words = text.split()
        if len(words) <= 3:
            cues.append({"startSec": round(t0, 3), "endSec": round(t1, 3), "text": text})
        else:
            mid = len(words) // 2
            t_mid = t0 + (t1 - t0) * (mid / len(words))
            cues.append({"startSec": round(t0, 3), "endSec": round(t_mid, 3), "text": " ".join(words[:mid])})
            cues.append({"startSec": round(t_mid, 3), "endSec": round(t1, 3), "text": " ".join(words[mid:])})
    return cues


def fmt_ass_time(sec: float) -> str:
    sec = max(0.0, sec)
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = sec % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def write_ass(cues: list[dict]) -> None:
    ASS_PATH.parent.mkdir(parents=True, exist_ok=True)
    # Exact vending-machine reference subtitle style:
    # Lower-middle third (MarginV=590 -> y ~ 69% from top), compact 50px Montserrat ExtraBold,
    # clean white fill + crisp 4.5px #181C24 dark-ink outline, lowercase/natural-case 1-3 words.
    header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: SubMain,Montserrat ExtraBold,50,&H00FFFFFF,&H00FFFFFF,&H00241C18,&H50000000,-1,0,0,0,100,100,0,0,1,4.5,0,2,80,80,590,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = [header]
    for cue in cues:
        clean = cue["text"].strip(".,")
        lines.append(
            f"Dialogue: 0,{fmt_ass_time(cue['startSec'])},{fmt_ass_time(cue['endSec'])},SubMain,,0,0,0,,{clean}"
        )
    ASS_PATH.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> None:
    cues = split_into_reference_cues()
    write_ass(cues)
    timeline = {
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalFrames": TOTAL_FRAMES,
        "durationSec": TOTAL_DURATION_SEC,
        "subtitles": cues,
        "sfx": SFX_EVENTS,
    }
    TIMELINE_PATH.write_text(json.dumps(timeline, indent=2), encoding="utf-8")
    print(f"Wrote timeline.json ({len(cues)} reference-style cues, {TOTAL_FRAMES} frames)")


if __name__ == "__main__":
    main()
