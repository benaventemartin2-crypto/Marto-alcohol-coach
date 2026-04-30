export function fmtTime(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });
}

export function fmtDate(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" });
}

export function fmtHours(h: number): string {
  if (h <= 0) return "0 min";
  if (h < 1) return `${Math.round(h * 60)} min`;
  const whole = Math.floor(h);
  const min = Math.round((h - whole) * 60);
  if (min === 0) return `${whole} h`;
  return `${whole} h ${min} min`;
}
