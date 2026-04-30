"use client";

import Link from "next/link";
import { useApp } from "@/state/AppProvider";
import { fmtTime } from "@/lib/format";

export default function Home() {
  const { hydrated, profile, checkIn, drinks, sessionStartedAt } = useApp();

  if (!hydrated) {
    return <p className="text-neutral-500 mt-6">Cargando…</p>;
  }

  const needsOnboarding = !profile;
  const needsCheckIn = !!profile && !checkIn;
  const inSession = drinks.length > 0 || !!sessionStartedAt;

  return (
    <div className="space-y-4 mt-2">
      <section className="card">
        <h2 className="text-lg font-bold mb-1">Hola.</h2>
        <p className="text-neutral-400 text-sm">
          Esta app no te dice cuánto puedes tomar. Te ayuda a no pasarte y a no quedar mal mañana.
        </p>
      </section>

      {needsOnboarding && (
        <Link href="/onboarding" className="card block hover:border-white/30 transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-wider text-neutral-500">Paso 1</p>
              <p className="font-bold">Configurar perfil</p>
            </div>
            <span className="text-2xl">→</span>
          </div>
        </Link>
      )}

      {!needsOnboarding && needsCheckIn && (
        <Link href="/checkin" className="card block hover:border-white/30 transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-wider text-neutral-500">Paso 2</p>
              <p className="font-bold">Check-in del día</p>
              <p className="text-neutral-400 text-sm">Sueño, comida, entrenamiento, ánimo.</p>
            </div>
            <span className="text-2xl">→</span>
          </div>
        </Link>
      )}

      {!needsOnboarding && !needsCheckIn && (
        <>
          <Link href="/dashboard" className="card block hover:border-white/30 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-wider text-neutral-500">Coach</p>
                <p className="font-bold">
                  {inSession ? "Carrete en curso" : "Iniciar coach"}
                </p>
                {inSession && sessionStartedAt && (
                  <p className="text-neutral-400 text-sm">
                    Desde {fmtTime(sessionStartedAt)} · {drinks.length} trago(s)
                  </p>
                )}
              </div>
              <span className="text-2xl">→</span>
            </div>
          </Link>

          <Link href="/checkin" className="card block hover:border-white/30 transition">
            <p className="text-sm uppercase tracking-wider text-neutral-500">Día</p>
            <p className="font-bold">Editar check-in</p>
          </Link>

          <Link href="/onboarding" className="card block hover:border-white/30 transition">
            <p className="text-sm uppercase tracking-wider text-neutral-500">Perfil</p>
            <p className="font-bold">Editar perfil</p>
          </Link>
        </>
      )}

      <Link href="/history" className="card block hover:border-white/30 transition">
        <p className="text-sm uppercase tracking-wider text-neutral-500">Historial</p>
        <p className="font-bold">Ver salidas anteriores</p>
      </Link>
    </div>
  );
}
