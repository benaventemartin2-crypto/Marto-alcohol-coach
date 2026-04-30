import { describe, it, expect } from "vitest";
import { adjustedRiskScore, estimateBacGPerL } from "../src/lib/bac";
import { classifyZone, recommendationFor } from "../src/lib/zones";
import {
  MOCK_CHECKIN_BAD,
  MOCK_CHECKIN_GOOD,
  MOCK_PROFILE,
  mockDrinksHeavy,
  mockDrinksLight,
} from "../src/lib/mock";

describe("escenarios mock", () => {
  it("una cerveza con buen día => zona verde", () => {
    const now = Date.now();
    const drinks = mockDrinksLight(now);
    const bac = estimateBacGPerL(drinks, MOCK_PROFILE, now);
    const score = adjustedRiskScore(bac, MOCK_CHECKIN_GOOD, drinks);
    const zone = classifyZone(score);
    expect(zone).toBe("verde");
    const rec = recommendationFor(zone, drinks.length > 0);
    expect(rec.drivingWarning.toLowerCase()).toContain("no manejes");
  });

  it("varias piscolas + shots con día malo => roja o crítica", () => {
    const now = Date.now();
    const drinks = mockDrinksHeavy(now);
    const bac = estimateBacGPerL(drinks, MOCK_PROFILE, now);
    const score = adjustedRiskScore(bac, MOCK_CHECKIN_BAD, drinks);
    const zone = classifyZone(score);
    expect(["roja", "critica"]).toContain(zone);
  });

  it("mismo consumo pesado pero con día bueno => al menos amarilla", () => {
    const now = Date.now();
    const drinks = mockDrinksHeavy(now);
    const bac = estimateBacGPerL(drinks, MOCK_PROFILE, now);
    const score = adjustedRiskScore(bac, MOCK_CHECKIN_GOOD, drinks);
    const zone = classifyZone(score);
    expect(["amarilla", "roja", "critica"]).toContain(zone);
  });
});
