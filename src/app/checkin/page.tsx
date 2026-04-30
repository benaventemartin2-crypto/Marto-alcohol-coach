"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "@/state/AppProvider";
import type { DayCheckIn } from "@/lib/types";

function Slider({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  hint?: string;
}) {
  return (
    <div>
      <label className="label flex items-center justify-between">
        <span>{label}</span>
        <span className="text-white font-bold">{value}</span>
      </label>
      <input
        type="range"
        min={1}
        max={10}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
      {hint && <p className="text-[11px] text-neutral-500 mt-1">{hint}</p>}
    </div>
  );
}

export default function CheckInPage() {
  const router = useRouter();
  const { profile, checkIn, setCheckIn } = useApp();

  const [sleepHours, setSleepHours] = useState<number>(checkIn?.sleepHours ?? 7);
  const [fatigue, setFatigue] = useState<number>(checkIn?.fatigue ?? 5);
  const [trained, setTrained] = useState<boolean>(checkIn?.trained ?? false);
  const [hardTraining, setHardTraining] = useState<boolean>(checkIn?.hardTraining ?? false);
  const [desayuno, setDesayuno] = useState(checkIn?.meals.desayuno ?? "");
  const [almuerzo, setAlmuerzo] = useState(checkIn?.meals.almuerzo ?? "");
  const [comida, setComida] = useState(checkIn?.meals.comida ?? "");
  const [hydrationGlasses, setHydrationGlasses] = useState<number>(
    checkIn?.hydrationGlasses ?? 4,
  );
  const [medications, setMedications] = useState(checkIn?.medications ?? "");
  const [bathroom, setBathroom] = useState<boolean>(checkIn?.bathroom ?? true);
  const [mood, setMood] = useState<number>(checkIn?.mood ?? 6);
  const [energy, setEnergy] = useState<number>(checkIn?.energy ?? 6);
  const [stress, setStress] = useState<number>(checkIn?.stress ?? 4);
  const [hunger, setHunger] = useState<number>(checkIn?.hunger ?? 4);
  const [strictMode, setStrictMode] = useState<boolean>(checkIn?.strictMode ?? false);

  useEffect(() => {
    if (!profile) router.replace("/onboarding");
  }, [profile, router]);

  function save() {
    const c: DayCheckIn = {
      sleepHours,
      fatigue,
      trained,
      hardTraining: trained ? hardTraining : false,
      meals: { desayuno, almuerzo, comida },
      hydrationGlasses,
      medications,
      bathroom,
      mood,
      energy,
      stress,
      hunger,
      strictMode,
      timestamp: Date.now(),
    };
    setCheckIn(c);
    router.push("/dashboard");
  }

  return (
    <div className="space-y-4 mt-2">
      <section className="card space-y-3">
        <h2 className="font-bold">Sueño y cansancio</h2>
        <div>
          <label className="label">Horas de sueño anoche</label>
          <input
            type="number"
            step="0.5"
            min={0}
            max={14}
            inputMode="decimal"
            className="input"
            value={sleepHours}
            onChange={(e) => setSleepHours(Number(e.target.value))}
          />
        </div>
        <Slider label="Cansancio" value={fatigue} onChange={setFatigue} hint="1 = pleno · 10 = muerto" />
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">Entrenamiento</h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setTrained(false)}
            className={`btn ${!trained ? "btn-primary" : "btn-ghost"}`}
            type="button"
          >
            No entrené
          </button>
          <button
            onClick={() => setTrained(true)}
            className={`btn ${trained ? "btn-primary" : "btn-ghost"}`}
            type="button"
          >
            Entrené
          </button>
        </div>
        {trained && (
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={hardTraining}
              onChange={(e) => setHardTraining(e.target.checked)}
            />
            Entrenamiento intenso (largo, fondo, gimnasio pesado)
          </label>
        )}
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">Comidas del día</h2>
        <div>
          <label className="label">Desayuno</label>
          <input className="input" value={desayuno} onChange={(e) => setDesayuno(e.target.value)} placeholder="Ej: avena con plátano" />
        </div>
        <div>
          <label className="label">Almuerzo</label>
          <input className="input" value={almuerzo} onChange={(e) => setAlmuerzo(e.target.value)} placeholder="Ej: arroz con pollo" />
        </div>
        <div>
          <label className="label">Comida / once</label>
          <input className="input" value={comida} onChange={(e) => setComida(e.target.value)} placeholder="Ej: sandwich + fruta" />
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">Hidratación y cuerpo</h2>
        <div>
          <label className="label flex items-center justify-between">
            <span>Vasos de agua hoy</span>
            <span className="font-bold">{hydrationGlasses}</span>
          </label>
          <input
            type="range"
            min={0}
            max={12}
            value={hydrationGlasses}
            onChange={(e) => setHydrationGlasses(Number(e.target.value))}
            className="w-full"
          />
        </div>
        <div>
          <label className="label">Medicamentos o malestar</label>
          <input
            className="input"
            value={medications}
            onChange={(e) => setMedications(e.target.value)}
            placeholder="Vacío si nada. Ej: ibuprofeno, antibiótico"
          />
          <p className="text-[11px] text-neutral-500 mt-1">
            Mezclar alcohol con remedios puede ser peligroso. Si dudas, no tomes.
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={bathroom} onChange={(e) => setBathroom(e.target.checked)} />
          Fui al baño hoy (todo normal)
        </label>
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">Estado mental</h2>
        <Slider label="Energía" value={energy} onChange={setEnergy} />
        <Slider label="Ánimo" value={mood} onChange={setMood} hint="1 = bajón · 10 = excelente" />
        <Slider label="Estrés" value={stress} onChange={setStress} />
        <Slider label="Hambre" value={hunger} onChange={setHunger} />
      </section>

      <section className="card">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={strictMode} onChange={(e) => setStrictMode(e.target.checked)} />
          <span>
            <strong>Modo estricto</strong>: mañana tengo que rendir
          </span>
        </label>
        <p className="text-[11px] text-neutral-500 mt-1">
          Sube los umbrales y te avisa antes.
        </p>
      </section>

      <button onClick={save} className="btn-primary w-full">Guardar y abrir Coach</button>
    </div>
  );
}
