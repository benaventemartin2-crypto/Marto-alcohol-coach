"use client";

import type { DayCheckIn, Drink, Profile, SessionLog } from "./types";

const KEYS = {
  profile: "mac:profile",
  checkIn: "mac:checkIn",
  drinks: "mac:drinks",
  sessionStartedAt: "mac:sessionStartedAt",
  history: "mac:history",
} as const;

function isBrowser() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function read<T>(key: string): T | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function write<T>(key: string, value: T) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignorar
  }
}

function remove(key: string) {
  if (!isBrowser()) return;
  window.localStorage.removeItem(key);
}

export const storage = {
  getProfile: () => read<Profile>(KEYS.profile),
  setProfile: (p: Profile) => write(KEYS.profile, p),
  clearProfile: () => remove(KEYS.profile),

  getCheckIn: () => read<DayCheckIn>(KEYS.checkIn),
  setCheckIn: (c: DayCheckIn) => write(KEYS.checkIn, c),
  clearCheckIn: () => remove(KEYS.checkIn),

  getDrinks: (): Drink[] => read<Drink[]>(KEYS.drinks) ?? [],
  setDrinks: (d: Drink[]) => write(KEYS.drinks, d),
  clearDrinks: () => remove(KEYS.drinks),

  getSessionStartedAt: () => read<number>(KEYS.sessionStartedAt),
  setSessionStartedAt: (t: number) => write(KEYS.sessionStartedAt, t),
  clearSessionStartedAt: () => remove(KEYS.sessionStartedAt),

  getHistory: (): SessionLog[] => read<SessionLog[]>(KEYS.history) ?? [],
  pushHistory: (s: SessionLog) => {
    const list = read<SessionLog[]>(KEYS.history) ?? [];
    list.unshift(s);
    write(KEYS.history, list.slice(0, 50));
  },
  updateHistory: (id: string, patch: Partial<SessionLog>) => {
    const list = read<SessionLog[]>(KEYS.history) ?? [];
    const next = list.map((s) => (s.id === id ? { ...s, ...patch } : s));
    write(KEYS.history, next);
  },
  clearAll: () => {
    Object.values(KEYS).forEach(remove);
  },
};
