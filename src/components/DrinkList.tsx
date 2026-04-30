"use client";

import { gramsOfAlcohol, toStandardDrinks } from "@/lib/bac";
import type { Drink } from "@/lib/types";
import { fmtTime } from "@/lib/format";

export function DrinkList({
  drinks,
  onRemove,
}: {
  drinks: Drink[];
  onRemove: (id: string) => void;
}) {
  if (!drinks.length) {
    return (
      <p className="text-neutral-500 text-sm text-center py-4">
        Aún no registras tragos.
      </p>
    );
  }
  const sorted = [...drinks].sort((a, b) => b.startedAt - a.startedAt);
  return (
    <ul className="space-y-2">
      {sorted.map((d) => {
        const grams = gramsOfAlcohol(d.volumeMl, d.abv);
        const std = toStandardDrinks(grams);
        const name = d.customName ?? labelFromType(d.type);
        return (
          <li key={d.id} className="card flex items-center justify-between">
            <div>
              <p className="font-bold">{name}</p>
              <p className="text-xs text-neutral-400">
                {d.volumeMl} ml · {(d.abv * 100).toFixed(1)}% · {fmtTime(d.startedAt)}
              </p>
              <p className="text-xs text-neutral-500">
                ≈ {grams.toFixed(1)} g alcohol · {std.toFixed(2)} tragos estándar
              </p>
            </div>
            <button
              onClick={() => onRemove(d.id)}
              className="text-neutral-500 text-sm hover:text-white"
              aria-label="Eliminar"
            >
              ✕
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function labelFromType(t: Drink["type"]): string {
  switch (t) {
    case "cerveza":
      return "Cerveza";
    case "vino":
      return "Vino";
    case "piscola":
      return "Piscola";
    case "gin_tonic":
      return "Gin tonic";
    case "ron":
      return "Ron";
    case "tequila":
      return "Tequila";
    case "shot":
      return "Shot";
    case "whisky":
      return "Whisky";
    case "vodka":
      return "Vodka";
    case "espumante":
      return "Espumante";
    default:
      return "Trago";
  }
}
