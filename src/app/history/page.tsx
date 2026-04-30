"use client";

import { useState } from "react";
import { useApp } from "@/state/AppProvider";
import { fmtDate, fmtHours, fmtTime } from "@/lib/format";
import { gramsOfAlcohol, toStandardDrinks } from "@/lib/bac";

export default function HistoryPage() {
  const { history, updateLastSession, hydrated } = useApp();

  if (!hydrated) {
    return <p className="text-neutral-500 mt-6">Cargando…</p>;
  }

  if (!history.length) {
    return (
      <div className="card mt-2">
        <h2 className="font-bold mb-1">Sin historial todavía.</h2>
        <p className="text-neutral-400 text-sm">
          Cuando termines un carrete y aprietes "Parar por hoy", aparecerá aquí.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 mt-2">
      {history.map((s, idx) => {
        const grams = s.drinks.reduce(
          (sum, d) => sum + gramsOfAlcohol(d.volumeMl, d.abv),
          0,
        );
        const std = toStandardDrinks(grams);
        const dur =
          s.endedAt && s.startedAt ? (s.endedAt - s.startedAt) / 3_600_000 : 0;
        return (
          <article key={s.id} className="card space-y-2">
            <header className="flex items-center justify-between">
              <p className="font-bold">{fmtDate(s.startedAt)}</p>
              <span className="text-xs text-neutral-400">
                {fmtTime(s.startedAt)}
                {s.endedAt ? ` – ${fmtTime(s.endedAt)}` : ""}
              </span>
            </header>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <div>
                <p className="text-neutral-500 text-[11px] uppercase">Tragos</p>
                <p className="font-bold">{s.drinks.length}</p>
              </div>
              <div>
                <p className="text-neutral-500 text-[11px] uppercase">Estándar</p>
                <p className="font-bold">{std.toFixed(1)}</p>
              </div>
              <div>
                <p className="text-neutral-500 text-[11px] uppercase">Duración</p>
                <p className="font-bold">{fmtHours(dur)}</p>
              </div>
            </div>
            {idx === 0 ? (
              <NextDayForm
                onSave={(patch) => updateLastSession(patch)}
                nextDayEnergy={s.nextDayEnergy}
                learning={s.learning}
                endNote={s.endNote}
              />
            ) : (
              <ReadOnlyMeta s={s} />
            )}
          </article>
        );
      })}
    </div>
  );
}

function ReadOnlyMeta({
  s,
}: {
  s: {
    endNote?: string;
    nextDayEnergy?: number;
    learning?: string;
  };
}) {
  return (
    <div className="space-y-1 text-sm">
      {s.endNote && (
        <p>
          <span className="text-neutral-500">Cómo terminé: </span>
          {s.endNote}
        </p>
      )}
      {typeof s.nextDayEnergy === "number" && (
        <p>
          <span className="text-neutral-500">Energía al día siguiente: </span>
          {s.nextDayEnergy}/10
        </p>
      )}
      {s.learning && (
        <p>
          <span className="text-neutral-500">Aprendizaje: </span>
          {s.learning}
        </p>
      )}
    </div>
  );
}

function NextDayForm({
  onSave,
  endNote,
  nextDayEnergy,
  learning,
}: {
  onSave: (patch: { endNote?: string; nextDayEnergy?: number; learning?: string }) => void;
  endNote?: string;
  nextDayEnergy?: number;
  learning?: string;
}) {
  const [note, setNote] = useState(endNote ?? "");
  const [energy, setEnergy] = useState<number>(nextDayEnergy ?? 6);
  const [lesson, setLesson] = useState(learning ?? "");
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-2 pt-1 border-t border-ink-muted">
      <p className="text-sm text-neutral-400">¿Cómo terminó esta salida?</p>
      <input
        className="input"
        placeholder="Ej: tranquilo, dormí bien"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <label className="label flex items-center justify-between">
        <span>Energía al día siguiente</span>
        <span className="font-bold text-white">{energy}</span>
      </label>
      <input
        type="range"
        min={1}
        max={10}
        value={energy}
        onChange={(e) => setEnergy(Number(e.target.value))}
        className="w-full"
      />
      <textarea
        className="input"
        placeholder="Notas: ej. con 4 piscolas dormí pésimo"
        value={lesson}
        onChange={(e) => setLesson(e.target.value)}
        rows={2}
      />
      <button
        className="btn-primary w-full"
        onClick={() => {
          onSave({ endNote: note, nextDayEnergy: energy, learning: lesson });
          setSaved(true);
        }}
      >
        {saved ? "Guardado" : "Guardar reflexión"}
      </button>
    </div>
  );
}
