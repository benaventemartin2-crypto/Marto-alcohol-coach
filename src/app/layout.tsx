import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/state/AppProvider";
import { Disclaimer } from "@/components/Disclaimer";
import { TabBar } from "@/components/TabBar";

export const metadata: Metadata = {
  title: "Marto Alcohol Coach",
  description: "Coach personal de reducción de daño y rendimiento. No es consejo médico.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#050505",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CL">
      <body className="font-sans">
        <AppProvider>
          <div className="mx-auto max-w-md min-h-screen flex flex-col pb-24">
            <header className="px-5 pt-6 pb-3 sticky top-0 bg-[#050505]/90 backdrop-blur z-10">
              <h1 className="text-xl font-black tracking-tight">Marto Alcohol Coach</h1>
              <p className="text-xs text-neutral-500">
                Herramienta de autocontrol. No es consejo médico.
              </p>
            </header>
            <main className="flex-1 px-5 pb-6">{children}</main>
            <Disclaimer />
            <TabBar />
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
