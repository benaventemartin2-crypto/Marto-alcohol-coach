import { describe, it, expect } from "vitest";
import {
  ELIMINATION_RATE_PER_HOUR,
  STANDARD_DRINK_GRAMS,
  adjustedRiskScore,
  estimateBacGPerL,
  gramsOfAlcohol,
  hoursToZero,
  rawBacGPerL,
  riskMultiplier,
  toStandardDrinks,
} from "../src/lib/bac";
import type { DayCheckIn, Drink, Profile } from "../src/lib/types";

const baseProfile: Profile = {
  weightKg: 80,
  heightCm: 178,
  age: 30,
  sex: "male",
  tolerance: "media",
  goal: "no_perder_rendimiento",
};

const baseCheckIn: DayCheckIn = {
  sleepHours: 8,
  fatigue: 3,
  trained: false,
  hardTraining: false,
  meals: { desayuno: "ok", almuerzo: "ok", comida: "ok" },
  hydrationGlasses: 6,
  medications: "",
  bathroom: true,
  mood: 8,
  energy: 8,
  stress: 3,
  hunger: 3,
  strictMode: false,
  timestamp: 0,
};

describe("conversión de tragos a alcohol", () => {
  it("una cerveza 350ml al 5% son ~13.8 g", () => {
    const g = gramsOfAlcohol(350, 0.05);
    expect(g).toBeCloseTo(350 * 0.05 * 0.789, 5);
    expect(g).toBeGreaterThan(13);
    expect(g).toBeLessThan(14.5);
  });

  it("shot 40ml al 40% son ~12.6 g", () => {
    const g = gramsOfAlcohol(40, 0.4);
    expect(g).toBeCloseTo(40 * 0.4 * 0.789, 5);
    expect(g).toBeGreaterThan(12);
    expect(g).toBeLessThan(13);
  });

  it("volumen o abv 0/negativo => 0 g", () => {
    expect(gramsOfAlcohol(0, 0.1)).toBe(0);
    expect(gramsOfAlcohol(-10, 0.1)).toBe(0);
    expect(gramsOfAlcohol(300, 0)).toBe(0);
  });

  it("conversión a tragos estándar usa 14g", () => {
    expect(toStandardDrinks(STANDARD_DRINK_GRAMS)).toBeCloseTo(1, 5);
    expect(toStandardDrinks(28)).toBeCloseTo(2, 5);
  });
});

describe("BAC Widmark", () => {
  it("rawBac es 0 con peso o gramos no positivos", () => {
    expect(rawBacGPerL(0, 80, "male")).toBe(0);
    expect(rawBacGPerL(20, 0, "male")).toBe(0);
  });

  it("rawBac usa r = 0.68 hombres y 0.55 mujeres", () => {
    const grams = 20;
    const male = rawBacGPerL(grams, 80, "male");
    const female = rawBacGPerL(grams, 80, "female");
    expect(male).toBeCloseTo(20 / (80 * 0.68), 5);
    expect(female).toBeCloseTo(20 / (80 * 0.55), 5);
    expect(female).toBeGreaterThan(male);
  });

  it("estimateBac sin tragos => 0", () => {
    expect(estimateBacGPerL([], baseProfile)).toBe(0);
  });

  it("estimateBac decrece con el tiempo y nunca es negativo", () => {
    const now = 1_000_000_000;
    const drinks: Drink[] = [
      {
        id: "1",
        type: "cerveza",
        volumeMl: 350,
        abv: 0.05,
        startedAt: now - 60 * 60 * 1000,
        drankWaterBetween: false,
        ateSomething: false,
      },
    ];
    const earlyBac = estimateBacGPerL(drinks, baseProfile, now - 50 * 60 * 1000);
    const lateBac = estimateBacGPerL(drinks, baseProfile, now);
    expect(lateBac).toBeLessThan(earlyBac);

    const veryLate = estimateBacGPerL(drinks, baseProfile, now + 50 * 3_600_000);
    expect(veryLate).toBe(0);
  });

  it("hoursToZero usa la tasa de eliminación constante", () => {
    expect(hoursToZero(0)).toBe(0);
    expect(hoursToZero(0.6)).toBeCloseTo(0.6 / ELIMINATION_RATE_PER_HOUR, 5);
  });
});

describe("riskMultiplier", () => {
  it("perfil y día buenos => multiplicador 1", () => {
    expect(riskMultiplier(baseCheckIn, [])).toBe(1);
  });

  it("poco sueño + sin almuerzo + sin agua + medicamentos eleva mucho", () => {
    const bad: DayCheckIn = {
      ...baseCheckIn,
      sleepHours: 3,
      meals: { desayuno: "café", almuerzo: "", comida: "" },
      hydrationGlasses: 0,
      medications: "ibuprofeno",
      stress: 9,
      mood: 3,
      strictMode: true,
    };
    expect(riskMultiplier(bad, [])).toBeGreaterThan(1.5);
  });

  it("ritmo alto sube el multiplicador", () => {
    const fast: Drink[] = [
      { id: "1", type: "shot", volumeMl: 40, abv: 0.4, startedAt: 0, drankWaterBetween: false, ateSomething: false },
      { id: "2", type: "shot", volumeMl: 40, abv: 0.4, startedAt: 10 * 60 * 1000, drankWaterBetween: false, ateSomething: false },
      { id: "3", type: "shot", volumeMl: 40, abv: 0.4, startedAt: 20 * 60 * 1000, drankWaterBetween: false, ateSomething: false },
      { id: "4", type: "shot", volumeMl: 40, abv: 0.4, startedAt: 30 * 60 * 1000, drankWaterBetween: false, ateSomething: false },
    ];
    expect(riskMultiplier(baseCheckIn, fast)).toBeGreaterThan(1.2);
  });

  it("multiplicador siempre <= 2.5", () => {
    const worst: DayCheckIn = {
      ...baseCheckIn,
      sleepHours: 2,
      fatigue: 10,
      trained: true,
      hardTraining: true,
      meals: { desayuno: "", almuerzo: "", comida: "" },
      hydrationGlasses: 0,
      medications: "x",
      mood: 1,
      stress: 10,
      strictMode: true,
    };
    expect(riskMultiplier(worst, [])).toBeLessThanOrEqual(2.5);
  });
});

describe("adjustedRiskScore", () => {
  it("escala el BAC por riesgo", () => {
    const grams = 25;
    const bac = rawBacGPerL(grams, 80, "male");
    const score = adjustedRiskScore(bac, baseCheckIn, []);
    expect(score).toBeCloseTo(bac, 5);

    const bad: DayCheckIn = { ...baseCheckIn, sleepHours: 3, hydrationGlasses: 0 };
    const score2 = adjustedRiskScore(bac, bad, []);
    expect(score2).toBeGreaterThan(bac);
  });
});
