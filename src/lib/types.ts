export type Sex = "male" | "female";

export type Tolerance = "baja" | "media" | "alta";

export type PersonalGoal =
  | "salir_tranquilo"
  | "no_perder_rendimiento"
  | "evitar_cana"
  | "no_pasar_verguenza"
  | "solo_acompanar";

export type Profile = {
  weightKg: number;
  heightCm: number;
  age: number;
  sex: Sex;
  tolerance: Tolerance;
  goal: PersonalGoal;
};

export type Meal = {
  desayuno: string;
  almuerzo: string;
  comida: string;
};

export type DayCheckIn = {
  sleepHours: number;
  fatigue: number; // 1-10
  trained: boolean;
  hardTraining?: boolean;
  meals: Meal;
  hydrationGlasses: number;
  medications: string;
  bathroom: boolean;
  mood: number; // 1-10
  energy: number; // 1-10
  stress: number; // 1-10
  hunger: number; // 1-10
  strictMode?: boolean; // "mañana tengo que rendir"
  timestamp: number;
};

export type DrinkType =
  | "cerveza"
  | "vino"
  | "piscola"
  | "gin_tonic"
  | "ron"
  | "tequila"
  | "shot"
  | "whisky"
  | "vodka"
  | "espumante"
  | "personalizado";

export type Drink = {
  id: string;
  type: DrinkType;
  customName?: string;
  volumeMl: number;
  abv: number; // 0-1, ej 0.05 = 5%
  startedAt: number;
  finishedAt?: number;
  drankWaterBetween: boolean;
  ateSomething: boolean;
};

export type Zone = "verde" | "amarilla" | "roja" | "critica";

export type Recommendation = {
  zone: Zone;
  headline: string;
  actions: string[];
  drivingWarning: string;
};

export type SessionLog = {
  id: string;
  startedAt: number;
  endedAt?: number;
  drinks: Drink[];
  checkIn: DayCheckIn;
  profile: Profile;
  endNote?: string;
  nextDayEnergy?: number;
  learning?: string;
};
