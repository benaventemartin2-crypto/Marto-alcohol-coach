"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "@/state/AppProvider";
import type { PersonalGoal, Profile, Sex, Tolerance } from "@/lib/types";

const goals: { value: PersonalGoal; label: string }[] = [
  { value: "salir_tranquilo", label: "Salir tranquilo" },
  { value: "no_perder_rendimiento", label: "No perder rendimiento mañana" },
  { value: "evitar_cana", label: "Evitar caña" },
  { value: "no_pasar_verguenza", label: "No pasar vergüenza" },
  { value: "solo_acompanar", label: "Solo acompañar socialmente" },
];

const tolerances: { value: Tolerance; label: string }[] = [
  { value: "baja", label: "Baja" },
  { value: "media", label: "Media" },
  { value: "alta", label: "Alta" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { profile, setProfile } = useApp();

  const [weightKg, setWeightKg] = useState<number | "">(profile?.weightKg ?? "");
  const [heightCm, setHeightCm] = useState<number | "">(profile?.heightCm ?? "");
  const [age, setAge] = useState<number | "">(profile?.age ?? "");
  const [sex, setSex] = useState<Sex>(profile?.sex ?? "male");
  const [tolerance, setTolerance] = useState<Tolerance>(profile?.tolerance ?? "media");
  const [goal, setGoal] = useState<PersonalGoal>(profile?.goal ?? "no_perder_rendimiento");

  useEffect(() => {
    if (profile) {
      setWeightKg(profile.weightKg);
      setHeightCm(profile.heightCm);
      setAge(profile.age);
      setSex(profile.sex);
      setTolerance(profile.tolerance);
      setGoal(profile.goal);
    }
  }, [profile]);

  const valid =
    typeof weightKg === "number" && weightKg > 30 && weightKg < 300 &&
    typeof heightCm === "number" && heightCm > 100 && heightCm < 230 &&
    typeof age === "number" && age >= 18 && age < 100;

  function save() {
    if (!valid) return;
    const p: Profile = {
      weightKg: Number(weightKg),
      heightCm: Number(heightCm),
      age: Number(age),
      sex,
      tolerance,
      goal,
    };
    setProfile(p);
    router.push("/checkin");
  }

  return (
    <div className="space-y-4 mt-2">
      <section className="card space-y-3">
        <h2 className="font-bold">Tus datos</h2>
        <p className="text-neutral-400 text-sm">
          Sólo se usan en tu teléfono. Nada se sube a internet.
        </p>

        <div>
          <label className="label">Peso (kg)</label>
          <input
            type="number"
            inputMode="numeric"
            className="input"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value === "" ? "" : Number(e.target.value))}
            placeholder="Ej: 75"
          />
        </div>

        <div>
          <label className="label">Altura (cm)</label>
          <input
            type="number"
            inputMode="numeric"
            className="input"
            value={heightCm}
            onChange={(e) => setHeightCm(e.target.value === "" ? "" : Number(e.target.value))}
            placeholder="Ej: 178"
          />
        </div>

        <div>
          <label className="label">Edad</label>
          <input
            type="number"
            inputMode="numeric"
            className="input"
            value={age}
            onChange={(e) => setAge(e.target.value === "" ? "" : Number(e.target.value))}
            placeholder="Ej: 30"
          />
        </div>

        <div>
          <label className="label">Sexo biológico (sólo para el cálculo)</label>
          <div className="grid grid-cols-2 gap-2">
            {(["male", "female"] as Sex[]).map((s) => (
              <button
                key={s}
                onClick={() => setSex(s)}
                className={`btn ${sex === s ? "btn-primary" : "btn-ghost"}`}
                type="button"
              >
                {s === "male" ? "Hombre" : "Mujer"}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">
            La fórmula Widmark usa un factor distinto. No es identidad, es metabolismo.
          </p>
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">Tolerancia percibida</h2>
        <div className="grid grid-cols-3 gap-2">
          {tolerances.map((t) => (
            <button
              key={t.value}
              onClick={() => setTolerance(t.value)}
              className={`btn ${tolerance === t.value ? "btn-primary" : "btn-ghost"}`}
              type="button"
            >
              {t.label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-neutral-500">
          Esto NO te da permiso para tomar más. Sólo afina la advertencia.
        </p>
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">Objetivo personal</h2>
        <div className="grid grid-cols-1 gap-2">
          {goals.map((g) => (
            <button
              key={g.value}
              onClick={() => setGoal(g.value)}
              className={`btn justify-start ${goal === g.value ? "btn-primary" : "btn-ghost"}`}
              type="button"
            >
              {g.label}
            </button>
          ))}
        </div>
      </section>

      <button onClick={save} disabled={!valid} className="btn-primary w-full disabled:opacity-50">
        Guardar y seguir
      </button>
    </div>
  );
}
