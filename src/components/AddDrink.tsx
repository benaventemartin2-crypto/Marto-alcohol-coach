"use client";

import { useState } from "react";
import { DRINK_PRESETS, type DrinkPreset } from "@/lib/drinks";
import type { Drink } from "@/lib/types";

function uid() {
  return `d-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

export function AddDrink({ onAdd }: { onAdd: (d: Drink) => void }) {
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState<DrinkPreset | null>(null);
  const [volumeMl, setVolumeMl] = useState<number>(300);
  const [abvPct, setAbvPct] = useState<number>(10);
  const [customName, setCustomName] = useState("");
  const [time, setTime] = useState<string>(() => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  });
  const [drankWaterBetween, setDrankWaterBetween] = useState(false);
  const [ateSomething, setAteSomething] = useState(false);

  function pickPreset(p: DrinkPreset) {
    setPreset(p);
    setVolumeMl(p.volumeMl);
    setAbvPct(Math.round(p.abv * 100));
    setCustomName("");
  }

  function startCustom() {
    setPreset(null);
    setCustomName("");
    setVolumeMl(300);
    setAbvPct(10);
  }

  function submit() {
    const [hh, mm] = time.split(":").map(Number);
    const now = new Date();
    now.setHours(hh, mm, 0, 0);
    const startedAt = now.getTime();
    const drink: Drink = {
      id: uid(),
      type: preset?.type ?? "personalizado",
      customName: preset ? undefined : customName || "Personalizado",
      volumeMl,
      abv: Math.max(0, Math.min(1, abvPct / 100)),
      startedAt,
      drankWaterBetween,
      ateSomething,
    };
    onAdd(drink);
    setOpen(false);
    setPreset(null);
    setCustomName("");
    setDrankWaterBetween(false);
    setAteSomething(false);
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn-primary w-full text-lg">
        + Agregar trago
      </button>
    );
  }

  return (
    <section className="card space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-bold">Nuevo trago</h3>
        <button onClick={() => setOpen(false)} className="text-neutral-400 text-sm">
          cancelar
        </button>
      </div>

      <div>
        <p className="label">Tipo</p>
        <div className="grid grid-cols-2 gap-2">
          {DRINK_PRESETS.map((p) => {
            const selected = preset?.label === p.label;
            return (
              <button
                key={p.label}
                onClick={() => pickPreset(p)}
                type="button"
                className={`btn justify-start text-sm py-2 ${selected ? "btn-primary" : "btn-ghost"}`}
              >
                {p.label}
              </button>
            );
          })}
          <button
            onClick={startCustom}
            type="button"
            className={`btn justify-start text-sm py-2 col-span-2 ${
              !preset ? "btn-primary" : "btn-ghost"
            }`}
          >
            Personalizado
          </button>
        </div>
      </div>

      {!preset && (
        <div>
          <label className="label">Nombre</label>
          <input
            className="input"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Ej: licor de mi tía"
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">Volumen (ml)</label>
          <input
            type="number"
            inputMode="numeric"
            className="input"
            value={volumeMl}
            onChange={(e) => setVolumeMl(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="label">Alcohol (%)</label>
          <input
            type="number"
            inputMode="decimal"
            step="0.1"
            className="input"
            value={abvPct}
            onChange={(e) => setAbvPct(Number(e.target.value))}
          />
        </div>
      </div>

      <div>
        <label className="label">Hora</label>
        <input
          type="time"
          className="input"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={drankWaterBetween}
            onChange={(e) => setDrankWaterBetween(e.target.checked)}
          />
          Tomé agua antes
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={ateSomething}
            onChange={(e) => setAteSomething(e.target.checked)}
          />
          Comí algo
        </label>
      </div>

      <button onClick={submit} className="btn-primary w-full">
        Registrar trago
      </button>
    </section>
  );
}
