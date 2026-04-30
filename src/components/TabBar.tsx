"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Home" },
  { href: "/checkin", label: "Día" },
  { href: "/dashboard", label: "Coach" },
  { href: "/history", label: "Historial" },
];

export function TabBar() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 inset-x-0 mx-auto max-w-md bg-ink-soft/95 backdrop-blur border-t border-ink-muted">
      <ul className="grid grid-cols-4">
        {tabs.map((t) => {
          const active = pathname === t.href || (t.href !== "/" && pathname?.startsWith(t.href));
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                className={`block text-center py-3 text-sm font-semibold ${
                  active ? "text-white" : "text-neutral-500"
                }`}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
