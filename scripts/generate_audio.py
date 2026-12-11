"""
Generate native-sounding Korean MP3 audio using Microsoft Edge TTS (free).
Supports:
  - Single vocabulary words (ko-KR-SunHiNeural)
  - Dual-voice dialogues (A = female SunHiNeural, B = male InJoonNeural)
Usage:
  pip install -r scripts/requirements.txt
  python scripts/generate_audio.py --input data/days_001_030.json --out public/audio
"""
import argparse
import asyncio
import json
from pathlib import Path
import edge_tts

FEMALE_VOICE = "ko-KR-SunHiNeural"
MALE_VOICE = "ko-KR-InJoonNeural"


async def synth_to_file(text: str, voice: str, out_path: Path, rate: str = "+0%"):
    out_path.parent.mkdir(parents=True, exist_ok=True)
    if out_path.exists():
        return
    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
    await communicate.save(str(out_path))


async def process_dataset(input_path: Path, out_dir: Path):
    data = json.loads(input_path.read_text(encoding="utf-8"))
    tasks = []
    for day in data:
        day_num = day["dayNumber"]
        for v in day.get("vocab", []):
            tasks.append(
                synth_to_file(
                    v["korean"],
                    FEMALE_VOICE,
                    out_dir / "vocab" / f"{v['id']}.mp3",
                )
            )
        for idx, line in enumerate(day.get("listening", {}).get("dialogue", [])):
            voice = FEMALE_VOICE if line.get("voice") == "female" else MALE_VOICE
            tasks.append(
                synth_to_file(
                    line["ko"],
                    voice,
                    out_dir / "dialogues" / f"day_{day_num:03d}_line_{idx+1}.mp3",
                )
            )
    print(f"Generating {len(tasks)} Korean MP3 audio files...")
    sem = asyncio.Semaphore(5)

    async def bounded(coro):
        async with sem:
            return await coro

    await asyncio.gather(*(bounded(t) for t in tasks))
    print("Done generating audio!")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--out", default=Path("public/audio"), type=Path)
    args = parser.parse_args()
    asyncio.run(process_dataset(args.input, args.out))
