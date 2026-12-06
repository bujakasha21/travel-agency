import type { ReactNode } from "react";
import "./globals.css";

// Pravi root layout (html/body) je u app/[locale]/layout.tsx — jezik dolazi iz URL-a.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
