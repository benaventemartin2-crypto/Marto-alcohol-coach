import type { DrinkType } from "./types";

export type DrinkPreset = {
  type: DrinkType;
  label: string;
  volumeMl: number;
  abv: number;
  emoji?: string;
};

// Presets aproximados para Chile. Son estimaciones; el usuario puede editar.
export const DRINK_PRESETS: DrinkPreset[] = [
  { type: "cerveza", label: "Cerveza (lata 350ml)", volumeMl: 350, abv: 0.05 },
  { type: "cerveza", label: "Cerveza schop (500ml)", volumeMl: 500, abv: 0.05 },
  { type: "vino", label: "Copa de vino (150ml)", volumeMl: 150, abv: 0.13 },
  { type: "espumante", label: "Copa espumante (120ml)", volumeMl: 120, abv: 0.12 },
  { type: "piscola", label: "Piscola (vaso largo)", volumeMl: 300, abv: 0.1 },
  { type: "gin_tonic", label: "Gin tonic", volumeMl: 300, abv: 0.1 },
  { type: "ron", label: "Ron con bebida", volumeMl: 300, abv: 0.1 },
  { type: "whisky", label: "Whisky on the rocks", volumeMl: 60, abv: 0.4 },
  { type: "vodka", label: "Vodka con bebida", volumeMl: 300, abv: 0.1 },
  { type: "tequila", label: "Shot tequila (40ml)", volumeMl: 40, abv: 0.38 },
  { type: "shot", label: "Shot fuerte (40ml)", volumeMl: 40, abv: 0.4 },
];

export function presetKey(p: DrinkPreset): string {
  return `${p.type}-${p.label}-${p.volumeMl}-${p.abv}`;
}
