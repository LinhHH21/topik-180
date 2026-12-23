"use client";

import { useSyncExternalStore } from "react";
import { getAudioSpeed, setAudioSpeed, subscribeAudioSpeed, type AudioSpeed } from "@/lib/audio";

export function useAudioSpeed(): AudioSpeed {
  return useSyncExternalStore(subscribeAudioSpeed, getAudioSpeed, () => 1);
}

/** 0,8× / 1× toggle for listen buttons; the choice is remembered on this device. */
export function AudioSpeedToggle({ className = "" }: { className?: string }) {
  const speed = useAudioSpeed();
  return (
    <div
      role="group"
      aria-label="Tốc độ đọc"
      className={"inline-flex items-center gap-0.5 rounded-full border border-slate-700 bg-slate-900 p-0.5 text-xs " + className}
    >
      {([0.8, 1] as const).map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={speed === value}
          onClick={(e) => {
            e.stopPropagation();
            setAudioSpeed(value);
          }}
          className={
            "rounded-full px-2.5 py-1 font-semibold transition " +
            (speed === value ? "bg-indigo-600 text-white" : "text-slate-300 hover:text-white")
          }
        >
          {value === 1 ? "1×" : "0,8×"}
        </button>
      ))}
    </div>
  );
}
