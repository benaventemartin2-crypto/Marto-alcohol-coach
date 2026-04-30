"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/state/AppProvider";
import {
  adjustedRiskScore,
  estimateBacGPerL,
  gramsOfAlcohol,
  hoursToZero,
  toStandardDrinks,
} from "@/lib/bac";
import { classifyZone, recommendationFor } from "@/lib/zones";
import { fmtHours, fmtTime } from "@/lib/format";
import { AddDrink } from "@/components/AddDrink";
import { ZoneCard } from "@/components/ZoneCard";
import { DrinkList } from "@/components/DrinkList";
import { WaterTimer } from "@/components/WaterTimer";
import { EmergencyActions } from "@/components/EmergencyActions";

export default function DashboardPage() {
  const router = useRouter();
  const {
    profile,
    checkIn,
    drinks,
    addDrink,
    removeDrink,
    sessionStartedAt,
    startSessionIfNeeded,
    stopSession,
  } = useApp();
  const [now, setNow] = useState<number>(() => Date.now());
  const [confirmStop, setConfirmStop] = useState(false);

  useEffect(() => {
    if (!profile) {
      router.replace("/onboarding");
      return;
    }
    if (!checkIn) {
      router.replace("/checkin");
    }
  }, [profile, checkIn, router]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  const calc = useMemo(() => {
    if (!profile || !checkIn) return null;
    const bac = estimateBacGPerL(drinks, profile, now);
    const score = adjustedRiskScore(bac, checkIn, drinks);
    const zone = classifyZone(score);
    const rec = recommendationFor(zone, drinks.length > 0);
    const totalGrams = drinks.reduce((s, d) => s + gramsOfAlcohol(d.volumeMl, d.abv), 0);
    const std = toStandardDrinks(totalGrams);
    const hZero = hoursToZero(bac);
    const firstAt = drinks.length ? Math.min(...drinks.map((d) => d.startedAt)) : null;
    const lastAt = drinks.length ? Math.max(...drinks.map((d) => d.startedAt)) : null;
    const sessionHours =
      firstAt != null ? Math.max(0.25, (now - firstAt) / 3_600_000) : 0;
    const drinksPerHour = sessionHours > 0 ? drinks.length / sessionHours : 0;
    return { bac, score, zone, rec, totalGrams, std, hZero, firstAt, lastAt, drinksPerHour };
  }, [drinks, profile, checkIn, now]);

  if (!profile || !checkIn || !calc) {
    return <p className="text-neutral-500 mt-6">Cargando…</p>;
  }

  function onAdd(d: Parameters<typeof addDrink>[0]) {
    startSessionIfNeeded();
    addDrink(d);
  }

  function pararPorHoy() {
    if (!confirmStop) {
      setConfirmStop(true);
      return;
    }
    stopSession();
    setConfirmStop(false);
    router.push("/history");
  }

  return (
    <div className="space-y-4 mt-2">
      <ZoneCard rec={calc.rec} />

      <section className="card grid grid-cols-2 gap-3">
        <Stat label="BAC estimado" value={`${calc.bac.toFixed(2)} g/L`} hint="Aproximado" />
        <Stat label="Tiempo a 0" value={fmtHours(calc.hZero)} />
        <Stat label="Tragos estándar" value={calc.std.toFixed(2)} />
        <Stat
          label="Ritmo"
          value={
            calc.drinksPerHour > 0 ? `${calc.drinksPerHour.toFixed(1)} /h` : "—"
          }
        />
        {calc.firstAt && (
          <Stat label="Primer trago" value={fmtTime(calc.firstAt)} />
        )}
        {calc.lastAt && <Stat label="Último trago" value={fmtTime(calc.lastAt)} />}
      </section>

      <p className="text-[11px] text-neutral-500 -mt-2">
        El BAC mostrado es una estimación. El cuerpo metaboliza distinto cada día. Tomar agua o
        comer ayuda al malestar pero NO baja el alcohol en sangre.
      </p>

      <WaterTimer active={drinks.length > 0} />

      <AddDrink onAdd={onAdd} />

      <DrinkList drinks={drinks} onRemove={removeDrink} />

      {drinks.length > 0 && (
        <button
          onClick={pararPorHoy}
          className={`w-full ${confirmStop ? "btn-danger" : "btn-ghost"}`}
        >
          {confirmStop ? "Confirmar: parar por hoy" : "Parar por hoy"}
        </button>
      )}

      <EmergencyActions />

      {sessionStartedAt && (
        <p className="text-[11px] text-neutral-500 text-center">
          Sesión iniciada {fmtTime(sessionStartedAt)}
        </p>
      )}
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div>
      <p className="text-xs text-neutral-400 uppercase tracking-wider">{label}</p>
      <p className="text-xl font-black">{value}</p>
      {hint && <p className="text-[10px] text-neutral-500">{hint}</p>}
    </div>
  );
}
