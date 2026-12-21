import { VOCAB_BANK } from "@/data/vocab-bank";
import { getAllVocabLookup } from "@/data/curriculum";
import { romanizeHangul } from "@/lib/romanize";
import { toPhoneticHangul } from "@/lib/korean-phonetics";

export const dynamic = "force-static";

export function GET() {
  const lookup = getAllVocabLookup();
  return Response.json(VOCAB_BANK.map(v => {
    const phonetic = toPhoneticHangul(v.korean);
    return {
      ...v,
      pronunciation: phonetic,
      id: lookup.get(v.korean)?.id,
      search: [...new Set([
        romanizeHangul(phonetic, { raw: true }),
        romanizeHangul(v.korean, { raw: true }),
      ])].join("\n").toLowerCase(),
      romaja: romanizeHangul(phonetic, { hyphenate: true, raw: true }),
    };
  }));
}
