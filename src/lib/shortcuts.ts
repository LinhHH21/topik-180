"use client";

import { useSyncExternalStore } from "react";

// Single-key shortcuts (Space, 1–4, ←/→) can be turned off (WCAG 2.1.4). Stored per device.
const KEY = "topik180_shortcuts_v1";
const listeners = new Set<() => void>();

export function shortcutsEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setShortcutsEnabled(enabled: boolean) {
  try {
    if (enabled) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, "off");
  } catch {
    // Storage may be disabled; the choice then lasts until reload.
  }
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) fn();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

export function useShortcutsEnabled(): boolean {
  return useSyncExternalStore(subscribe, shortcutsEnabled, () => true);
}

/** True when a key press belongs to the focused control (typing, or activating a button/link). */
export function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'button, a[href], select, input, textarea, summary, [role="button"], [role="radio"], [role="checkbox"], [role="tab"], [contenteditable=""], [contenteditable="true"]'
    )
  );
}

/** True when the focused element accepts text, where any character key must reach it. */
export function isTextEntryTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));
}
