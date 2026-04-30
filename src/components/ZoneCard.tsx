import type { Recommendation } from "@/lib/types";
import { ZONE_COLORS, ZONE_LABEL } from "@/lib/zones";

export function ZoneCard({ rec }: { rec: Recommendation }) {
  return (
    <section className={`rounded-2xl p-4 text-black ${ZONE_COLORS[rec.zone]}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="pill bg-black/20 text-black">Zona {ZONE_LABEL[rec.zone]}</span>
      </div>
      <h2 className="text-2xl font-black leading-tight mb-2">{rec.headline}</h2>
      <ul className="space-y-1 mb-2">
        {rec.actions.map((a, i) => (
          <li key={i} className="text-sm font-semibold">
            • {a}
          </li>
        ))}
      </ul>
      <p className="text-sm font-black uppercase tracking-wider">{rec.drivingWarning}</p>
    </section>
  );
}
