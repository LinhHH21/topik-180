"""
Idempotently seed daily lessons, vocabulary, grammar, questions, and MP3 audio into Supabase.
Usage:
  python scripts/seed_supabase.py --input data/curriculum_180.json --audio-dir public/audio
"""
import argparse
import json
import os
from pathlib import Path
from dotenv import load_dotenv
from supabase import create_client

load_dotenv(".env.local")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--audio-dir", type=Path, default=None)
    args = parser.parse_args()

    url = os.environ["NEXT_PUBLIC_SUPABASE_URL"]
    key = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    sb = create_client(url, key)

    days = json.loads(args.input.read_text(encoding="utf-8"))
    for day in days:
        sb.table("daily_lessons").upsert({
            "day_number": day["dayNumber"],
            "phase": day["phase"],
            "month_number": day["monthNumber"],
            "topic_vi": day["topicVi"],
            "topic_ko": day["topicKo"],
            "summary_vi": day.get("summaryVi", ""),
            "is_review_day": day.get("isReviewDay", False),
            "reading_passage_ko": day["reading"]["passageKo"],
            "reading_translation_vi": day["reading"]["translationVi"],
            "listening_script_json": day["listening"]["dialogue"],
            "writing_prompt_json": day["writing"],
        }).execute()

        if day.get("vocab"):
            sb.table("vocab").upsert([
                {
                    "id": v["id"],
                    "day_number": day["dayNumber"],
                    "korean": v["korean"],
                    "pronunciation": v.get("pronunciation"),
                    "vietnamese": v["vietnamese"],
                    "pos": v.get("pos", "noun"),
                    "level": v["level"],
                    "example_ko": v.get("exampleKo"),
                    "example_vi": v.get("exampleVi"),
                    "audio_url": v.get("audioUrl"),
                }
                for v in day["vocab"]
            ]).execute()

        if day.get("grammar"):
            sb.table("grammar").upsert([
                {
                    "id": g["id"],
                    "day_number": day["dayNumber"],
                    "pattern": g["pattern"],
                    "meaning_vi": g["meaningVi"],
                    "conjugation_rules_json": g.get("conjugationRules", []),
                    "usage_notes_vi": g.get("usageNotesVi", ""),
                    "examples_json": g.get("examples", []),
                    "level": g["level"],
                }
                for g in day["grammar"]
            ]).execute()

        if day.get("dailyQuiz"):
            sb.table("questions").upsert([
                {
                    "id": q["id"],
                    "day_number": day["dayNumber"],
                    "skill": q["skill"],
                    "question_type": q["questionType"],
                    "prompt": q["prompt"],
                    "options_json": q.get("options", []),
                    "answer": q["answer"],
                    "explanation_vi": q.get("explanationVi", ""),
                    "audio_url": q.get("audioUrl"),
                }
                for q in day["dailyQuiz"]
            ]).execute()

    print(f"Seeded {len(days)} days into Supabase successfully!")


if __name__ == "__main__":
    main()
