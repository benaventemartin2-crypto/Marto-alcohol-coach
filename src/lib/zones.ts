import type { Recommendation, Zone } from "./types";

/**
 * Umbrales conservadores en g/L sobre el "score de riesgo ajustado",
 * no sobre BAC real. Son intencionalmente bajos para alertar antes.
 */
export const ZONE_THRESHOLDS = {
  verde: 0,
  amarilla: 0.3,
  roja: 0.6,
  critica: 1.0,
} as const;

export function classifyZone(adjustedScore: number): Zone {
  if (adjustedScore >= ZONE_THRESHOLDS.critica) return "critica";
  if (adjustedScore >= ZONE_THRESHOLDS.roja) return "roja";
  if (adjustedScore >= ZONE_THRESHOLDS.amarilla) return "amarilla";
  return "verde";
}

const NEVER_DRIVE = "No manejes bajo ninguna circunstancia.";

export function recommendationFor(zone: Zone, anyAlcohol: boolean): Recommendation {
  switch (zone) {
    case "verde":
      return {
        zone,
        headline: anyAlcohol
          ? "Vas bien, baja el ritmo y toma agua."
          : "Aún sin alcohol. Si vas a tomar, parte despacio.",
        actions: [
          "Toma un vaso de agua antes del próximo trago.",
          "Espera al menos 30-45 min entre tragos.",
          "Come algo si llevas rato sin comer.",
        ],
        drivingWarning: anyAlcohol ? NEVER_DRIVE : "Si tomas algo hoy, no manejas.",
      };
    case "amarilla":
      return {
        zone,
        headline: "Ojo, ya estás entrando en zona de riesgo.",
        actions: [
          "No sumes otro todavía.",
          "Toma agua ahora.",
          "Come algo sólido.",
          "Espera al menos 45-60 min antes de evaluar otro trago.",
        ],
        drivingWarning: NEVER_DRIVE,
      };
    case "roja":
      return {
        zone,
        headline: "No tomes más por ahora. Toma agua y come algo.",
        actions: [
          "Para de tomar al menos 1 hora.",
          "Quédate acompañado.",
          "Hidrátate y come.",
          "Si te sientes mal, anda a un lugar tranquilo.",
        ],
        drivingWarning: NEVER_DRIVE,
      };
    case "critica":
      return {
        zone,
        headline: "Estás muy curado. Para de tomar y quédate acompañado.",
        actions: [
          "Para completamente. Hoy ya estuvo.",
          "Pide ayuda a alguien de confianza.",
          "No te quedes solo.",
          "Si hay vómitos persistentes, confusión, respiración lenta, desmayo o pérdida de conciencia: llama a emergencias (131 SAMU).",
        ],
        drivingWarning: NEVER_DRIVE,
      };
  }
}

export const ZONE_COLORS: Record<Zone, string> = {
  verde: "bg-zone-green",
  amarilla: "bg-zone-yellow",
  roja: "bg-zone-red",
  critica: "bg-zone-critical",
};

export const ZONE_LABEL: Record<Zone, string> = {
  verde: "Verde",
  amarilla: "Amarilla",
  roja: "Roja",
  critica: "Crítica",
};
