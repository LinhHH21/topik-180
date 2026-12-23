import { analyzeKoreanWordPhonetics } from "@/lib/korean-phonetics";
import { answersMatch, normalizeAnswer } from "@/lib/srs/answer";
import type { QuestionItem } from "@/types/curriculum";

export interface DictationWord {
  word: string;
  ok: boolean;
  /** How the word sounds, when it differs from the spelling. */
  phonetic?: string;
  rules: string[];
  /** The learner wrote what they heard instead of the spelling. */
  wroteSound: boolean;
}

/** Checks each word of the sentence in order; spacing and punctuation are ignored. */
export function checkDictation(target: string, given: string): DictationWord[] {
  let rest = normalizeAnswer(given);
  return target
    .split(/\s+/)
    .map((token) => ({ token, word: normalizeAnswer(token) }))
    .filter(({ word }) => word)
    .map(({ token, word }) => {
      const at = rest.indexOf(word);
      const ok = at >= 0;
      if (ok) rest = rest.slice(at + word.length);
      const { phonetic, rules } = analyzeKoreanWordPhonetics(word);
      const changed = phonetic !== word;
      return {
        word: token.replace(/[.,?!'"()]/g, ""),
        ok,
        ...(changed ? { phonetic } : {}),
        rules: changed ? rules : [],
        wroteSound: !ok && changed && normalizeAnswer(given).includes(phonetic),
      };
    });
}

/** Mistake-notebook entry for a sentence the learner misheard; null when it was correct. */
export function dictationMistake(target: { ko: string; vi: string }, given: string): QuestionItem | null {
  if (answersMatch(given, target.ko)) return null;
  const notes = checkDictation(target.ko, given)
    .filter((word) => !word.ok && word.phonetic)
    .map((word) => `${word.word} đọc là [${word.phonetic}] · ${word.rules.join(", ")}`);
  return {
    id: "dict:" + target.ko.normalize("NFC").slice(0, 190),
    skill: "listening",
    questionType: "dictation",
    prompt: "Nghe rồi chép lại câu tiếng Hàn.",
    answer: target.ko,
    audioText: target.ko,
    explanationVi: [target.vi, ...notes].join("\n"),
  };
}
