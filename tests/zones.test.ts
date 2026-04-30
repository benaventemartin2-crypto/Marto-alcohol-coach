import { describe, it, expect } from "vitest";
import {
  ZONE_THRESHOLDS,
  classifyZone,
  recommendationFor,
} from "../src/lib/zones";

describe("classifyZone", () => {
  it("0 => verde", () => {
    expect(classifyZone(0)).toBe("verde");
  });

  it("justo bajo umbral amarillo => verde", () => {
    expect(classifyZone(ZONE_THRESHOLDS.amarilla - 0.001)).toBe("verde");
  });

  it("umbral amarillo => amarilla", () => {
    expect(classifyZone(ZONE_THRESHOLDS.amarilla)).toBe("amarilla");
  });

  it("umbral rojo => roja", () => {
    expect(classifyZone(ZONE_THRESHOLDS.roja)).toBe("roja");
  });

  it("umbral crítico => critica", () => {
    expect(classifyZone(ZONE_THRESHOLDS.critica)).toBe("critica");
    expect(classifyZone(2)).toBe("critica");
  });
});

describe("recommendationFor", () => {
  it("verde con alcohol pide bajar el ritmo y prohíbe manejar", () => {
    const r = recommendationFor("verde", true);
    expect(r.headline.toLowerCase()).toContain("baja");
    expect(r.drivingWarning.toLowerCase()).toContain("no manejes");
  });

  it("verde sin alcohol no asegura que se pueda manejar", () => {
    const r = recommendationFor("verde", false);
    expect(r.drivingWarning.toLowerCase()).not.toContain("puedes manejar");
    expect(r.drivingWarning.toLowerCase()).toContain("no manejas");
  });

  it("amarilla pide pausa, agua y no manejar", () => {
    const r = recommendationFor("amarilla", true);
    expect(r.actions.join(" ").toLowerCase()).toContain("agua");
    expect(r.actions.join(" ").toLowerCase()).toContain("come");
    expect(r.drivingWarning.toLowerCase()).toContain("no manejes");
  });

  it("roja pide parar y no manejar", () => {
    const r = recommendationFor("roja", true);
    expect(r.headline.toLowerCase()).toContain("no tomes");
    expect(r.drivingWarning.toLowerCase()).toContain("no manejes");
  });

  it("critica pide parar, ayuda y mencionar emergencias", () => {
    const r = recommendationFor("critica", true);
    expect(r.headline.toLowerCase()).toContain("para de tomar");
    const actions = r.actions.join(" ").toLowerCase();
    expect(actions).toContain("emergencias");
    expect(actions).toContain("solo");
    expect(r.drivingWarning.toLowerCase()).toContain("no manejes");
  });

  it("ninguna recomendación dice que se puede manejar", () => {
    for (const zone of ["verde", "amarilla", "roja", "critica"] as const) {
      for (const any of [true, false]) {
        const r = recommendationFor(zone, any);
        const all = (r.headline + " " + r.actions.join(" ") + " " + r.drivingWarning).toLowerCase();
        expect(all).not.toContain("estás bien para manejar");
        expect(all).not.toContain("puedes manejar");
      }
    }
  });
});
