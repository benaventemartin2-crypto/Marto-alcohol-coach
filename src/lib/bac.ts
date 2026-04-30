import type { DayCheckIn, Drink, Profile, Sex } from "./types";

// Densidad del etanol en g/ml.
export const ETHANOL_DENSITY = 0.789;

// Tasa de eliminación BAC g/L por hora. Usamos un valor conservador.
// En literatura suele ir entre 0.10 y 0.20 g/L/h. Usamos 0.012 g/100ml = 0.12 g/L/h.
export const ELIMINATION_RATE_PER_HOUR = 0.12;

// Un trago estándar en Chile/OMS aprox = 14 g de alcohol puro.
export const STANDARD_DRINK_GRAMS = 14;

/**
 * Convierte volumen + ABV a gramos de alcohol puro.
 * gramos = volumen_ml * abv * densidad_etanol
 */
export function gramsOfAlcohol(volumeMl: number, abv: number): number {
  if (volumeMl <= 0 || abv <= 0) return 0;
  return volumeMl * abv * ETHANOL_DENSITY;
}

export function toStandardDrinks(grams: number): number {
  return grams / STANDARD_DRINK_GRAMS;
}

/**
 * Factor de distribución de Widmark (r).
 * Hombres ~0.68, mujeres ~0.55. Conservador.
 */
export function widmarkR(sex: Sex): number {
  return sex === "male" ? 0.68 : 0.55;
}

/**
 * BAC instantáneo en g/L estimado por Widmark, sin tiempo.
 * BAC = (gramos_alcohol / (peso_kg * r))
 * Resultado en g/L. (Equivale a g/100ml * 10.)
 */
export function rawBacGPerL(grams: number, weightKg: number, sex: Sex): number {
  if (weightKg <= 0 || grams <= 0) return 0;
  return grams / (weightKg * widmarkR(sex));
}

/**
 * Estimación de BAC actual en g/L considerando tiempo desde primer trago
 * y eliminación lineal. Conservador: nunca menor a 0.
 */
export function estimateBacGPerL(
  drinks: Drink[],
  profile: Profile,
  now: number = Date.now(),
): number {
  if (!drinks.length) return 0;

  let totalGrams = 0;
  let earliest = Number.POSITIVE_INFINITY;
  for (const d of drinks) {
    if (d.startedAt < now) {
      totalGrams += gramsOfAlcohol(d.volumeMl, d.abv);
      if (d.startedAt < earliest) earliest = d.startedAt;
    }
  }
  if (totalGrams <= 0 || !isFinite(earliest)) return 0;

  const peak = rawBacGPerL(totalGrams, profile.weightKg, profile.sex);
  const hours = Math.max(0, (now - earliest) / 3_600_000);
  const eliminated = ELIMINATION_RATE_PER_HOUR * hours;
  const bac = peak - eliminated;
  return Math.max(0, bac);
}

/**
 * Tiempo estimado en horas para llegar a 0 g/L desde el BAC actual.
 */
export function hoursToZero(bacGPerL: number): number {
  if (bacGPerL <= 0) return 0;
  return bacGPerL / ELIMINATION_RATE_PER_HOUR;
}

/**
 * Multiplicador de riesgo según contexto. Nunca reduce el BAC,
 * solo hace que entremos antes a zonas peligrosas.
 * El multiplicador parte en 1 y sube con factores de riesgo.
 */
export function riskMultiplier(checkIn: DayCheckIn, drinks: Drink[]): number {
  let mult = 1;

  // Poco sueño: <6h suma riesgo, <4h suma más
  if (checkIn.sleepHours < 4) mult += 0.35;
  else if (checkIn.sleepHours < 6) mult += 0.2;

  // Cansancio alto
  if (checkIn.fatigue >= 8) mult += 0.2;
  else if (checkIn.fatigue >= 6) mult += 0.1;

  // Entrenamiento intenso (deshidratación + fatiga)
  if (checkIn.trained && checkIn.hardTraining) mult += 0.2;
  else if (checkIn.trained) mult += 0.05;

  // Comidas: si no almorzó ni comió, sube mucho
  const hasLunch = (checkIn.meals.almuerzo || "").trim().length > 0;
  const hasDinner = (checkIn.meals.comida || "").trim().length > 0;
  const hasBreakfast = (checkIn.meals.desayuno || "").trim().length > 0;
  if (!hasLunch && !hasDinner) mult += 0.3;
  else if (!hasLunch || !hasDinner) mult += 0.15;
  if (!hasBreakfast) mult += 0.05;

  // Hidratación pobre
  if (checkIn.hydrationGlasses <= 1) mult += 0.2;
  else if (checkIn.hydrationGlasses <= 3) mult += 0.1;

  // Medicamentos (cualquier valor explícito = bandera)
  if ((checkIn.medications || "").trim().length > 0) mult += 0.25;

  // Estado anímico bajo
  if (checkIn.mood <= 3) mult += 0.15;
  else if (checkIn.mood <= 5) mult += 0.05;

  // Estrés alto
  if (checkIn.stress >= 8) mult += 0.1;

  // Velocidad de consumo: tragos por hora desde el primer trago
  if (drinks.length >= 2) {
    const firstAt = Math.min(...drinks.map((d) => d.startedAt));
    const lastAt = Math.max(...drinks.map((d) => d.startedAt));
    const hours = Math.max(0.25, (lastAt - firstAt) / 3_600_000);
    const drinksPerHour = drinks.length / hours;
    if (drinksPerHour >= 3) mult += 0.3;
    else if (drinksPerHour >= 2) mult += 0.15;
  }

  // Modo estricto "mañana tengo que rendir": tratamos todo más severo
  if (checkIn.strictMode) mult += 0.25;

  // Cap defensivo
  return Math.min(mult, 2.5);
}

/**
 * BAC ajustado por riesgo personal. NO es BAC físico real,
 * es un proxy interno para clasificar la zona.
 */
export function adjustedRiskScore(
  bacGPerL: number,
  checkIn: DayCheckIn,
  drinks: Drink[],
): number {
  return bacGPerL * riskMultiplier(checkIn, drinks);
}
