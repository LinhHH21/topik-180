"use client";
import type { TestAttemptRecord, WritingPrompt } from "@/types/curriculum";
import { useStore } from "@/lib/store";
import { localRubricGrade } from "@/lib/writing-check";

export function ExamWritingReview({
  attempt,
  prompts,
}: {
  attempt: TestAttemptRecord;
  prompts: WritingPrompt[];
}) {
  const { setWritingMark } = useStore();
  const rows = prompts.map((p) => {
    const userText = attempt.writingAnswers?.[p.id]?.trim() ?? "";
    const mark = userText ? attempt.writingMarks?.[p.id] : 0;
    const hints = userText ? localRubricGrade({ ...p, userText }).corrections : [];
    return { p, userText, mark, hints };
  });
  const complete = rows.every(
    ({ p, mark }) => mark !== undefined && Number.isInteger(mark) && mark >= 0 && mark <= p.maxScore,
  );
  const writing = rows.reduce((sum, r) => sum + (r.mark ?? 0), 0);
  // The three-skill paper has 100 equally weighted listening and reading questions.
  const objective = attempt.score * 2;
  return (
    <section
      aria-label="Điểm viết tham khảo"
      className="my-4 space-y-3 rounded-xl border border-sky-500/30 bg-slate-950/70 p-4"
    >
      <h3 className="font-semibold text-sky-200">Điểm viết do bạn nhập</h3>
      <p className="text-xs text-slate-300">
        Đối chiếu bài mẫu hoặc nhập điểm giáo viên đã chấm. Câu bỏ trống tính 0. Điểm này chỉ dùng cho
        lần thi thử này.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {rows.map(({ p, userText, mark, hints }) => (
          <div key={p.id}>
            <label className="flex items-center justify-between gap-2 text-sm">
              Câu {p.questionNumber}
              <span>
                <select
                  className="rounded-lg bg-slate-800 p-2"
                  aria-label={"Điểm viết câu " + p.questionNumber}
                  disabled={!userText}
                  value={mark ?? ""}
                  onChange={(e) =>
                    setWritingMark(
                      attempt.id,
                      p.id,
                      e.target.value === "" ? undefined : Number(e.target.value),
                    )
                  }
                >
                  <option value="">Chưa chấm</option>
                  {Array.from({ length: p.maxScore + 1 }, (_, i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>{" "}
                / {p.maxScore}
              </span>
            </label>
            {hints.map((h) => (
              <p className="text-xs text-amber-200 mt-1" key={h.original}>
                {h.original} · {h.corrected}
              </p>
            ))}
          </div>
        ))}
      </div>
      <p aria-live="polite" className="text-sm font-semibold text-emerald-300">
        {complete
          ? "Tổng tham khảo " +
            (objective + writing) +
            "/300 · Nghe và Đọc " +
            objective +
            "/200 · Viết " +
            writing +
            "/100"
          : "Còn " +
            rows.filter((r) => r.mark === undefined).length +
            " câu viết chưa chấm, chưa tính tổng /300"}
      </p>
    </section>
  );
}
