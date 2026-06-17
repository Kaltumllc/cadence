import type { Metadata, Viewport } from "next";

import "./globals.css";
import { AuthProvider } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Cadence — Workstream Momentum Tracker | Kaltum",
  description:
    "Track momentum, not activity. A workstream tracker for reliability and maintenance teams. Built by Kaltum.",
  openGraph: {
    title: "Cadence — Workstream Momentum Tracker",
    description: "Trackers shouldn't be documentation. They should be decision tools.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#13202D",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
