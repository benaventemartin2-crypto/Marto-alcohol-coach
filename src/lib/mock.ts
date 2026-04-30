import type { DayCheckIn, Drink, Profile, SessionLog } from "./types";

export const MOCK_PROFILE: Profile = {
  weightKg: 78,
  heightCm: 178,
  age: 30,
  sex: "male",
  tolerance: "media",
  goal: "no_perder_rendimiento",
};

export const MOCK_CHECKIN_GOOD: DayCheckIn = {
  sleepHours: 7.5,
  fatigue: 3,
  trained: true,
  hardTraining: false,
  meals: {
    desayuno: "huevos, pan, fruta",
    almuerzo: "arroz con pollo y ensalada",
    comida: "sandwich",
  },
  hydrationGlasses: 6,
  medications: "",
  bathroom: true,
  mood: 8,
  energy: 8,
  stress: 3,
  hunger: 4,
  strictMode: false,
  timestamp: Date.now(),
};

export const MOCK_CHECKIN_BAD: DayCheckIn = {
  sleepHours: 3.5,
  fatigue: 9,
  trained: true,
  hardTraining: true,
  meals: {
    desayuno: "café",
    almuerzo: "",
    comida: "",
  },
  hydrationGlasses: 1,
  medications: "ibuprofeno",
  bathroom: false,
  mood: 4,
  energy: 3,
  stress: 8,
  hunger: 9,
  strictMode: true,
  timestamp: Date.now(),
};

const HOUR = 3_600_000;

export function mockDrinksLight(now = Date.now()): Drink[] {
  return [
    {
      id: "d1",
      type: "cerveza",
      volumeMl: 350,
      abv: 0.05,
      startedAt: now - 1.5 * HOUR,
      drankWaterBetween: true,
      ateSomething: true,
    },
  ];
}

export function mockDrinksHeavy(now = Date.now()): Drink[] {
  return [
    { id: "d1", type: "piscola", volumeMl: 300, abv: 0.1, startedAt: now - 3 * HOUR, drankWaterBetween: false, ateSomething: false },
    { id: "d2", type: "piscola", volumeMl: 300, abv: 0.1, startedAt: now - 2.4 * HOUR, drankWaterBetween: false, ateSomething: false },
    { id: "d3", type: "shot", volumeMl: 40, abv: 0.4, startedAt: now - 2 * HOUR, drankWaterBetween: false, ateSomething: false },
    { id: "d4", type: "piscola", volumeMl: 300, abv: 0.1, startedAt: now - 1.5 * HOUR, drankWaterBetween: false, ateSomething: false },
    { id: "d5", type: "shot", volumeMl: 40, abv: 0.4, startedAt: now - 1 * HOUR, drankWaterBetween: false, ateSomething: false },
    { id: "d6", type: "shot", volumeMl: 40, abv: 0.4, startedAt: now - 0.4 * HOUR, drankWaterBetween: false, ateSomething: false },
  ];
}

export const MOCK_HISTORY: SessionLog[] = [
  {
    id: "s1",
    startedAt: Date.now() - 14 * 24 * HOUR,
    endedAt: Date.now() - 14 * 24 * HOUR + 4 * HOUR,
    drinks: mockDrinksLight(Date.now() - 14 * 24 * HOUR + 2 * HOUR),
    checkIn: MOCK_CHECKIN_GOOD,
    profile: MOCK_PROFILE,
    endNote: "tranquilo, dormí bien",
    nextDayEnergy: 8,
    learning: "1 cerveza no me afecta nada",
  },
  {
    id: "s2",
    startedAt: Date.now() - 7 * 24 * HOUR,
    endedAt: Date.now() - 7 * 24 * HOUR + 6 * HOUR,
    drinks: mockDrinksHeavy(Date.now() - 7 * 24 * HOUR + 3 * HOUR),
    checkIn: MOCK_CHECKIN_BAD,
    profile: MOCK_PROFILE,
    endNote: "muy curado, pésima caña",
    nextDayEnergy: 2,
    learning: "con 4 piscolas + shots dormí pésimo",
  },
];
