"use client";

import { useEffect, useState } from "react";

const INTERVAL_MS = 30 * 60 * 1000;

export function WaterTimer({ active }: { active: boolean }) {
  const [lastWater, setLastWater] = useState<number>(() => Date.now());
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  if (!active) return null;

  const elapsed = now - lastWater;
  const remaining = Math.max(0, INTERVAL_MS - elapsed);
  const overdue = elapsed >= INTERVAL_MS;

  return (
    <div className={`card flex items-center justify-between ${overdue ? "border-zone-yellow" : ""}`}>
      <div>
        <p className="text-sm text-neutral-400">Próximo recordatorio agua</p>
        <p className="font-bold">
          {overdue ? "Toma agua ahora." : `${Math.ceil(remaining / 60000)} min`}
        </p>
      </div>
      <button
        type="button"
        className="btn-ghost"
        onClick={() => setLastWater(Date.now())}
      >
        Tomé agua
      </button>
    </div>
  );
}
