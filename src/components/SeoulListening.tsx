"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, Headphones, RotateCcw } from "lucide-react";
import { OfflineLesson } from "./OfflineLesson";
import { SeoulUnit } from "./SeoulUnit";
import { SEOUL_GROUPS, SEOUL_TRACKS } from "@/data/seoul-1a";
import { subscribeAudioState } from "@/lib/audio";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface Props {
  dayNumber: number;
  initialTrack: number;
  textbookAudio?: boolean;
  onPlay: () => void;
}

const control = "rounded-xl border border-slate-700 bg-slate-950 text-sm text-slate-100 p-2.5 hover:border-indigo-400 disabled:opacity-40";

export function SeoulListening({ dayNumber, initialTrack, textbookAudio = false, onPlay }: Props) {
  const { state, rememberPosition, markSeoulCorrect } = useStore();
  const correct = new Set(state.seoulCorrect);
  const position = state.positions?.[dayNumber];
  const selected = Boolean(position?.textbookAudio) === textbookAudio ? position?.seoulTrack ?? initialTrack : initialTrack;
  const item = SEOUL_TRACKS.find((t) => t.track === selected) ?? SEOUL_TRACKS[0];
  const group = SEOUL_GROUPS[item.unit];
  const [speed, setSpeed] = useState(1);

  function selectTrack(track: number) {
    rememberPosition(dayNumber, { tab: "listening", seoulTrack: track, textbookAudio });
  }

  return (
    <section aria-label="Luyện nghe Seoul 1A" className="rounded-2xl border border-indigo-500/40 bg-slate-900/80 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-bold text-white">
          <Headphones className="size-5 text-indigo-400" /> Luyện nghe Seoul 1A
        </h2>
        <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
          <CheckCircle2 className="size-4" /> Đã làm đúng {correct.size}/{SEOUL_TRACKS.length}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <select aria-label="Chọn bài Seoul 1A" value={item.unit}
          onChange={(e) => selectTrack(SEOUL_GROUPS[Number(e.target.value)].tracks[0].track)}
          className={cn(control, "min-w-0 grow basis-64 max-[359px]:text-xs")}>
          {SEOUL_GROUPS.map(({ title }, unit) => (
            <option key={title} value={unit}>{unit ? `Bài ${unit} · ${title}` : title}</option>
          ))}
        </select>
        <div className="flex min-w-0 grow basis-80 gap-2">
          <button type="button" className={control} aria-label="Track trước"
            disabled={item === SEOUL_TRACKS[0]} onClick={() => selectTrack(item.track - 1)}>
            <ChevronLeft className="size-5" />
          </button>
          <select aria-label="Chọn track Seoul 1A" value={item.track}
            onChange={(e) => selectTrack(Number(e.target.value))}
            className={cn(control, "min-w-0 flex-1 font-medium max-[359px]:px-1 max-[359px]:text-xs")}>
            {SEOUL_GROUPS.map(({ lesson, tracks }) => (
              <optgroup key={lesson} label={lesson}>
                {tracks.map(({ track, number, section }) => (
                  <option key={track} value={track}>
                    {number} · {section}{correct.has(track) ? " ✓" : ""}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <button type="button" className={control} aria-label="Track tiếp theo"
            disabled={item === SEOUL_TRACKS.at(-1)} onClick={() => selectTrack(item.track + 1)}>
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1 text-xs text-slate-400">
          <p className="font-medium text-indigo-200">
            Student’s Book · Trang {item.studentPage} (PDF {item.studentPage + 1})
          </p>
          <p>Ôn thêm trong Workbook · Trang {item.workbookPracticePage}</p>
        </div>
        <div className="flex items-center gap-2">
          {item.unit > 0 && (
            <div className="flex gap-2" role="group" aria-label="Bài tập nghe trong sách">
              {group.tracks.slice(6, 8).map(({ track, section }) => (
                <button type="button" key={track} aria-pressed={track === item.track}
                  onClick={() => selectTrack(track)}
                  className="rounded-lg border border-indigo-400/40 px-3 py-2.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/20 aria-pressed:bg-indigo-600 aria-pressed:text-white">
                  {section}
                </button>
              ))}
            </div>
          )}
          <select aria-label="Tốc độ nghe Seoul 1A" value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))} className={control}>
            {[...new Set([0.75, 0.85, 1, 1.15, 1.25, speed])].sort((a, b) => a - b).map((rate) =>
              <option key={rate} value={rate}>{rate}×</option>
            )}
          </select>
        </div>
      </div>

      <OfflineLesson key={item.src} day={dayNumber} src={item.src}/>
      <SeoulUnit key={item.unit} unit={item.unit} />
      <TrackExercise key={item.track} item={item} speed={speed} setSpeed={setSpeed}
        onPlay={onPlay} onCorrect={() => markSeoulCorrect(item.track)} />
    </section>
  );
}

function TrackExercise({ item, speed, setSpeed, onPlay, onCorrect }: {
  item: (typeof SEOUL_TRACKS)[number];
  speed: number;
  setSpeed: (value: number) => void;
  onPlay: () => void;
  onCorrect: () => void;
}) {
  const player = useRef<HTMLAudioElement>(null);
  const [failed, setFailed] = useState(false);
  const [choice, setChoice] = useState<string>();
  const isCorrect = choice === item.answer;

  useEffect(() => {
    const audio = player.current!;
    const unsubscribe = subscribeAudioState((state) => {
      if (state !== "idle") audio.pause();
    });
    return () => {
      unsubscribe();
      audio.pause();
    };
  }, []);

  useEffect(() => {
    const audio = player.current!;
    audio.defaultPlaybackRate = speed;
    audio.playbackRate = speed;
  }, [speed]);

  return (
    <>
      <audio ref={player} controls preload="metadata" src={item.src}
        aria-label={`Bản thu Seoul 1A track ${item.number}`}
        className="w-full h-11" onPlay={onPlay}
        onRateChange={(e) => setSpeed(e.currentTarget.playbackRate)}
        onError={() => setFailed(true)} onLoadedMetadata={() => setFailed(false)} />
      {failed && (
        <p role="alert" className="text-sm text-rose-300">
          Không tải được track {item.number}.{" "}
          <button type="button" className="underline" onClick={() => player.current?.load()}>Thử lại</button>
        </p>
      )}

      <fieldset className="min-w-0 space-y-3">
        <legend className="font-semibold text-sm text-slate-100">{item.prompt}</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {item.options.map((opt, index) => (
            <button key={opt} type="button" disabled={!!choice} aria-pressed={choice === opt}
              onClick={() => {
                setChoice(opt);
                if (opt === item.answer) onCorrect();
              }}
              className={cn("flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm",
                choice && opt === item.answer ? "border-emerald-500 bg-emerald-500/15 text-emerald-200"
                : choice === opt ? "border-rose-500 bg-rose-500/15 text-rose-200"
                : "border-slate-700 bg-slate-950/60 text-slate-200 enabled:hover:border-indigo-400")}>
              <span className="text-xs font-bold opacity-70">{"ABC"[index]}</span> {opt}
            </button>
          ))}
        </div>
      </fieldset>

      {choice && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-950/70 p-3 text-sm">
          <div role="status">
            <strong className={isCorrect ? "text-emerald-300" : "text-rose-300"}>
              {isCorrect ? "Chính xác!" : `Chưa đúng. Đáp án là ${item.answer}.`}
            </strong>
            <p className="mt-1 text-slate-300">{item.cue}</p>
          </div>
          <button type="button" className="flex gap-1.5 items-center text-xs font-semibold text-indigo-300 py-2"
            onClick={() => {
              setChoice(undefined);
              player.current!.currentTime = 0;
            }}>
            <RotateCcw className="size-4" /> Làm lại
          </button>
        </div>
      )}
    </>
  );
}
