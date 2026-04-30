"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { DayCheckIn, Drink, Profile, SessionLog } from "@/lib/types";
import { storage } from "@/lib/storage";

type Ctx = {
  hydrated: boolean;
  profile: Profile | null;
  checkIn: DayCheckIn | null;
  drinks: Drink[];
  sessionStartedAt: number | null;
  history: SessionLog[];
  setProfile: (p: Profile) => void;
  setCheckIn: (c: DayCheckIn) => void;
  addDrink: (d: Drink) => void;
  removeDrink: (id: string) => void;
  startSessionIfNeeded: () => void;
  stopSession: (note?: string) => void;
  updateLastSession: (patch: Partial<SessionLog>) => void;
  resetAll: () => void;
};

const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [profile, setProfileState] = useState<Profile | null>(null);
  const [checkIn, setCheckInState] = useState<DayCheckIn | null>(null);
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [sessionStartedAt, setSessionStartedAt] = useState<number | null>(null);
  const [history, setHistory] = useState<SessionLog[]>([]);

  useEffect(() => {
    setProfileState(storage.getProfile());
    setCheckInState(storage.getCheckIn());
    setDrinks(storage.getDrinks());
    setSessionStartedAt(storage.getSessionStartedAt());
    setHistory(storage.getHistory());
    setHydrated(true);
  }, []);

  const setProfile = useCallback((p: Profile) => {
    setProfileState(p);
    storage.setProfile(p);
  }, []);

  const setCheckIn = useCallback((c: DayCheckIn) => {
    setCheckInState(c);
    storage.setCheckIn(c);
  }, []);

  const startSessionIfNeeded = useCallback(() => {
    if (sessionStartedAt) return;
    const t = Date.now();
    setSessionStartedAt(t);
    storage.setSessionStartedAt(t);
  }, [sessionStartedAt]);

  const addDrink = useCallback(
    (d: Drink) => {
      setDrinks((prev) => {
        const next = [...prev, d];
        storage.setDrinks(next);
        return next;
      });
      if (!sessionStartedAt) {
        const t = Math.min(d.startedAt, Date.now());
        setSessionStartedAt(t);
        storage.setSessionStartedAt(t);
      }
    },
    [sessionStartedAt],
  );

  const removeDrink = useCallback((id: string) => {
    setDrinks((prev) => {
      const next = prev.filter((d) => d.id !== id);
      storage.setDrinks(next);
      return next;
    });
  }, []);

  const stopSession = useCallback(
    (note?: string) => {
      if (!profile || !checkIn) return;
      if (drinks.length === 0 && !sessionStartedAt) return;
      const log: SessionLog = {
        id: `s-${Date.now()}`,
        startedAt: sessionStartedAt ?? (drinks[0]?.startedAt ?? Date.now()),
        endedAt: Date.now(),
        drinks,
        checkIn,
        profile,
        endNote: note,
      };
      storage.pushHistory(log);
      setHistory(storage.getHistory());
      storage.clearDrinks();
      storage.clearSessionStartedAt();
      setDrinks([]);
      setSessionStartedAt(null);
    },
    [profile, checkIn, drinks, sessionStartedAt],
  );

  const updateLastSession = useCallback((patch: Partial<SessionLog>) => {
    setHistory((prev) => {
      if (!prev.length) return prev;
      const [first, ...rest] = prev;
      const updated = { ...first, ...patch };
      storage.updateHistory(first.id, patch);
      return [updated, ...rest];
    });
  }, []);

  const resetAll = useCallback(() => {
    storage.clearAll();
    setProfileState(null);
    setCheckInState(null);
    setDrinks([]);
    setSessionStartedAt(null);
    setHistory([]);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      hydrated,
      profile,
      checkIn,
      drinks,
      sessionStartedAt,
      history,
      setProfile,
      setCheckIn,
      addDrink,
      removeDrink,
      startSessionIfNeeded,
      stopSession,
      updateLastSession,
      resetAll,
    }),
    [
      hydrated,
      profile,
      checkIn,
      drinks,
      sessionStartedAt,
      history,
      setProfile,
      setCheckIn,
      addDrink,
      removeDrink,
      startSessionIfNeeded,
      stopSession,
      updateLastSession,
      resetAll,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): Ctx {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp debe usarse dentro de AppProvider");
  return ctx;
}
