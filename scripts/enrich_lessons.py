"""
Fetch & enrich Korean TOPIK vocabulary from NIKL/KRDict CSV/Open API into day-indexed JSON.
Usage:
  python scripts/enrich_lessons.py --csv data/raw/nikl_topik_vocab.csv --out data/enriched_days.json
"""
import argparse
import json
import os
from pathlib import Path
import pandas as pd
import requests
from dotenv import load_dotenv

load_dotenv()
KRDICT_URL = "https://krdict.korean.go.kr/api/search"


def lookup_krdict_vi(word: str, api_key: str) -> str | None:
    if not api_key:
        return None
    params = {
        "key": api_key,
        "q": word,
        "translated": "y",
        "trans_lang": "7",  # 7 = Vietnamese in KRDict Open API
        "num": "1",
    }
    try:
        resp = requests.get(KRDICT_URL, params=params, timeout=8)
        if resp.status_code == 200 and "<trans_word>" in resp.text:
            start = resp.text.find("<trans_word>") + len("<trans_word>")
            end = resp.text.find("</trans_word>", start)
            return resp.text[start:end].replace("<![CDATA[", "").replace("]]>", "").strip()
    except Exception:
        return None
    return None


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--csv", required=True, type=Path)
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument("--per-day", type=int, default=15)
    args = parser.parse_args()

    api_key = os.getenv("KRDICT_API_KEY", "")
    df = pd.read_csv(args.csv)
    records = []
    for idx, row in df.iterrows():
        day_number = min(180, (idx // args.per_day) + 1)
        korean = str(row.get("korean", "")).strip()
        vi = str(row.get("vietnamese", "")).strip()
        if not vi and api_key:
            vi = lookup_krdict_vi(korean, api_key) or ""
        records.append({
            "id": f"v-{day_number:03d}-{(idx % args.per_day) + 1:02d}",
            "dayNumber": day_number,
            "korean": korean,
            "pronunciation": str(row.get("pronunciation", korean)).strip(),
            "vietnamese": vi,
            "pos": str(row.get("pos", "noun")).strip(),
            "level": str(row.get("level", "TOPIK_1")).strip(),
            "exampleKo": str(row.get("example_ko", "")).strip(),
            "exampleVi": str(row.get("example_vi", "")).strip(),
        })
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Exported {len(records)} vocabulary entries to {args.out}")


if __name__ == "__main__":
    main()
